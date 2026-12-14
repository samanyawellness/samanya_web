import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, Plus, Search } from 'lucide-react';
import { obtenerFechaBogota, obtenerIsoBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import { ESTADOS_TAREA, TIPOS_TAREA, colorEstado } from '../../data/catalogos';
import { Tarea } from '../../types/operacion';
import { fechaCorta } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, ESTILO_CAMPO } from '../common/Ventana';

const POR_PAGINA = 12;

/** Una tarea sin terminar cuya fecha ya pasó. */
export const estaAtrasada = (t: Tarea, hoy: string) => t.estado !== 'Completada' && t.fecha < hoy;

export const TareasView: React.FC = () => {
  const { residentes, trabajadores, activeSede, currentUser, showToast } = useAdmin();
  const { tareas, abrirTarea, actualizarTarea } = useOperacion();
  const hoy = obtenerFechaBogota();

  const [periodo, setPeriodo] = usePersistedViewState<'hoy' | 'atrasadas' | 'proximas' | 'todas'>('tareas.periodo', 'hoy');
  const [estado, setEstado] = usePersistedViewState('tareas.estado', 'Todos');
  const [tipo, setTipo] = usePersistedViewState('tareas.tipo', 'Todos');
  const [busqueda, setBusqueda] = usePersistedViewState('tareas.busqueda', '');
  const [pagina, setPagina] = useState(1);

  useEffect(() => setPagina(1), [periodo, estado, tipo, busqueda, activeSede.id]);

  const responsable = (t: Tarea): string => {
    if (t.asignadoA === 'trabajador') {
      return trabajadores.find((w) => w.id === t.idTrabajador)?.nombreCompleto || 'Colaborador no disponible';
    }
    const nombres = t.idsResidentes
      .map((id) => residentes.find((r) => r.id === id)?.nombreCompleto)
      .filter(Boolean) as string[];
    if (nombres.length === 0) return 'Residente no disponible';
    return nombres.length <= 2 ? nombres.join(' y ') : `${nombres[0]} y ${nombres.length - 1} más`;
  };

  const deSede = tareas.filter((t) => t.idCentro === activeSede.id);
  const periodos = {
    hoy: deSede.filter((t) => t.fecha === hoy),
    atrasadas: deSede.filter((t) => estaAtrasada(t, hoy)),
    proximas: deSede.filter((t) => t.fecha > hoy),
    todas: deSede
  };
  const q = busqueda.trim().toLowerCase();
  const filtradas = periodos[periodo]
    .filter((t) => estado === 'Todos' || t.estado === estado)
    .filter((t) => tipo === 'Todos' || t.tipo === tipo)
    .filter((t) => !q || `${t.titulo} ${t.descripcion} ${responsable(t)}`.toLowerCase().includes(q))
    .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const visibles = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const completar = (t: Tarea) => {
    actualizarTarea(t.id, {
      estado: 'Completada',
      completadaPor: currentUser?.nombreCompleto || 'Administrador',
      completadaEn: obtenerIsoBogota()
    });
    showToast('Tarea completada', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">Tareas</h1>
        <button type="button" onClick={() => abrirTarea()} className={BOTON_PRINCIPAL}>
          <Plus className="w-4 h-4" />
          Nueva Tarea
        </button>
      </div>

      <AvisoSinConexion parte="tareas" />

      <div className="admin-card p-4 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Periodo">
          {(
            [
              ['hoy', 'Hoy'],
              ['atrasadas', 'Atrasadas'],
              ['proximas', 'Próximas'],
              ['todas', 'Todas']
            ] as const
          ).map(([id, texto]) => (
            <button
              key={id}
              type="button"
              aria-pressed={periodo === id}
              onClick={() => setPeriodo(id)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                periodo === id
                  ? 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]'
                  : 'text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)]'
              }`}
            >
              {texto} ({periodos[id].length})
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-[2fr_1fr_1fr] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar tarea"
              placeholder="Buscar por tarea, residente o colaborador"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={`${ESTILO_CAMPO} pl-10`}
            />
          </div>
          <select aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} className={ESTILO_CAMPO}>
            <option value="Todos">Todos los estados</option>
            {ESTADOS_TAREA.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={ESTILO_CAMPO}>
            <option value="Todos">Todos los tipos</option>
            {TIPOS_TAREA.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="admin-card p-10 text-center">
          <ClipboardList className="w-9 h-9 mx-auto mb-3 text-[var(--color-text-sec)]" aria-hidden="true" />
          <p className="font-bold">No hay tareas para mostrar</p>
          <p className="text-sm text-[var(--color-text-sec)] mt-1">Cree una tarea o cambie los filtros.</p>
        </div>
      ) : (
        <div className="admin-card overflow-hidden">
          <ul className="divide-y divide-[var(--color-border)]">
            {visibles.map((t) => (
              <li key={t.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="sm:w-28 shrink-0 text-sm">
                  <p className="font-bold">{t.hora}</p>
                  <p className={estaAtrasada(t, hoy) ? 'text-[var(--color-alert-text)] font-bold' : 'text-[var(--color-text-sec)]'}>
                    {t.fecha === hoy ? 'Hoy' : fechaCorta(t.fecha)}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[var(--color-text-main)]">{t.titulo}</p>
                  <p className="text-sm text-[var(--color-text-sec)]">
                    {t.tipo} · {responsable(t)}
                  </p>
                  {t.descripcion && <p className="text-sm mt-1">{t.descripcion}</p>}
                  {t.completadaPor && (
                    <p className="text-sm text-[var(--color-success-text)] mt-1">Completada por {t.completadaPor}</p>
                  )}
                  {t.nota && <p className="text-sm text-[var(--color-text-sec)] mt-1">Nota: {t.nota}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${colorEstado(t.estado)}`}>{t.estado}</span>
                  {t.estado !== 'Completada' && (
                    <button type="button" onClick={() => completar(t)} className={BOTON_SECUNDARIO}>
                      <CheckCircle2 className="w-4 h-4" />
                      Completar
                    </button>
                  )}
                  <button type="button" onClick={() => abrirTarea(t)} className={BOTON_SECUNDARIO} aria-label={`Editar ${t.titulo}`}>
                    Editar
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <PaginadorTabla
            paginaActual={pagina}
            totalPaginas={totalPaginas}
            totalItems={filtradas.length}
            itemsPorPagina={POR_PAGINA}
            itemLabel="tareas"
            onCambiarPagina={setPagina}
          />
        </div>
      )}
    </div>
  );
};
