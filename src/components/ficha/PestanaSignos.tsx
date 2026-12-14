import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { obtenerFechaBogota, obtenerHoraBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { fechaCorta } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { BOTON_PRINCIPAL, Campo, ESTILO_CAMPO } from '../common/Ventana';

// Límites que evitan errores de digitación. No indican si un valor es normal.
const MEDIDAS = [
  { campo: 'sistolica', etiqueta: 'Presión alta *', unidad: 'mmHg', min: 40, max: 300 },
  { campo: 'diastolica', etiqueta: 'Presión baja *', unidad: 'mmHg', min: 20, max: 200 },
  { campo: 'frecuenciaCardiaca', etiqueta: 'Pulso *', unidad: 'latidos/min', min: 20, max: 250 },
  { campo: 'saturacion', etiqueta: 'Oxígeno *', unidad: '%', min: 40, max: 100 },
  { campo: 'temperatura', etiqueta: 'Temperatura *', unidad: '°C', min: 30, max: 45 },
  { campo: 'glucosa', etiqueta: 'Glucosa', unidad: 'mg/dL, opcional', min: 10, max: 900 }
] as const;
type Medida = (typeof MEDIDAS)[number]['campo'];

const VACIO: Record<Medida, string> = {
  sistolica: '',
  diastolica: '',
  frecuenciaCardiaca: '',
  saturacion: '',
  temperatura: '',
  glucosa: ''
};

export const PestanaSignos: React.FC<{ idResidente: number }> = ({ idResidente }) => {
  const { currentUser, showAlert, showToast } = useAdmin();
  const { signosVitales, registrarSignoVital } = useOperacion();
  const [valores, setValores] = useState(VACIO);
  const [fecha, setFecha] = useState(obtenerFechaBogota());
  const [hora, setHora] = useState(obtenerHoraBogota());
  const [nota, setNota] = useState('');

  const historial = signosVitales
    .filter((s) => s.idResidente === idResidente)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    for (const m of MEDIDAS) {
      const texto = valores[m.campo].replace(',', '.');
      if (!texto && m.campo === 'glucosa') continue;
      const n = Number(texto);
      if (!texto || Number.isNaN(n) || n < m.min || n > m.max) {
        showAlert(`Revise «${m.etiqueta.replace(' *', '')}»: debe estar entre ${m.min} y ${m.max}.`, 'Dato por revisar', 'warning');
        return;
      }
    }
    const num = (c: Medida) => Number(valores[c].replace(',', '.'));
    if (num('diastolica') >= num('sistolica')) {
      showAlert('La presión alta debe ser mayor que la baja.', 'Dato por revisar', 'warning');
      return;
    }
    if (!fecha || !hora) {
      showAlert('Indique la fecha y la hora.', 'Falta un dato', 'warning');
      return;
    }
    registrarSignoVital({
      idResidente,
      fecha,
      hora,
      sistolica: num('sistolica'),
      diastolica: num('diastolica'),
      frecuenciaCardiaca: num('frecuenciaCardiaca'),
      saturacion: num('saturacion'),
      temperatura: num('temperatura'),
      glucosa: valores.glucosa ? num('glucosa') : undefined,
      nota: nota.trim() || undefined,
      tomadoPor: currentUser?.nombreCompleto || 'Administrador'
    });
    setValores(VACIO);
    setNota('');
    showToast('Signos vitales registrados', 'success');
  };

  return (
    <div className="space-y-6">
      <AvisoSinConexion parte="signosVitales" />
      <form noValidate onSubmit={guardar} className="space-y-4">
        <h3 className="font-serif font-bold text-lg">Registrar signos vitales</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {MEDIDAS.map((m) => (
            <Campo key={m.campo} etiqueta={m.etiqueta} ayuda={m.unidad}>
              {(id) => (
                <input
                  id={id}
                  inputMode="decimal"
                  value={valores[m.campo]}
                  onChange={(e) => setValores((prev) => ({ ...prev, [m.campo]: e.target.value }))}
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          ))}
          <Campo etiqueta="Fecha *">
            {(id) => (
              <input id={id} type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={ESTILO_CAMPO} />
            )}
          </Campo>
          <Campo etiqueta="Hora *">
            {(id) => (
              <input id={id} type="time" value={hora} onChange={(e) => setHora(e.target.value)} className={ESTILO_CAMPO} />
            )}
          </Campo>
        </div>
        <Campo etiqueta="Nota">
          {(id) => <input id={id} value={nota} onChange={(e) => setNota(e.target.value)} className={ESTILO_CAMPO} />}
        </Campo>
        <button type="submit" className={BOTON_PRINCIPAL}>
          <Save className="w-4 h-4" />
          Guardar registro
        </button>
      </form>

      <section>
        <h3 className="font-serif font-bold text-lg mb-3">Historial</h3>
        {historial.length === 0 ? (
          <p className="text-sm text-[var(--color-text-sec)]">Todavía no hay registros.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)]">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-[var(--color-page-bg)]">
                <tr>
                  {['Fecha', 'Presión', 'Pulso', 'Oxígeno', 'Temperatura', 'Glucosa', 'Registró', 'Nota'].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {historial.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      {fechaCorta(s.fecha)}, {s.hora}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      {s.sistolica}/{s.diastolica}
                    </td>
                    <td className="px-4 py-3">{s.frecuenciaCardiaca}</td>
                    <td className="px-4 py-3">{s.saturacion}%</td>
                    <td className="px-4 py-3">{s.temperatura} °C</td>
                    <td className="px-4 py-3">{s.glucosa ?? 'Sin dato'}</td>
                    <td className="px-4 py-3">{s.tomadoPor}</td>
                    <td className="px-4 py-3 whitespace-normal min-w-[160px]">{s.nota || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
