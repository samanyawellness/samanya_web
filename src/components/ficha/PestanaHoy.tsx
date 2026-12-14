import React from 'react';
import { Plus } from 'lucide-react';
import { TabFicha, obtenerFechaBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { colorEstado, normalizarCategoriaBitacora } from '../../data/catalogos';
import { Residente } from '../../types';
import { pesos } from '../../utils/fechas';
import { BOTON_SECUNDARIO } from '../common/Ventana';

const Caja: React.FC<{ titulo: string; accion?: React.ReactNode; children: React.ReactNode }> = ({
  titulo,
  accion,
  children
}) => (
  <section className="rounded-2xl border border-[var(--color-border)] bg-white p-4">
    <div className="flex items-center justify-between gap-2 mb-2 min-h-[44px]">
      <h3 className="font-serif font-bold text-base">{titulo}</h3>
      {accion}
    </div>
    <div className="text-sm space-y-2">{children}</div>
  </section>
);

/** Lo que pasa hoy con el residente, en el mismo orden que el móvil. */
export const PestanaHoy: React.FC<{ residente: Residente; irA: (tab: TabFicha) => void }> = ({ residente, irA }) => {
  const { incidentes, planesNutricionales } = useAdmin();
  const { tareas, signosVitales, suministros, consentimientos, abrirTarea } = useOperacion();
  const hoy = obtenerFechaBogota();

  const tareasHoy = tareas
    .filter((t) => t.idsResidentes.includes(residente.id) && t.fecha === hoy)
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const ultimo = signosVitales
    .filter((s) => s.idResidente === residente.id)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))[0];
  const abiertos = incidentes.filter((i) => i.idResidente === residente.id && i.estado !== 'Resuelto');
  const permisos = consentimientos.filter((c) => c.idResidente === residente.id && c.estado === 'Pendiente');
  const porCobrar = suministros
    .filter((s) => s.idResidente === residente.id && s.estadoPago === 'Pendiente')
    .reduce((total, s) => total + (s.costo || 0), 0);
  const plan = planesNutricionales.find((p) => p.idResidente === residente.id);
  const notas = (residente.bitacora || []).slice(0, 3);

  const ver = (tab: TabFicha, texto: string) => (
    <button
      type="button"
      onClick={() => irA(tab)}
      className="min-h-[44px] px-2 text-sm font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
    >
      {texto}
    </button>
  );

  return (
    <div className="space-y-4">
      {(abiertos.length > 0 || permisos.length > 0 || porCobrar > 0) && (
        <section className="rounded-2xl bg-white border border-[var(--color-border)] border-l-4 border-l-[var(--color-alert-text)] p-4 text-sm">
          <h3 className="font-serif font-bold text-base mb-1">Pendiente con este residente</h3>
          <ul className="space-y-1 text-[var(--color-text-main)]">
            {abiertos.map((i) => (
              <li key={i.id}>
                Incidente {i.estado.toLowerCase()}: {i.tipo} ({i.severidad.toLowerCase()})
              </li>
            ))}
            {permisos.map((c) => (
              <li key={c.id}>Consentimiento sin respuesta: {c.tipo}</li>
            ))}
            {porCobrar > 0 && <li>Gastos por cobrar a la familia: {pesos(porCobrar)}</li>}
          </ul>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Caja
          titulo="Tareas de hoy"
          accion={
            <button type="button" onClick={() => abrirTarea()} className={BOTON_SECUNDARIO}>
              <Plus className="w-4 h-4" />
              Nueva
            </button>
          }
        >
          {tareasHoy.length === 0 && <p className="text-[var(--color-text-sec)]">Sin tareas para hoy.</p>}
          {tareasHoy.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => abrirTarea(t)}
              className="w-full min-h-[44px] flex items-center gap-3 text-left rounded-xl px-2 hover:bg-[var(--color-page-bg)] cursor-pointer"
            >
              <span className="font-bold shrink-0">{t.hora}</span>
              <span className="flex-1 min-w-0">{t.titulo}</span>
              <span className={`px-2 py-1 rounded-lg text-xs font-bold shrink-0 ${colorEstado(t.estado)}`}>{t.estado}</span>
            </button>
          ))}
        </Caja>

        <Caja titulo="Medicamentos" accion={ver('medicamentos', 'Ver todos')}>
          {!residente.medicamentos?.length && <p className="text-[var(--color-text-sec)]">Sin medicamentos registrados.</p>}
          {residente.medicamentos?.map((m, i) => (
            <p key={m.id ?? i}>
              <strong>{m.medicamento}</strong> {m.cantidad} · {m.frecuencia}
            </p>
          ))}
        </Caja>

        <Caja titulo="Últimos signos vitales" accion={ver('signos', ultimo ? 'Ver historial' : 'Registrar')}>
          {!ultimo && <p className="text-[var(--color-text-sec)]">Todavía no hay registros.</p>}
          {ultimo && (
            <>
              <p>
                Presión <strong>{ultimo.sistolica}/{ultimo.diastolica}</strong> · Pulso{' '}
                <strong>{ultimo.frecuenciaCardiaca}</strong> · Oxígeno <strong>{ultimo.saturacion}%</strong> · Temperatura{' '}
                <strong>{ultimo.temperatura} °C</strong>
                {ultimo.glucosa ? (
                  <>
                    {' '}
                    · Glucosa <strong>{ultimo.glucosa}</strong>
                  </>
                ) : null}
              </p>
              <p className="text-[var(--color-text-sec)]">
                {ultimo.fecha === hoy ? 'Hoy' : ultimo.fecha}, {ultimo.hora} · {ultimo.tomadoPor}
              </p>
            </>
          )}
        </Caja>

        <Caja titulo="Alimentación">
          <p>
            Dieta: <strong>{plan?.tipoDietaNombre || residente.tipoDieta}</strong>
          </p>
          {plan?.restriccionesAlergias && (
            <p className="text-[var(--color-alert-text)]">
              Alergias o restricciones: <strong>{plan.restriccionesAlergias}</strong>
            </p>
          )}
          {plan?.requiereAsistencia && <p>Necesita ayuda para comer.</p>}
        </Caja>
      </div>

      <Caja titulo="Últimas notas" accion={ver('bitacora', 'Ver bitácora')}>
        {notas.length === 0 && <p className="text-[var(--color-text-sec)]">Sin notas registradas.</p>}
        {notas.map((n) => (
          <div key={n.id} className="border-t border-[var(--color-border)] first:border-0 pt-2 first:pt-0">
            <p className="text-[var(--color-text-sec)]">
              {n.fecha} {n.hora} · {normalizarCategoriaBitacora(n.categoria)}
              {n.visibleAcudiente === false ? ' · No visible para la familia' : ''}
            </p>
            <p>{n.contenido}</p>
          </div>
        ))}
      </Caja>
    </div>
  );
};
