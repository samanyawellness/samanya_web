import { Separador } from '../common/Separador';
import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import {
  X,
  Save,
  User,
  Bed,
  HeartPulse,
  ShieldAlert,
  Camera,
  Pill,
  Plus,
  Trash2,
  Clock,
  Calendar,
  Paperclip,
  FileText,
  FilePlus,
  ExternalLink,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import {
  CLASES_DOCUMENTO,
  DIETAS,
  NIVELES_MOVILIDAD,
  NivelMovilidad,
  TIPOS_IDENTIFICACION,
  TipoDieta,
  colorEstado,
  normalizarTipoIdentificacion
} from '../../data/catalogos';
import { Residente, MedicamentoPrescrito, ClaseArchivoResidente, ArchivoAdjuntoResidente } from '../../types';
import { obtenerIniciales } from '../../utils/avatarUtils';
import { limpiarIdentificacion } from '../../utils/formatters';
import { BOTON_SECUNDARIO } from '../common/Ventana';
import { subirArchivoResidente } from '../../services/driveService';

export const EditResidentModal: React.FC = () => {
  const {
    editingResidente,
    setEditingResidente,
    isEditResidenteOpen,
    setIsEditResidenteOpen,
    actualizarResidente,
    activeSede,
    familiares,
    dotaciones,
    setEditingFamiliar,
    setIsEditFamiliarOpen,
    setIsRegisterFamilyOpen,
    abrirSolicitarDotacion,
    showAlert
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'personales' | 'cuidado' | 'medicamentos' | 'acudiente' | 'dotacion' | 'archivos'>('personales');

  const [formData, setFormData] = useState<Partial<Residente>>({});
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [medicamentos, setMedicamentos] = useState<MedicamentoPrescrito[]>([]);
  const [nuevoMed, setNuevoMed] = useState<MedicamentoPrescrito>({
    medicamento: '',
    cantidad: '',
    frecuencia: '',
    fechaFin: '',
    indicaciones: ''
  });

  // Gestión de Archivos y Documentos
  const [archivosExistentes, setArchivosExistentes] = useState<ArchivoAdjuntoResidente[]>([]);
  const [nuevosArchivos, setNuevosArchivos] = useState<
    Array<{
      id: string;
      file: File;
      nombreArchivo: string;
      claseArchivo: ClaseArchivoResidente;
      descripcion?: string;
      tamanoBytes: number;
      tipoMime: string;
    }>
  >([]);
  const [nuevoArchivoClase, setNuevoArchivoClase] = useState<ClaseArchivoResidente>('Historia Clínica / Epicrisis');
  const [nuevoArchivoDescripcion, setNuevoArchivoDescripcion] = useState<string>('');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);

  // Observación opcional para cambios de estado administrativo
  const [observacionCambioEstado, setObservacionCambioEstado] = useState<string>('');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingResidente) {
      setFormData({
        nombres: editingResidente.nombres,
        apellidos: editingResidente.apellidos,
        tipoIdentificacion: editingResidente.tipoIdentificacion,
        identificacion: limpiarIdentificacion(editingResidente.identificacion),
        fechaNacimiento: editingResidente.fechaNacimiento,
        genero: editingResidente.genero,
        habitacion: editingResidente.habitacion,
        cama: editingResidente.cama,
        eps: editingResidente.eps,
        planComplementario: editingResidente.planComplementario || '',
        tipoSangre: editingResidente.tipoSangre,
        nivelMovilidad: editingResidente.nivelMovilidad,
        tipoDieta: editingResidente.tipoDieta,
        alertasClinicas: editingResidente.alertasClinicas || '',
        estado: editingResidente.estado,
        fechaIngreso: editingResidente.fechaIngreso,
        fotoUrl: editingResidente.fotoUrl
      });
      setFotoPreview(editingResidente.fotoUrl);
      setMedicamentos(editingResidente.medicamentos ? [...editingResidente.medicamentos] : []);
      setArchivosExistentes(editingResidente.archivosAdjuntos ? [...editingResidente.archivosAdjuntos] : []);
      setNuevosArchivos([]);
      setArchivoSeleccionado(null);
      setNuevoArchivoDescripcion('');
      setNuevoArchivoClase('Historia Clínica / Epicrisis');
      setObservacionCambioEstado('');
      setActiveTab('personales');
      setHasEdited(false);
    }
  }, [editingResidente]);

  const [hasEdited, setHasEdited] = useState(false);

  const doClose = () => {
    setIsEditResidenteOpen(false);
    setEditingResidente(null);
    setHasEdited(false);
  };

  const handleClose = useUnsavedClose(hasEdited, doClose);

  if (!isEditResidenteOpen || !editingResidente) return null;

  const acudientesResidente = familiares.filter((fam) =>
    fam.residentesAsociados.some((v) => v.idResidente === editingResidente.id)
  );
  const dotacionResidente = dotaciones.filter((d) => d.idResidente === editingResidente.id);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAgregarMedicamento = () => {
    if (!nuevoMed.medicamento.trim() || !nuevoMed.cantidad.trim() || !nuevoMed.frecuencia.trim()) {
      showAlert('Por favor ingrese el nombre del medicamento, la cantidad/dosis y la frecuencia.', 'Revise los datos', 'warning');
      return;
    }
    setMedicamentos((prev) => [...prev, { ...nuevoMed }]);
    setNuevoMed({
      medicamento: '',
      cantidad: '',
      frecuencia: '',
      fechaFin: '',
      indicaciones: ''
    });
  };

  const handleEliminarMedicamento = (index: number) => {
    setMedicamentos((prev) => prev.filter((_, i) => i !== index));
  };

  // Manejo de Archivos
  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setArchivoSeleccionado(f);
    }
  };

  const handleAgregarNuevoArchivo = () => {
    if (!archivoSeleccionado) {
      showAlert('Por favor seleccione un archivo desde su equipo.', 'Revise los datos', 'warning');
      return;
    }

    const idUnico = `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setNuevosArchivos((prev) => [
      ...prev,
      {
        id: idUnico,
        file: archivoSeleccionado,
        nombreArchivo: archivoSeleccionado.name,
        claseArchivo: nuevoArchivoClase,
        descripcion: nuevoArchivoDescripcion.trim(),
        tamanoBytes: archivoSeleccionado.size,
        tipoMime: archivoSeleccionado.type
      }
    ]);

    setArchivoSeleccionado(null);
    setNuevoArchivoDescripcion('');
    const inputElem = document.getElementById('input-archivo-residente-edit') as HTMLInputElement;
    if (inputElem) inputElem.value = '';
  };

  const handleEliminarNuevoArchivo = (id: string) => {
    setNuevosArchivos((prev) => prev.filter((a) => a.id !== id));
  };

  const handleEliminarArchivoExistente = (id?: string | number, index?: number) => {
    setArchivosExistentes((prev) => prev.filter((a, i) => (id !== undefined ? a.id !== id : i !== index)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Subir los nuevos archivos si existen
      const todosLosNuevos = [...nuevosArchivos];
      if (archivoSeleccionado) {
        todosLosNuevos.push({
          id: `doc-${Date.now()}`,
          file: archivoSeleccionado,
          nombreArchivo: archivoSeleccionado.name,
          claseArchivo: nuevoArchivoClase,
          descripcion: nuevoArchivoDescripcion.trim(),
          tamanoBytes: archivoSeleccionado.size,
          tipoMime: archivoSeleccionado.type
        });
      }

      const archivosSubidos: ArchivoAdjuntoResidente[] = [];
      const identificacionRes = limpiarIdentificacion(formData.identificacion || editingResidente.identificacion);
      const nombreCompletoRes = `${formData.nombres || editingResidente.nombres} ${formData.apellidos || editingResidente.apellidos}`.trim();

      for (const arch of todosLosNuevos) {
        try {
          const resSubida = await subirArchivoResidente({
            file: arch.file,
            identificacion: identificacionRes,
            claseArchivo: arch.claseArchivo,
            descripcion: arch.descripcion,
            nombreCompleto: nombreCompletoRes,
            idCentro: editingResidente.idCentro || activeSede.id,
            nombreSede: activeSede?.nombre || 'Sede Central Bogotá'
          });

          archivosSubidos.push({
            id: arch.id,
            idArchivo: resSubida.idArchivo,
            idArchivoClinico: resSubida.idArchivo,
            nombreArchivo: arch.nombreArchivo,
            nombreAlmacenado: resSubida.nombreAlmacenado,
            claseArchivo: arch.claseArchivo,
            descripcion: arch.descripcion,
            tamanoBytes: arch.tamanoBytes,
            tipoMime: arch.tipoMime,
            hash: resSubida.hash,
            rutaRelativa: resSubida.rutaRelativa,
            rutaDrive: resSubida.rutaRelativa,
            driveUrl: resSubida.driveUrl,
            localUrl: resSubida.localUrl,
            url: resSubida.url || (resSubida.rutaRelativa ? `/${resSubida.rutaRelativa}` : resSubida.localUrl),
            fechaSubida: new Date().toISOString()
          });
        } catch (errSub) {
          console.warn('Carga de archivo en modo local:', errSub);
          const fallbackRuta = `Samanya/Residentes/${identificacionRes}/Documentos/${arch.nombreArchivo}`;
          archivosSubidos.push({
            id: arch.id,
            nombreArchivo: arch.nombreArchivo,
            claseArchivo: arch.claseArchivo,
            descripcion: arch.descripcion,
            tamanoBytes: arch.tamanoBytes,
            tipoMime: arch.tipoMime,
            rutaRelativa: fallbackRuta,
            url: URL.createObjectURL(arch.file),
            fechaSubida: new Date().toISOString()
          });
        }
      }

      const archivosFinales = [...archivosExistentes, ...archivosSubidos];

      const hayCambioEstado = Boolean(
        formData.estado && editingResidente && formData.estado !== editingResidente.estado
      );

      await actualizarResidente(editingResidente.id, {
        ...formData,
        identificacion: identificacionRes,
        fotoUrl: fotoPreview,
        medicamentos,
        archivosAdjuntos: archivosFinales.length > 0 ? archivosFinales : undefined,
        observacionCambioEstado: hayCambioEstado && observacionCambioEstado.trim() ? observacionCambioEstado.trim() : undefined
      });

      doClose();
    } catch (err) {
      console.error('[EditResidentModal] Error al actualizar residente:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalArchivos = archivosExistentes.length + nuevosArchivos.length + (archivoSeleccionado ? 1 : 0);
  const hayCambioEstado = Boolean(formData.estado && editingResidente && formData.estado !== editingResidente.estado);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-3xl lg:max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
              Editar Información del Residente
            </h3>
            <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
              {editingResidente.codigoExpediente} • {editingResidente.nombreCompleto}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mismas secciones y orden que Registrar Residente */}
        <Separador
          etiqueta="Secciones del residente"
          secciones={[
            { id: 'personales', texto: 'Datos Personales' },
            { id: 'cuidado', texto: 'Cuidado y Dieta' },
            { id: 'medicamentos', texto: 'Medicamentos', total: medicamentos.length },
            { id: 'acudiente', texto: 'Acudiente', total: acudientesResidente.length },
            { id: 'dotacion', texto: 'Dotación', total: dotacionResidente.length },
            { id: 'archivos', texto: 'Documentos', total: totalArchivos }
          ]}
          activa={activeTab}
          onCambiar={setActiveTab}
          className="px-2"
        />

        {/* Formulario */}
        <form onSubmit={handleSubmit} onChange={() => setHasEdited(true)} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: DATOS PERSONALES */}
          {activeTab === 'personales' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Foto Opcional del Residente */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center gap-4">
                <div className="relative">
                  {fotoPreview ? (
                    <img
                      src={fotoPreview}
                      alt={editingResidente.nombreCompleto}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--color-border)] shadow-xs"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary-dark)] text-white border border-transparent font-serif font-bold text-xl flex items-center justify-center shrink-0 shadow-inner">
                      {obtenerIniciales(
                        formData.nombres || editingResidente.nombres,
                        formData.apellidos || editingResidente.apellidos,
                        editingResidente.nombreCompleto
                      )}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Foto del Residente <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 bg-white hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{fotoPreview ? 'Cambiar Foto' : 'Seleccionar Archivo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {fotoPreview && (
                      <button
                        type="button"
                        onClick={() => setFotoPreview(undefined)}
                        className="px-2.5 py-1.5 text-xs text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-xl transition-colors cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  Identificación y Datos Personales
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Nombres *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nombres || ''}
                      onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Apellidos (primero y segundo) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.apellidos || ''}
                      onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Tipo Doc
                      </label>
                      <select
                        value={normalizarTipoIdentificacion(formData.tipoIdentificacion)}
                        onChange={(e) => setFormData({ ...formData, tipoIdentificacion: e.target.value })}
                        className="w-full px-2 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                      >
                        {TIPOS_IDENTIFICACION.map((t) => (
                          <option key={t.valor} value={t.valor}>{t.nombre}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Número Identificación *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.identificacion || ''}
                        onChange={(e) => setFormData({ ...formData, identificacion: limpiarIdentificacion(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Fecha Nacimiento
                      </label>
                      <input
                        type="date"
                        value={formData.fechaNacimiento || ''}
                        onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Género
                      </label>
                      <select
                        value={formData.genero || 'F'}
                        onChange={(e) => setFormData({ ...formData, genero: e.target.value as 'M' | 'F' | 'OTRO' })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                      >
                        <option value="F">Femenino</option>
                        <option value="M">Masculino</option>
                        <option value="OTRO">Otro</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4" />
                  Cobertura de Salud
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    EPS
                  </label>
                  <input
                    type="text"
                    value={formData.eps || ''}
                    onChange={(e) => setFormData({ ...formData, eps: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Plan Complementario
                  </label>
                  <input
                    type="text"
                    value={formData.planComplementario || ''}
                    onChange={(e) => setFormData({ ...formData, planComplementario: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Grupo Sanguíneo
                  </label>
                  <select
                    value={formData.tipoSangre || ''}
                    onChange={(e) => setFormData({ ...formData, tipoSangre: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="">Sin dato</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CUIDADO & DIETA */}
          {activeTab === 'cuidado' && (
            <div className="space-y-5 animate-in fade-in duration-150 pb-20 min-h-[380px]">
              <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
                <Bed className="w-4 h-4" />
                Habitación y Cuidados Asistenciales
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Habitación *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.habitacion || ''}
                    onChange={(e) => setFormData({ ...formData, habitacion: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Cama Asignada *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.cama || ''}
                    onChange={(e) => setFormData({ ...formData, cama: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Fecha de Ingreso *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fechaIngreso || ''}
                    onChange={(e) => setFormData({ ...formData, fechaIngreso: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[var(--color-text-main)]">
                      Estado Administrativo *
                    </label>
                    {hayCambioEstado && (
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                        Modificado
                      </span>
                    )}
                  </div>
                  <select
                    value={formData.estado || 'Activo'}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] cursor-pointer shadow-2xs"
                  >
                    <option value="Activo">Activo (Residente en sede)</option>
                    <option value="En Observación">En Observación (Monitoreo especial)</option>
                    <option value="Hospitalizado">Hospitalizado (Centro asistencial externo)</option>
                    <option value="Egresado">Egresado (Salida institucional definitiva)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Nivel de Movilidad
                  </label>
                  <select
                    value={formData.nivelMovilidad || 'Sin registrar'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nivelMovilidad: e.target.value as NivelMovilidad
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    {(!formData.nivelMovilidad || formData.nivelMovilidad === 'Sin registrar') && (
                      <option value="Sin registrar">Sin registrar</option>
                    )}
                    {NIVELES_MOVILIDAD.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Tipo de Dieta
                  </label>
                  <select
                    value={formData.tipoDieta || 'Normal / General'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        tipoDieta: e.target.value as TipoDieta
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    {DIETAS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Alertas Clínicas y Alergias</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formData.alertasClinicas || ''}
                    onChange={(e) => setFormData({ ...formData, alertasClinicas: e.target.value })}
                    placeholder="Ej. Alergias, caídas, hipertensión"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
                  />
                </div>

              {/* Tarjeta condicional interactiva: Observación de Cambio de Estado en Bitácora */}
              {hayCambioEstado && (
                <div className="p-4 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-2xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-150 shadow-xs">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="w-8 h-8 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-special-text)] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-[var(--color-text-main)]">
                        Registro de Novedad por Cambio de Estado Administrativo
                      </h5>
                      <div className="flex items-center gap-2 mt-0.5 text-xs">
                        <span className="text-[var(--color-text-sec)]">Estado previo:</span>
                        <span className="font-bold px-2 py-0.5 rounded-full bg-white border border-[var(--color-border)] text-[var(--color-text-main)]">
                          {editingResidente.estado}
                        </span>
                        <span className="text-[var(--color-pending-text)] font-bold">&rarr;</span>
                        <span className="text-[var(--color-text-sec)]">Nuevo estado:</span>
                        <span className="font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                          {formData.estado}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Observación / Motivo del Cambio de Estado <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ej. Traslado a urgencias o reingreso a sede"
                      value={observacionCambioEstado}
                      onChange={(e) => setObservacionCambioEstado(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] placeholder:text-[var(--color-text-sec)] shadow-inner"
                    />
                    <p className="text-xs text-[var(--color-text-sec)] mt-1">
                      Esta novedad quedará registrada automáticamente en la <strong>Bitácora Asistencial</strong> del residente con la notación de cambio de estado.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: FARMACOTERAPIA */}
          {activeTab === 'medicamentos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h4 className="text-xs font-sans font-bold text-[var(--color-text-sec)] flex items-center gap-1.5">
                <Pill className="w-4 h-4" />
                <span>Medicamentos Prescritos</span>
              </h4>

              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Medicamento
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Losartán 50 mg"
                      value={nuevoMed.medicamento}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, medicamento: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Cantidad / Dosis
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. 1 tableta, 10 ml"
                      value={nuevoMed.cantidad}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, cantidad: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Frecuencia
                    </label>
                    <input
                      type="text"
                      list="frecuencias-sugeridas-edit"
                      placeholder="Ej. Cada 8 horas"
                      value={nuevoMed.frecuencia}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, frecuencia: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary)]"
                    />
                    <datalist id="frecuencias-sugeridas-edit">
                      <option value="Cada 8 horas" />
                      <option value="Cada 12 horas" />
                      <option value="Cada 24 horas (Mañana)" />
                      <option value="Cada 24 horas (Noche)" />
                      <option value="Con el desayuno" />
                      <option value="Antes de dormir" />
                      <option value="Según necesidad / SOS" />
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Hasta qué fecha <span className="text-[var(--color-text-sec)] font-normal">(Vacío = Continuo)</span>
                    </label>
                    <input
                      type="date"
                      value={nuevoMed.fechaFin}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, fechaFin: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Indicaciones Especiales <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Tomar en ayunas"
                    value={nuevoMed.indicaciones}
                    onChange={(e) => setNuevoMed({ ...nuevoMed, indicaciones: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAgregarMedicamento}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Medicamento</span>
                  </button>
                </div>
              </div>

              {/* Lista actual de medicamentos */}
              <div className="space-y-2">
                <span className="text-xs font-sans font-bold text-[var(--color-text-sec)]">
                  Medicamentos Prescritos ({medicamentos.length})
                </span>

                {medicamentos.length === 0 ? (
                  <div className="p-3 bg-[var(--color-page-bg)] rounded-xl text-center text-xs text-[var(--color-text-sec)]">
                    No tiene medicamentos prescritos registrados.
                  </div>
                ) : (
                  medicamentos.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-3 shadow-2xs hover:border-[var(--color-success-text)]/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center shrink-0">
                          <Pill className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[var(--color-text-main)] flex items-center gap-2">
                            <span>{m.medicamento}</span>
                            <span className="text-xs bg-[var(--color-surface-hover)] text-[var(--color-text-main)] px-1.5 py-0.5 rounded font-medium">
                              Dosis: {m.cantidad}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--color-text-sec)] flex items-center gap-3 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {m.frecuencia}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Hasta: {m.fechaFin ? m.fechaFin : 'Continuo'}
                            </span>
                          </div>
                          {m.indicaciones && (
                            <div className="text-xs text-[var(--color-text-sec)] italic mt-0.5">
                              {m.indicaciones}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEliminarMedicamento(idx)}
                        className="w-7 h-7 rounded-lg bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        title="Eliminar medicamento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ACUDIENTE */}
          {activeTab === 'acudiente' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              {acudientesResidente.length === 0 && (
                <p className="text-sm text-[var(--color-text-sec)]">Este residente todavía no tiene acudientes.</p>
              )}
              {acudientesResidente.map((fam) => {
                const vinculo = fam.residentesAsociados.find((v) => v.idResidente === editingResidente.id);
                return (
                  <div
                    key={fam.id}
                    className="p-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-page-bg)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--color-text-main)]">
                        {fam.nombreCompleto}
                        {vinculo?.esPrincipal ? ' (principal)' : ''}
                      </p>
                      <p className="text-sm text-[var(--color-text-sec)]">
                        {vinculo?.parentesco} · {fam.telefonoPrincipal} · {fam.email}
                      </p>
                      <p className="text-xs text-[var(--color-text-sec)] mt-1">
                        {vinculo?.autorizadoSalidas ? 'Puede retirar al residente' : 'No puede retirar al residente'} ·{' '}
                        {vinculo?.responsablePago ? 'Responsable de pagos' : 'No es responsable de pagos'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFamiliar(fam);
                        setIsEditFamiliarOpen(true);
                      }}
                      className={BOTON_SECUNDARIO}
                    >
                      Editar acudiente
                    </button>
                  </div>
                );
              })}
              <button type="button" onClick={() => setIsRegisterFamilyOpen(true)} className={BOTON_SECUNDARIO}>
                Registrar acudiente
              </button>
            </div>
          )}

          {/* TAB 5: DOTACIÓN */}
          {activeTab === 'dotacion' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              {dotacionResidente.length === 0 && (
                <p className="text-sm text-[var(--color-text-sec)]">Este residente no tiene dotación registrada.</p>
              )}
              {dotacionResidente.length > 0 && (
                <ul className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-2xl overflow-hidden">
                  {dotacionResidente.map((d) => (
                    <li key={d.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0">
                        <strong>{d.nombreElemento}</strong>
                        <span className="text-[var(--color-text-sec)]"> · {d.cantidad} · {d.categoria}</span>
                      </span>
                      <span className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold ${colorEstado(d.estadoElemento === 'Entregado' || d.estadoElemento === 'Renovado' ? 'Completada' : 'Pendiente')}`}>
                        {d.estadoElemento}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => abrirSolicitarDotacion(editingResidente)}
                className={BOTON_SECUNDARIO}
              >
                Solicitar dotación
              </button>
            </div>
          )}

          {/* TAB 6: DOCUMENTOS */}
          {activeTab === 'archivos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-[#F2F7F4] border border-[var(--color-primary)]/20 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[var(--color-primary-dark)] text-white shrink-0 mt-0.5">
                  <Paperclip className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[var(--color-text-main)]">
                    Expediente Digital y Archivos Adjuntos
                  </h4>
                </div>
              </div>

              {/* Formulario para Adjuntar Nuevo Archivo */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <h5 className="text-xs font-bold text-[var(--color-text-main)] flex items-center gap-1.5 font-sans ">
                  <FilePlus className="w-4 h-4" />
                  <span>Subir Nuevo Documento</span>
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Seleccionar Archivo (PDF, JPG, PNG, DOCX)
                    </label>
                    <input
                      id="input-archivo-residente-edit"
                      type="file"
                      accept=".pdf,image/*,.doc,.docx"
                      onChange={handleFileSelected}
                      className="w-full text-xs text-[var(--color-text-sec)] file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border file:border-[var(--color-border)] file:text-xs file:font-bold file:bg-white file:text-[var(--color-primary-dark)] hover:file:bg-[var(--color-surface-subtle)] file:cursor-pointer cursor-pointer border border-[var(--color-border)] rounded-xl p-1 bg-white"
                    />
                    {archivoSeleccionado && (
                      <span className="text-xs text-[var(--color-primary)] font-semibold mt-1 block">
                        Seleccionado: {archivoSeleccionado.name} ({(archivoSeleccionado.size / 1024).toFixed(1)} KB)
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Clase de Archivo *
                    </label>
                    <select
                      value={nuevoArchivoClase}
                      onChange={(e) => setNuevoArchivoClase(e.target.value as ClaseArchivoResidente)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      {CLASES_DOCUMENTO.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Título o Descripción del Documento <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Epicrisis, exámenes de sangre"
                    value={nuevoArchivoDescripcion}
                    onChange={(e) => setNuevoArchivoDescripcion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAgregarNuevoArchivo}
                    disabled={!archivoSeleccionado}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar a la Lista</span>
                  </button>
                </div>
              </div>

              {/* Lista de Documentos: Existentes y Pendientes de Guardar */}
              <div className="space-y-3">
                {/* Nuevos por Guardar */}
                {nuevosArchivos.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-sans font-bold text-[var(--color-primary)] flex items-center gap-1.5">
                      <span>Nuevos Archivos por Subir ({nuevosArchivos.length})</span>
                    </span>
                    {nuevosArchivos.map((a) => (
                      <div
                        key={a.id}
                        className="p-3 bg-[#F2F7F4] rounded-xl border border-[var(--color-primary)]/30 flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white border border-[var(--color-primary)]/30 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-[var(--color-text-main)] truncate max-w-[220px]">
                                {a.nombreArchivo}
                              </span>
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                {a.claseArchivo}
                              </span>
                              <span className="text-xs text-[var(--color-text-sec)]">
                                ({(a.tamanoBytes / 1024).toFixed(1)} KB)
                              </span>
                              <span className="text-xs text-[var(--color-text-sec)] font-bold">
                                • Pendiente de guardar
                              </span>
                            </div>
                            {a.descripcion && (
                              <p className="text-xs text-[var(--color-text-sec)] truncate mt-0.5">
                                {a.descripcion}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEliminarNuevoArchivo(a.id)}
                          className="p-1.5 hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Quitar de la lista"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Archivos Existentes */}
                <div className="space-y-2">
                  <span className="text-xs font-sans font-bold text-[var(--color-text-sec)]">
                    Archivos Registrados en el Expediente ({archivosExistentes.length})
                  </span>

                  {archivosExistentes.length === 0 ? (
                    <div className="p-4 bg-[var(--color-page-bg)] rounded-xl text-center text-xs text-[var(--color-text-sec)]">
                      El residente no tiene archivos registrados previamente.
                    </div>
                  ) : (
                    archivosExistentes.map((a, idx) => (
                      <div
                        key={a.id || idx}
                        className="p-3 bg-white rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-3 shadow-2xs hover:border-[var(--color-primary)]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-[var(--color-text-main)] truncate max-w-[220px]">
                                {a.nombreArchivo}
                              </span>
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">
                                {a.claseArchivo}
                              </span>
                              {a.tamanoBytes && (
                                <span className="text-xs text-[var(--color-text-sec)]">
                                  ({(a.tamanoBytes / 1024).toFixed(1)} KB)
                                </span>
                              )}
                            </div>
                            {a.descripcion && (
                              <p className="text-xs text-[var(--color-text-sec)] truncate mt-0.5">
                                {a.descripcion}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {a.url && (
                            <a
                              href={a.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-lg text-[var(--color-primary)] transition-colors flex items-center gap-1 text-xs font-bold"
                              title="Abrir documento"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Ver</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleEliminarArchivoExistente(a.id, idx)}
                            className="p-1.5 hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] rounded-lg transition-colors cursor-pointer"
                            title="Eliminar archivo del residente"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Footer de Acciones */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
