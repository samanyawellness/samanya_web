import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight } from 'lucide-react';
import { AdminTab, obtenerFechaBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { pesos } from '../../utils/fechas';

interface Pendiente {
  cuenta: number;
  uno: string;
  varios: string;
  detalle?: string;
  tab: AdminTab;
  urgente?: boolean;
}

const A_LA_VISTA = 3;

/** «Ana, Luis y 3 más»: el texto no crece con la cantidad de residentes. */
const nombres = (lista: string[]) =>
  lista.length <= 2 ? lista.join(' y ') : `${lista.slice(0, 2).join(', ')} y ${lista.length - 2} más`;

/**
 * Lo que espera una decisión hoy en la sede. Agrupa por tipo, de más a menos urgente, y muestra solo
 * los tres primeros: la lista no crece aunque haya cientos de pendientes.
 */
export const RequiereAtencion: React.FC = () => {
  const { activeSede, incidentes, permisos, residentes, turnos, inventarioStock, setActiveTab } = useAdmin();
  const { tareas, consentimientos, suministros } = useOperacion();
  const [verTodo, setVerTodo] = useState(false);
  const hoy = obtenerFechaBogota();
  const enSede = (x: { idCentro: number }) => x.idCentro === activeSede.id;

  const deSede = residentes.filter(enSede);
  const enCuidado = deSede.filter((r) => r.estado === 'En Observación' || r.estado === 'Hospitalizado');
  const abiertos = incidentes.filter((i) => enSede(i) && i.estado !== 'Resuelto');
  const criticos = abiertos.filter((i) => i.severidad === 'Crítica' || i.severidad === 'Alta').length;
  const sinTerminar = tareas.filter((t) => enSede(t) && t.estado !== 'Completada' && t.fecha <= hoy);
  const atrasadas = sinTerminar.filter((t) => t.fecha < hoy).length;
  const porCobrar = suministros.filter(
    (s) => s.estadoPago === 'Pendiente' && deSede.some((r) => r.id === s.idResidente)
  );

  const lista: Pendiente[] = [
    {
      cuenta: abiertos.length,
      uno: 'incidente sin resolver',
      varios: 'incidentes sin resolver',
      detalle: criticos > 0 ? `${criticos} de severidad alta o crítica` : undefined,
      tab: 'incidentes',
      urgente: true
    },
    {
      cuenta: turnos.filter(
        (t) =>
          enSede(t) &&
          t.fecha === hoy &&
          t.estado !== 'Finalizado' &&
          t.trabajadoresAsignados.length < t.coberturaMinimaRequerida
      ).length,
      uno: 'turno de hoy sin personal suficiente',
      varios: 'turnos de hoy sin personal suficiente',
      tab: 'turnos',
      urgente: true
    },
    {
      cuenta: enCuidado.length,
      uno: 'residente en observación u hospitalizado',
      varios: 'residentes en observación u hospitalizados',
      detalle: nombres(enCuidado.map((r) => r.nombreCompleto)),
      tab: 'residentes',
      urgente: true
    },
    {
      cuenta: sinTerminar.length,
      uno: 'tarea sin terminar',
      varios: 'tareas sin terminar',
      detalle: atrasadas > 0 ? `${atrasadas} de días anteriores` : undefined,
      tab: 'tareas'
    },
    {
      cuenta: permisos.filter((p) => p.estado === 'Pendiente').length,
      uno: 'permiso por aprobar',
      varios: 'permisos por aprobar',
      tab: 'permisos'
    },
    {
      cuenta: consentimientos.filter((c) => enSede(c) && c.estado === 'Pendiente').length,
      uno: 'consentimiento sin respuesta',
      varios: 'consentimientos sin respuesta',
      tab: 'consentimientos'
    },
    {
      cuenta:
        activeSede.manejaInventario === false
          ? 0
          : inventarioStock.filter((s) => enSede(s) && s.estadoSuministro === 'BAJO').length,
      uno: 'artículo por agotarse',
      varios: 'artículos por agotarse',
      tab: 'inventario'
    },
    {
      cuenta: porCobrar.length,
      uno: 'gasto por cobrar a la familia',
      varios: 'gastos por cobrar a las familias',
      detalle: `${pesos(porCobrar.reduce((t, s) => t + (s.costo || 0), 0))} en total`,
      tab: 'residentes'
    }
  ];
  const pendientes = lista.filter((p) => p.cuenta > 0);
  const ocultos = pendientes.length - A_LA_VISTA;

  return (
    <section className="admin-card p-5">
      <h3 className="font-serif font-bold text-lg text-[var(--color-text-main)] mb-2">Requiere tu atención</h3>
      {pendientes.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-[var(--color-success-text)]">
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          No hay nada pendiente en esta sede.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-[var(--color-border)]">
            {(verTodo ? pendientes : pendientes.slice(0, A_LA_VISTA)).map((p) => (
              <li key={p.varios}>
                <button
                  type="button"
                  onClick={() => setActiveTab(p.tab)}
                  className="w-full min-h-[60px] py-2.5 px-2 flex items-center gap-4 text-left cursor-pointer rounded-xl hover:bg-[var(--color-page-bg)] transition-colors"
                >
                  <span
                    className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-base font-bold ${
                      p.urgente
                        ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                        : 'bg-[var(--color-surface-hover)] text-[var(--color-text-main)]'
                    }`}
                  >
                    {p.cuenta}
                  </span>
                  <span className="flex-1 min-w-0 text-sm">
                    <span className="block font-bold first-letter:uppercase">{p.cuenta === 1 ? p.uno : p.varios}</span>
                    {p.detalle && <span className="block text-[var(--color-text-sec)]">{p.detalle}</span>}
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0 text-[var(--color-text-sec)]" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {ocultos > 0 && (
            <button
              type="button"
              aria-expanded={verTodo}
              onClick={() => setVerTodo(!verTodo)}
              className="mt-2 min-h-[44px] px-2 flex items-center gap-1.5 text-sm font-bold text-[var(--color-primary-dark)] cursor-pointer"
            >
              {verTodo ? 'Ver solo lo más importante' : `Ver ${ocultos} más`}
              <ChevronDown className={`w-4 h-4 transition-transform ${verTodo ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          )}
        </>
      )}
    </section>
  );
};
