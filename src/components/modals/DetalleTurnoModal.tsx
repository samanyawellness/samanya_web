import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { obtenerFechaBogota, obtenerHoraBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { colorEstado } from '../../data/catalogos';
import { TurnoAsignado } from '../../types';
import { fechaCorta, sumarDias } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Campo, ESTILO_CAMPO, Ventana } from '../common/Ventana';

/** Inicio y fin del turno en formato comparable «YYYY-MM-DD HH:MM». */
function limites(turno: TurnoAsignado): [string, string] {
  const horas = turno.horario.match(/\d{2}:\d{2}/g) || ['00:00', '23:59'];
  const [ini, fin] = [horas[0], horas[1] || '23:59'];
  return [`${turno.fecha} ${ini}`, `${fin <= ini ? sumarDias(turno.fecha, 1) : turno.fecha} ${fin}`];
}

const HorasPropias: React.FC<{
  nombre: string;
  horario?: string;
  horarioTurno: string;
  onGuardar: (horario: string) => void;
}> = ({ nombre, horario, horarioTurno, onGuardar }) => {
  const [h1, h2] = (horario || horarioTurno).match(/\d{2}:\d{2}/g) || ['', ''];
  const [desde, setDesde] = useState(h1);
  const [hasta, setHasta] = useState(h2);
  const guardar = (d: string, h: string) => {
    if (!d || !h) return;
    const nuevo = `${d} - ${h}`;
    onGuardar(horarioTurno.startsWith(nuevo) ? '' : nuevo);
  };
  const clase = `${ESTILO_CAMPO} !w-auto !px-2`;
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <input
        type="time"
        aria-label={`Entrada de ${nombre}`}
        value={desde}
        onChange={(e) => {
          setDesde(e.target.value);
          guardar(e.target.value, hasta);
        }}
        className={clase}
      />
      <span>a</span>
      <input
        type="time"
        aria-label={`Salida de ${nombre}`}
        value={hasta}
        onChange={(e) => {
          setHasta(e.target.value);
          guardar(desde, e.target.value);
        }}
        className={clase}
      />
    </div>
  );
};

