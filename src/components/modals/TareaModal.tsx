import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { obtenerFechaBogota, obtenerHoraBogota, obtenerIsoBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { ESTADOS_TAREA, EstadoTarea, TIPOS_TAREA, TipoTarea } from '../../data/catalogos';
import { sumarDias } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { ListaResidentes } from '../common/ListaResidentes';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Campo, ESTILO_CAMPO, Ventana } from '../common/Ventana';

const MAX_DIAS = 31;

export const TareaModal: React.FC = () => {
  const { ventana } = useOperacion();
  return ventana === 'tarea' ? <Formulario /> : null;
};

const Formulario: React.FC = () => {
  const { residentes, trabajadores, activeSede, currentUser, showAlert, showConfirm, showToast } = useAdmin();
  const { tareaEnEdicion: t, crearTareas, actualizarTarea, eliminarTarea, cerrarVentana } = useOperacion();

  const [titulo, setTitulo] = useState(t?.titulo || '');
  const [tipo, setTipo] = useState<TipoTarea>(t?.tipo || 'Medicación');
  const [descripcion, setDescripcion] = useState(t?.descripcion || '');
  const [asignadoA, setAsignadoA] = useState<'residentes' | 'trabajador'>(t?.asignadoA || 'residentes');
  const [idsResidentes, setIdsResidentes] = useState<number[]>(t?.idsResidentes || []);
  const [idTrabajador, setIdTrabajador] = useState(t?.idTrabajador || 0);
  const [desde, setDesde] = useState(t?.fecha || obtenerFechaBogota());
  const [hasta, setHasta] = useState(t?.fecha || obtenerFechaBogota());
  const [hora, setHora] = useState(t?.hora || obtenerHoraBogota());
  const [estado, setEstado] = useState<EstadoTarea>(t?.estado || 'Pendiente');
  const [completadaPor, setCompletadaPor] = useState(t?.completadaPor || '');
  const [nota, setNota] = useState(t?.nota || '');
  const [cambio, setCambio] = useState(false);

  const cerrar = useUnsavedClose(cambio, cerrarVentana);
  const deSede = residentes.filter((r) => r.idCentro === activeSede.id && r.estado !== 'Egresado');
  const equipo = trabajadores.filter((w) => w.idCentro === activeSede.id && w.estado !== 'Inactivo');

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    const falta = (m: string) => showAlert(m, 'Falta un dato', 'warning');
    if (!titulo.trim()) return falta('Escriba el título de la tarea.');
    if (tipo === 'Otro' && !descripcion.trim()) return falta('Si el tipo es «Otro», describa la tarea.');
    if (asignadoA === 'residentes' && idsResidentes.length === 0) return falta('Elija al menos un residente.');
    if (asignadoA === 'trabajador' && !idTrabajador) return falta('Elija el colaborador responsable.');
    if (!desde || !hora || (!t && !hasta)) return falta('Indique la fecha y la hora.');
    if (estado === 'Completada' && !completadaPor) return falta('Indique quién completó la tarea.');
    if (!t && hasta < desde) return falta('La fecha final no puede ser anterior a la inicial.');
    if (!t && hasta > sumarDias(desde, MAX_DIAS - 1)) return falta(`Programe como máximo ${MAX_DIAS} días por vez.`);

    const datos = {
      idCentro: t?.idCentro || activeSede.id,
      titulo: titulo.trim(),
      tipo,
      descripcion: descripcion.trim(),
      hora,
      asignadoA,
      idsResidentes: asignadoA === 'residentes' ? idsResidentes : [],
      idTrabajador: asignadoA === 'trabajador' ? idTrabajador : undefined,
      estado,
      nota: nota.trim() || undefined,
      completadaPor: estado === 'Completada' ? completadaPor : undefined,
      completadaEn: estado === 'Completada' ? t?.completadaEn || obtenerIsoBogota() : undefined
    };

    if (t) {
      actualizarTarea(t.id, { ...datos, fecha: desde });
      showToast('Tarea actualizada', 'success');
    } else {
      const fechas: string[] = [];
      for (let f = desde; f <= hasta; f = sumarDias(f, 1)) fechas.push(f);
      const creadaPor = currentUser?.nombreCompleto || 'Administrador';
      crearTareas(fechas.map((fecha) => ({ ...datos, fecha, creadaPor })));
      showToast(fechas.length === 1 ? 'Tarea creada' : `Tarea creada para ${fechas.length} días`, 'success');
    }
    cerrarVentana();
  };

  const eliminar = async () => {
    if (!t) return;
    const ok = await showConfirm({
      title: 'Eliminar tarea',
      message: `Se eliminará «${t.titulo}». Esta acción no se puede deshacer.`,
      type: 'danger',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar'
    });
    if (!ok) return;
    eliminarTarea(t.id);
    cerrarVentana();
  };

  return (
    <Ventana
      titulo={t ? 'Editar Tarea' : 'Nueva Tarea'}
      subtitulo={activeSede.nombre}
      onCerrar={cerrar}
      pie={
        <>
          {t && (
            <button
              type="button"
              onClick={eliminar}
              className="min-h-[44px] mr-auto px-3 text-sm font-bold text-[var(--color-alert-text)] hover:underline cursor-pointer"
            >
              Eliminar
            </button>
          )}
          <button type="button" onClick={cerrar} className={BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" form="form-tarea" className={BOTON_PRINCIPAL}>
            <Save className="w-4 h-4" />
            {t ? 'Guardar cambios' : 'Crear tarea'}
          </button>
        </>
      }
    >
      <form id="form-tarea" noValidate onSubmit={guardar} onChange={() => setCambio(true)} className="space-y-4">
        <AvisoSinConexion parte="tareas" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Campo etiqueta="Título *">
            {(id) => (
              <input
                id={id}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Control de medicamentos"
                className={ESTILO_CAMPO}
              />
            )}
          </Campo>
          <Campo etiqueta="Tipo *">
            {(id) => (
              <select id={id} value={tipo} onChange={(e) => setTipo(e.target.value as TipoTarea)} className={ESTILO_CAMPO}>
                {TIPOS_TAREA.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}
          </Campo>
        </div>

        <Campo etiqueta={tipo === 'Otro' ? 'Descripción *' : 'Descripción'}>
          {(id) => (
            <textarea
              id={id}
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Indicaciones para quien la realiza"
              className={ESTILO_CAMPO}
            />
          )}
        </Campo>

        <fieldset className="space-y-3">
          <legend className="text-sm font-bold mb-1.5">Asignar a *</legend>
          <div className="flex flex-wrap gap-x-6">
            {(
              [
                ['residentes', 'Residentes'],
                ['trabajador', 'Un colaborador']
              ] as const
            ).map(([valor, texto]) => (
              <label key={valor} className="min-h-[44px] flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="asignadoA"
                  checked={asignadoA === valor}
                  onChange={() => setAsignadoA(valor)}
                  className="w-5 h-5 accent-[var(--color-primary-dark)]"
                />
                {texto}
              </label>
            ))}
          </div>
          {asignadoA === 'residentes' ? (
            <ListaResidentes
              residentes={deSede}
              elegidos={idsResidentes}
              onCambiar={(ids) => {
                setIdsResidentes(ids);
                setCambio(true);
              }}
            />
          ) : (
            <select
              aria-label="Colaborador responsable"
              value={idTrabajador}
              onChange={(e) => setIdTrabajador(Number(e.target.value))}
              className={ESTILO_CAMPO}
            >
              <option value={0}>Seleccione un colaborador</option>
              {equipo.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.nombreCompleto} · {w.cargo}
                </option>
              ))}
            </select>
          )}
        </fieldset>

        <div className={`grid grid-cols-1 gap-4 ${t ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
          <Campo etiqueta={t ? 'Fecha *' : 'Desde *'}>
            {(id) => (
              <input
                id={id}
                type="date"
                value={desde}
                onChange={(e) => {
                  setDesde(e.target.value);
                  if (hasta < e.target.value) setHasta(e.target.value);
                }}
                className={ESTILO_CAMPO}
              />
            )}
          </Campo>
          {!t && (
            <Campo etiqueta="Hasta *" ayuda="Se crea una tarea por día.">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  min={desde}
                  value={hasta}
                  onChange={(e) => setHasta(e.target.value)}
                  className={ESTILO_CAMPO}
                />
              )}
            </Campo>
          )}
          <Campo etiqueta="Hora *">
            {(id) => (
              <input id={id} type="time" value={hora} onChange={(e) => setHora(e.target.value)} className={ESTILO_CAMPO} />
            )}
          </Campo>
        </div>

        {t && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Campo etiqueta="Estado">
              {(id) => (
                <select
                  id={id}
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoTarea)}
                  className={ESTILO_CAMPO}
                >
                  {ESTADOS_TAREA.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
            </Campo>
            {estado === 'Completada' && (
              <Campo etiqueta="Completada por *">
                {(id) => (
                  <select
                    id={id}
                    value={completadaPor}
                    onChange={(e) => setCompletadaPor(e.target.value)}
                    className={ESTILO_CAMPO}
                  >
                    <option value="">Seleccione una persona</option>
                    {[...new Set([currentUser?.nombreCompleto, t.completadaPor, ...equipo.map((w) => w.nombreCompleto)])]
                      .filter(Boolean)
                      .map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                  </select>
                )}
              </Campo>
            )}
            <Campo etiqueta="Nota" className="sm:col-span-2">
              {(id) => (
                <textarea id={id} rows={2} value={nota} onChange={(e) => setNota(e.target.value)} className={ESTILO_CAMPO} />
              )}
            </Campo>
          </div>
        )}
      </form>
    </Ventana>
  );
};
