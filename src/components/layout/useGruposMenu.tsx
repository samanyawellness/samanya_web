import React from 'react';
import { Boxes, CalendarDays, ClipboardList, LayoutDashboard, LucideIcon, Users, Utensils } from 'lucide-react';
import { AdminTab, obtenerFechaBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { Seccion, Separador } from '../common/Separador';

export interface GrupoMenu {
  nombre: string;
  Icono: LucideIcon;
  secciones: Array<Seccion<AdminTab>>;
}

/** El menú tiene pocas opciones; cada una reúne sus pantallas, que se cambian con el separador. */
export function useGruposMenu(): GrupoMenu[] {
  const { incidentes, permisos, activeSede, inventarioStock } = useAdmin();
  const { tareas, consentimientos } = useOperacion();
  const hoy = obtenerFechaBogota();
  const enSede = <T extends { idCentro: number }>(lista: T[]) => lista.filter((x) => x.idCentro === activeSede.id);

  // El número de cada sección es lo que está pendiente, no el total
  const grupos: GrupoMenu[] = [
    { nombre: 'Resumen', Icono: LayoutDashboard, secciones: [{ id: 'dashboard', texto: 'Resumen' }] },
    {
      nombre: 'Residentes',
      Icono: Users,
      secciones: [
        { id: 'residentes', texto: 'Residentes' },
        { id: 'familiares', texto: 'Acudientes' },
        {
          id: 'consentimientos',
          texto: 'Consentimientos',
          total: enSede(consentimientos).filter((c) => c.estado === 'Pendiente').length
        }
      ]
    },
    {
      nombre: 'Cuidado diario',
      Icono: ClipboardList,
      secciones: [
        { id: 'clinico', texto: 'Bitácora' },
        {
          id: 'tareas',
          texto: 'Tareas',
          total: enSede(tareas).filter((t) => t.estado !== 'Completada' && t.fecha <= hoy).length
        },
        {
          id: 'incidentes',
          texto: 'Incidentes',
          total: enSede(incidentes).filter((i) => i.estado !== 'Resuelto').length,
          urgente: true
        }
      ]
    },
    { nombre: 'Alimentación', Icono: Utensils, secciones: [{ id: 'alimentacion', texto: 'Alimentación' }] },
    {
      nombre: 'Personal',
      Icono: CalendarDays,
      secciones: [
        { id: 'turnos', texto: 'Turnos' },
        { id: 'trabajadores', texto: 'Talento' },
        { id: 'permisos', texto: 'Permisos', total: permisos.filter((p) => p.estado === 'Pendiente').length }
      ]
    },
    {
      nombre: 'Inventario',
      Icono: Boxes,
      secciones: [
        {
          id: 'inventario',
          texto: 'Inventario',
          total: enSede(inventarioStock).filter((s) => s.estadoSuministro === 'BAJO').length
        }
      ]
    }
  ];

  const oculta = (tab: AdminTab) =>
    (tab === 'inventario' && activeSede?.manejaInventario === false) ||
    (tab === 'alimentacion' && activeSede?.manejaAlimentacion === false);

  return grupos
    .map((g) => ({ ...g, secciones: g.secciones.filter((s) => !oculta(s.id)) }))
    .filter((g) => g.secciones.length > 0);
}

/** Pantallas del grupo abierto. No aparece cuando el grupo tiene una sola. */
export const SeccionesDelGrupo: React.FC = () => {
  const { activeTab, setActiveTab } = useAdmin();
  const grupo = useGruposMenu().find((g) => g.secciones.some((s) => s.id === activeTab));
  if (!grupo || grupo.secciones.length < 2) return null;
  return (
    <Separador
      etiqueta={grupo.nombre}
      secciones={grupo.secciones}
      activa={activeTab}
      onCambiar={setActiveTab}
      className="mb-6"
    />
  );
};
