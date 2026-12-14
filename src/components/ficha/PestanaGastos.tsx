import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { obtenerFechaBogota, obtenerHoraBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { TIPOS_SUMINISTRO, TipoSuministro, colorEstado } from '../../data/catalogos';
import { Residente } from '../../types';
import { fechaCorta, pesos } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Campo, ESTILO_CAMPO } from '../common/Ventana';

const VACIO = { descripcion: '', cantidad: '', costo: '', pagado: false, pagadoPor: '', entregadoPor: '', nota: '' };

export const PestanaGastos: React.FC<{ residente: Residente }> = ({ residente }) => {
  const { currentUser, familiares, showAlert, showConfirm, showToast } = useAdmin();
  const { suministros, registrarSuministro, marcarPagado } = useOperacion();
  const [tipo, setTipo] = useState<TipoSuministro>('Gasto adicional');
  const [datos, setDatos] = useState(VACIO);
  const [fecha, setFecha] = useState(obtenerFechaBogota());

  const lista = suministros
    .filter((s) => s.idResidente === residente.id)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
  const pendiente = lista.filter((s) => s.estadoPago === 'Pendiente').reduce((t, s) => t + (s.costo || 0), 0);
  const esGasto = tipo === 'Gasto adicional';
  const responsable = familiares.find((f) =>
    f.residentesAsociados.some((v) => v.idResidente === residente.id && v.responsablePago)
  );

  const cambiar = (cambio: Partial<typeof VACIO>) => setDatos((prev) => ({ ...prev, ...cambio }));

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    const falta = (m: string) => showAlert(m, 'Falta un dato', 'warning');
    const costo = Number(datos.costo.replace(/\D/g, ''));
    if (!datos.descripcion.trim()) return falta('Escriba la descripción.');
    if (esGasto && costo <= 0) return falta('Escriba el valor del gasto.');
    if (esGasto && datos.pagado && !datos.pagadoPor.trim()) return falta('Indique quién pagó.');
    if (!fecha) return falta('Indique la fecha.');
    const quien = currentUser?.nombreCompleto || 'Administrador';
    registrarSuministro({
      idResidente: residente.id,
      tipo,
      descripcion: datos.descripcion.trim(),
      cantidad: datos.cantidad.trim(),
      fecha,
      hora: obtenerHoraBogota(),
      costo: esGasto ? costo : undefined,
      estadoPago: esGasto ? (datos.pagado ? 'Pagado' : 'Pendiente') : undefined,
      pagadoPor: esGasto && datos.pagado ? datos.pagadoPor.trim() : undefined,
      fechaPago: esGasto && datos.pagado ? fecha : undefined,
      entregadoPor: esGasto ? undefined : datos.entregadoPor.trim() || undefined,
      recibidoPor: quien,
      nota: datos.nota.trim() || undefined
    });
    setDatos(VACIO);
    showToast('Registro guardado', 'success');
  };

  const cobrar = async (id: number, texto: string) => {
    const quien = responsable?.nombreCompleto || 'la familia';
    const ok = await showConfirm({
      title: 'Marcar como pagado',
      message: `¿${quien} ya pagó «${texto}»?`,
      type: 'info',
      confirmText: 'Sí, ya se pagó',
      cancelText: 'Cancelar'
    });
    if (ok) marcarPagado(id, quien, obtenerFechaBogota());
  };

  return (
    <div className="space-y-6">
      <AvisoSinConexion parte="gastosFamilia" />

      <div className="rounded-2xl bg-[var(--color-page-bg)] p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm text-[var(--color-text-sec)]">Por cobrar a la familia</p>
          <p className="font-serif text-2xl font-bold">{pesos(pendiente)}</p>
        </div>
        <p className="text-sm text-[var(--color-text-sec)]">
          Responsable de pagos: <strong>{responsable?.nombreCompleto || 'sin definir'}</strong>
        </p>
      </div>

      <form noValidate onSubmit={guardar} className="space-y-4">
        <h3 className="font-serif font-bold text-lg">Nuevo registro</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <Campo etiqueta="Tipo *">
            {(id) => (
              <select id={id} value={tipo} onChange={(e) => setTipo(e.target.value as TipoSuministro)} className={ESTILO_CAMPO}>
                {TIPOS_SUMINISTRO.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}
          </Campo>
          <Campo etiqueta="Descripción *" className="sm:col-span-2">
            {(id) => (
              <input
                id={id}
                value={datos.descripcion}
                placeholder={esGasto ? 'Ej. Corte de cabello' : 'Ej. Pañales, ropa, medicamentos'}
                onChange={(e) => cambiar({ descripcion: e.target.value })}
                className={ESTILO_CAMPO}
              />
            )}
          </Campo>
          <Campo etiqueta="Cantidad">
            {(id) => (
              <input id={id} value={datos.cantidad} onChange={(e) => cambiar({ cantidad: e.target.value })} className={ESTILO_CAMPO} />
            )}
          </Campo>
          <Campo etiqueta="Fecha *">
            {(id) => (
              <input id={id} type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={ESTILO_CAMPO} />
            )}
          </Campo>
          {esGasto ? (
            <Campo etiqueta="Valor *" ayuda="Pesos colombianos">
              {(id) => (
                <input
                  id={id}
                  inputMode="numeric"
                  value={datos.costo}
                  onChange={(e) => {
                    const n = e.target.value.replace(/\D/g, '');
                    cambiar({ costo: n ? Number(n).toLocaleString('es-CO') : '' });
                  }}
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          ) : (
            <Campo etiqueta="Quién entregó">
              {(id) => (
                <input
                  id={id}
                  value={datos.entregadoPor}
                  onChange={(e) => cambiar({ entregadoPor: e.target.value })}
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          )}
          {esGasto && (
            <label className="min-h-[44px] flex items-center gap-2.5 text-sm cursor-pointer self-end">
              <input
                type="checkbox"
                checked={datos.pagado}
                onChange={(e) => cambiar({ pagado: e.target.checked })}
                className="w-5 h-5 accent-[var(--color-primary-dark)]"
              />
              Ya está pagado
            </label>
          )}
          {esGasto && datos.pagado && (
            <Campo etiqueta="Quién pagó *">
              {(id) => (
                <input
                  id={id}
                  value={datos.pagadoPor}
                  onChange={(e) => cambiar({ pagadoPor: e.target.value })}
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          )}
          <Campo etiqueta="Nota" className="sm:col-span-3">
            {(id) => <input id={id} value={datos.nota} onChange={(e) => cambiar({ nota: e.target.value })} className={ESTILO_CAMPO} />}
          </Campo>
        </div>
        <button type="submit" className={BOTON_PRINCIPAL}>
          <Save className="w-4 h-4" />
          Guardar registro
        </button>
      </form>

      <section>
        <h3 className="font-serif font-bold text-lg mb-3">Historial</h3>
        {lista.length === 0 && <p className="text-sm text-[var(--color-text-sec)]">Todavía no hay registros.</p>}
        {lista.length > 0 && (
          <ul className="rounded-2xl border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
            {lista.map((s) => (
              <li key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-bold">
                    {s.descripcion}
                    {s.cantidad ? ` (${s.cantidad})` : ''}
                  </p>
                  <p className="text-[var(--color-text-sec)]">
                    {s.tipo} · {fechaCorta(s.fecha)}
                    {s.entregadoPor ? ` · Entregó ${s.entregadoPor}` : ''}
                    {s.recibidoPor ? ` · Registró ${s.recibidoPor}` : ''}
                  </p>
                  {s.pagadoPor && (
                    <p className="text-[var(--color-success-text)]">
                      Pagó {s.pagadoPor}, {fechaCorta(s.fechaPago)}
                    </p>
                  )}
                  {s.nota && <p>{s.nota}</p>}
                </div>
                {s.costo !== undefined && (
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{pesos(s.costo)}</strong>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${colorEstado(s.estadoPago || 'Pendiente')}`}>
                      {s.estadoPago}
                    </span>
                    {s.estadoPago === 'Pendiente' && (
                      <button type="button" onClick={() => cobrar(s.id, s.descripcion)} className={BOTON_SECUNDARIO}>
                        <CheckCircle2 className="w-4 h-4" />
                        Marcar pagado
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