export const DetalleTurnoModal: React.FC<{ turno: TurnoAsignado; onCerrar: () => void }> = ({ turno, onCerrar }) => {
  const { incidentes, trabajadores, residentes, currentUser, actualizarHorarioTrabajador, cerrarTurno, showConfirm } =
    useAdmin();
  const { tareas, abrirTarea } = useOperacion();
  const [observaciones, setObservaciones] = useState('');
  const cerrado = turno.estado === 'Finalizado';
  const [inicio, fin] = limites(turno);
  const ahora = `${obtenerFechaBogota()} ${obtenerHoraBogota()}`;
  const dentro = (momento: string) => momento >= inicio && momento < fin;

  const tareasTurno = tareas.filter((t) => t.idCentro === turno.idCentro && dentro(`${t.fecha} ${t.hora}`));
  const pendientes = tareasTurno.filter((t) => t.estado !== 'Completada');
  const incidentesTurno = incidentes.filter((i) => i.idCentro === turno.idCentro && dentro(i.fechaHora.slice(0, 16)));

  const cerrar = async () => {
    const ok = await showConfirm({
      title: 'Cerrar turno',
      message:
        pendientes.length > 0
          ? `${pendientes.length === 1 ? 'Queda 1 tarea' : `Quedan ${pendientes.length} tareas`} sin terminar. Se anotará en el resumen. Un turno cerrado no se puede modificar.`
          : 'Un turno cerrado no se puede modificar.',
      type: 'warning',
      confirmText: 'Sí, cerrar turno',
      cancelText: 'Cancelar'
    });
    if (!ok) return;
    cerrarTurno(turno.id, {
      tareasCompletadas: tareasTurno.length - pendientes.length,
      tareasPendientes: pendientes.map((t) => `${t.hora} ${t.titulo}`),
      incidentes: incidentesTurno.map((i) => `${i.tipo}: ${i.nombreResidente} (${i.severidad})`),
      observaciones: observaciones.trim(),
      cerradoPor: currentUser?.nombreCompleto || 'Administrador',
      fechaHora: ahora
    });
  };

  return (
    <Ventana
      ancha
      titulo={turno.nombre}
      subtitulo={`${fechaCorta(turno.fecha)} · ${turno.horario}`}
      onCerrar={onCerrar}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={BOTON_SECUNDARIO}>
            Volver
          </button>
          {!cerrado && inicio <= ahora && (
            <button type="button" onClick={cerrar} className={BOTON_PRINCIPAL}>
              <Lock className="w-4 h-4" />
              Cerrar turno
            </button>
          )}
        </>
      }
    >
      <AvisoSinConexion parte="cierreTurno" />

      {cerrado && (
        <section className="rounded-2xl bg-[var(--color-page-bg)] p-4 text-sm space-y-1.5">
          <h4 className="font-serif font-bold text-base">Resumen del cierre</h4>
          {turno.cierre ? (
            <>
              <p>
                Cerró {turno.cierre.cerradoPor}, {turno.cierre.fechaHora}
              </p>
              <p>Tareas completadas: {turno.cierre.tareasCompletadas}</p>
              <p>Quedaron pendientes: {turno.cierre.tareasPendientes.join(', ') || 'ninguna'}</p>
              <p>Incidentes: {turno.cierre.incidentes.join(', ') || 'ninguno'}</p>
              {turno.cierre.observaciones && <p>Observaciones: {turno.cierre.observaciones}</p>}
            </>
          ) : (
            <p>Este turno se cerró sin resumen.</p>
          )}
        </section>
      )}

      <section>
        <h4 className="font-serif font-bold text-base mb-2">Equipo ({turno.trabajadoresAsignados.length})</h4>
        {turno.trabajadoresAsignados.length === 0 && (
          <p className="text-sm text-[var(--color-text-sec)]">Sin personal asignado.</p>
        )}
        <ul className="divide-y divide-[var(--color-border)]">
          {turno.trabajadoresAsignados.map((w) => {
            const m = trabajadores.find((t) => t.id === w.idTrabajador);
            const nombre = m?.nombreCompleto || w.nombre;
            return (
              <li key={w.idTrabajador} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm">
                  <p className="font-bold">{nombre}</p>
                  <p className="text-[var(--color-text-sec)]">{m?.cargo || w.cargo}</p>
                </div>
                {cerrado ? (
                  <span className="text-sm">{w.horario || turno.horario}</span>
                ) : (
                  <HorasPropias
                    nombre={nombre}
                    horario={w.horario}
                    horarioTurno={turno.horario}
                    onGuardar={(h) => actualizarHorarioTrabajador(turno.id, w.idTrabajador, h)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {!cerrado && (
        <>
          <section>
            <h4 className="font-serif font-bold text-base mb-2">Tareas del turno ({tareasTurno.length})</h4>
            {tareasTurno.length === 0 && (
              <p className="text-sm text-[var(--color-text-sec)]">No hay tareas en este horario.</p>
            )}
            <ul className="text-sm">
              {tareasTurno.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onCerrar();
                      abrirTarea(t);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-3 text-left rounded-xl px-2 hover:bg-[var(--color-page-bg)] cursor-pointer"
                  >
                    <span className="font-bold">{t.hora}</span>
                    <span className="flex-1 min-w-0">
                      {t.titulo}
                      <span className="text-[var(--color-text-sec)]">
                        {' '}
                        ·{' '}
                        {t.asignadoA === 'trabajador'
                          ? trabajadores.find((w) => w.id === t.idTrabajador)?.nombreCompleto
                          : t.idsResidentes.length === 1
                          ? residentes.find((r) => r.id === t.idsResidentes[0])?.nombreCompleto
                          : `${t.idsResidentes.length} residentes`}
                      </span>
                    </span>
                    <span className={`px-2 py-1 rounded-lg text-xs font-bold ${colorEstado(t.estado)}`}>{t.estado}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="text-sm">
            <h4 className="font-serif font-bold text-base mb-2">Incidentes del turno ({incidentesTurno.length})</h4>
            {incidentesTurno.length === 0 && <p className="text-[var(--color-text-sec)]">Sin incidentes en este horario.</p>}
            {incidentesTurno.map((i) => (
              <p key={i.id} className="py-1">
                {i.tipo}: {i.nombreResidente} ({i.severidad})
              </p>
            ))}
          </section>

          {inicio <= ahora ? (
            <Campo etiqueta="Observaciones para el cierre">
              {(id) => (
                <textarea
                  id={id}
                  rows={3}
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Lo que debe saber el siguiente turno"
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          ) : (
            <p className="text-sm text-[var(--color-text-sec)]">Se podrá cerrar cuando el turno empiece.</p>
          )}
        </>
      )}
    </Ventana>
  );
};
