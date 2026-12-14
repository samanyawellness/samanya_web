import React, { useState } from 'react';
import { FilePlus2, Save, Trash2 } from 'lucide-react';
import { obtenerFechaBogota, useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { TIPOS_CONSENTIMIENTO } from '../../data/catalogos';
import { CONEXION } from '../../data/conexion';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Campo, ESTILO_CAMPO, Ventana } from '../common/Ventana';

const MAX_DOCUMENTO = 1024 * 1024;

export const ConsentimientoModal: React.FC = () => {
  const { ventana } = useOperacion();
  return ventana === 'consentimiento' ? <Formulario /> : null;
};

const Formulario: React.FC = () => {
  const { residentes, familiares, activeSede, currentUser, showAlert, showToast } = useAdmin();
  const { crearConsentimiento, cerrarVentana } = useOperacion();

  const [idResidente, setIdResidente] = useState(0);
  const [tipo, setTipo] = useState<string>(TIPOS_CONSENTIMIENTO[0]);
  const [descripcion, setDescripcion] = useState('');
  const [idsFamiliares, setIdsFamiliares] = useState<number[]>([]);
  const [documento, setDocumento] = useState<{ nombre: string; url: string } | null>(null);
  const [cambio, setCambio] = useState(false);

  const cerrar = useUnsavedClose(cambio, cerrarVentana);
  const deSede = residentes.filter((r) => r.idCentro === activeSede.id && r.estado !== 'Egresado');
  const acudientesDe = (id: number) =>
    familiares.flatMap((f) => {
      const v = f.residentesAsociados.find((x) => x.idResidente === id);
      return v ? [{ ...f, parentesco: v.parentesco, esPrincipal: v.esPrincipal }] : [];
    });
  const acudientes = acudientesDe(idResidente);

  const adjuntar = (archivo?: File) => {
    if (!archivo) return;
    if (archivo.size > MAX_DOCUMENTO) {
      showAlert('El documento pesa más de 1 MB. Adjunte uno más liviano.', 'Documento muy pesado', 'warning');
      return;
    }
    const lector = new FileReader();
    lector.onload = () => setDocumento({ nombre: archivo.name, url: String(lector.result) });
    lector.readAsDataURL(archivo);
  };

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    const falta = (m: string) => showAlert(m, 'Falta un dato', 'warning');
    if (!idResidente) return falta('Elija el residente.');
    if (!descripcion.trim()) return falta('Explique a la familia qué está autorizando.');
    if (idsFamiliares.length === 0) return falta('Elija al menos un acudiente que deba responder.');

    crearConsentimiento({
      idCentro: activeSede.id,
      idResidente,
      tipo,
      descripcion: descripcion.trim(),
      fechaEnvio: obtenerFechaBogota(),
      estado: 'Pendiente',
      destinatarios: acudientes
        .filter((a) => idsFamiliares.includes(a.id))
        .map((a) => ({ idFamiliar: a.id, nombre: a.nombreCompleto, parentesco: a.parentesco, email: a.email })),
      nombreDocumento: documento?.nombre,
      documentoUrl: documento?.url,
      creadoPor: currentUser?.nombreCompleto || 'Administrador'
    });
    showToast(CONEXION.consentimientos ? 'Consentimiento enviado a la familia' : 'Consentimiento guardado', 'success');
    cerrarVentana();
  };

  return (
    <Ventana
      titulo="Nuevo Consentimiento"
      onCerrar={cerrar}
      pie={
        <>
          <button type="button" onClick={cerrar} className={BOTON_SECUNDARIO}>
            Cancelar
          </button>
          <button type="submit" form="form-consentimiento" className={BOTON_PRINCIPAL}>
            <Save className="w-4 h-4" />
            {CONEXION.consentimientos ? 'Enviar a la familia' : 'Guardar consentimiento'}
          </button>
        </>
      }
    >
      <form
        id="form-consentimiento"
        noValidate
        onSubmit={guardar}
        onChange={() => setCambio(true)}
        className="space-y-4"
      >
        <AvisoSinConexion parte="consentimientos" detalle="La familia todavía no lo recibe." />
        <div className="grid sm:grid-cols-2 gap-4">
          <Campo etiqueta="Residente *">
            {(id) => (
              <select
                id={id}
                value={idResidente}
                onChange={(e) => {
                  const nuevo = Number(e.target.value);
                  const lista = acudientesDe(nuevo);
                  const principal = lista.find((a) => a.esPrincipal) || lista[0];
                  setIdResidente(nuevo);
                  setIdsFamiliares(principal ? [principal.id] : []);
                }}
                className={ESTILO_CAMPO}
              >
                <option value={0}>Seleccione un residente</option>
                {deSede.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombreCompleto} (Hab. {r.habitacion})
                  </option>
                ))}
              </select>
            )}
          </Campo>
          <Campo etiqueta="Tipo de consentimiento *">
            {(id) => (
              <select id={id} value={tipo} onChange={(e) => setTipo(e.target.value)} className={ESTILO_CAMPO}>
                {TIPOS_CONSENTIMIENTO.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}
          </Campo>
        </div>

        <Campo etiqueta="Qué se autoriza *">
          {(id) => (
            <textarea
              id={id}
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Qué se hará, cuándo y por qué"
              className={ESTILO_CAMPO}
            />
          )}
        </Campo>

        <fieldset>
          <legend className="text-sm font-bold mb-1.5">Quién debe responder *</legend>
          {!idResidente && <p className="text-sm text-[var(--color-text-sec)]">Elija primero el residente.</p>}
          {idResidente > 0 && acudientes.length === 0 && (
            <p className="text-sm text-[var(--color-alert-text)]">
              Este residente no tiene acudientes. Registre uno antes de continuar.
            </p>
          )}
          {acudientes.map((a) => (
            <label key={a.id} className="min-h-[44px] flex items-center gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={idsFamiliares.includes(a.id)}
                onChange={(e) =>
                  setIdsFamiliares((prev) => (e.target.checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)))
                }
                className="w-5 h-5 shrink-0 accent-[var(--color-primary-dark)]"
              />
              <span>
                <strong>{a.nombreCompleto}</strong> · {a.parentesco}
                {a.esPrincipal ? ' · principal' : ''}
              </span>
            </label>
          ))}
        </fieldset>

        <div>
          <p className="text-sm font-bold mb-1.5">Documento (opcional)</p>
          {documento ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] pl-3 text-sm">
              <span className="truncate">{documento.nombre}</span>
              <button
                type="button"
                aria-label="Quitar documento"
                onClick={() => setDocumento(null)}
                className="w-11 h-11 flex items-center justify-center text-[var(--color-alert-text)] cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className={`${BOTON_SECUNDARIO} focus-within:ring-2`}>
              <FilePlus2 className="w-4 h-4" />
              Adjuntar documento
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => adjuntar(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          )}
        </div>
      </form>
    </Ventana>
  );
};
