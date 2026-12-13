import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import {
  X,
  ChevronLeft,
  UserPlus,
  HeartHandshake,
  Stethoscope,
  AlertTriangle,
  AlertCircle,
  Camera,
  Pill,
  Plus,
  Trash2,
  Clock,
  Calendar,
  Paperclip,
  FileText,
  FilePlus,
  Upload
} from 'lucide-react';
import { MedicamentoPrescrito, ClaseArchivoResidente, ArchivoAdjuntoResidente } from '../../types';
import { obtenerIniciales } from '../../utils/avatarUtils';
import { limpiarIdentificacion } from '../../utils/formatters';
import { subirArchivoResidente } from '../../services/driveService';

export const RegisterResidentModal: React.FC = () => {
  const {
    isRegisterResidentOpen,
    setIsRegisterResidentOpen,
    registrarResidente,
    activeSede,
    catalogoDotacion,
    showAlert,
    showToast
  } = useAdmin();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);

  // Registro del momento en que se ingresa al paso 6 para evitar submits accidentales por doble clic en el paso 5
  const step6MountedAt = React.useRef<number>(0);
  React.useEffect(() => {
    if (step === 6) {
      step6MountedAt.current = Date.now();
    }
  }, [step]);

  // Archivos y Documentos del Residente (Opcionales)
  const CLASES_ARCHIVOS: ClaseArchivoResidente[] = [
    'Historia Clínica / Epicrisis',
    'Exámenes / Laboratorios',
    'Fórmulas y Órdenes Médicas',
    'Documento de Identidad',
    'Consentimiento Informado',
    'Afiliación EPS / Seguro',
    'Otro / Soporte General'
  ];

  const [archivos, setArchivos] = useState<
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

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setArchivoSeleccionado(f);
    }
  };

  const handleAgregarArchivo = () => {
    if (!archivoSeleccionado) {
      showAlert('Por favor seleccione un archivo desde su equipo.', 'Archivo no seleccionado', 'warning');
      return;
    }

    const idUnico = `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setArchivos((prev) => [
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
    const inputElem = document.getElementById('input-archivo-residente') as HTMLInputElement;
    if (inputElem) inputElem.value = '';
  };

  const handleEliminarArchivo = (id: string) => {
    setArchivos((prev) => prev.filter((a) => a.id !== id));
  };

  // Lista de Dotación de Ingreso (Catálogo Sugerido + Personalización)
  const [itemsDotacion, setItemsDotacion] = useState<
    Array<{
      idElementoCatalogo?: number | null;
      nombreElemento: string;
      categoria: string;
      cantidad: number;
      frecuenciaCambioMeses?: number | null;
      condicionEntrega: string;
      notas: string;
      incluido: boolean;
    }>
  >(() => {
    return (catalogoDotacion || [])
      .filter((c) => c.esSugeridoIngreso && c.estado === 'Activo')
      .map((c) => ({
        idElementoCatalogo: c.id,
        nombreElemento: c.nombreElemento,
        categoria: c.categoria,
        cantidad: c.cantidadDefecto || 1,
        frecuenciaCambioMeses: c.frecuenciaCambioMeses,
        condicionEntrega: 'Nuevo',
        notas: '',
        incluido: true
      }));
  });

  const [nuevoItemDotacion, setNuevoItemDotacion] = useState({
    nombreElemento: '',
    categoria: 'Lencería y Ropa de Cama',
    cantidad: 1,
    frecuenciaCambioMeses: 12 as number | null
  });

  // Lista de Medicamentos Prescritos
  const [medicamentos, setMedicamentos] = useState<MedicamentoPrescrito[]>([]);
  const [nuevoMed, setNuevoMed] = useState<MedicamentoPrescrito>({
    medicamento: '',
    cantidad: '',
    frecuencia: '',
    fechaFin: '',
    indicaciones: ''
  });

  const [hasEdited, setHasEdited] = useState(false);

  const handleClose = useUnsavedClose(hasEdited, () => {
    setHasEdited(false);
    setIsRegisterResidentOpen(false);
  });

  // Form State
  const [formData, setFormData] = useState({
    tipoIdentificacion: 'CC',
    identificacion: '',
    nombres: '',
    primerApellido: '',
    segundoApellido: '',
    fechaNacimiento: '',
    genero: 'F' as 'M' | 'F' | 'OTRO',
    eps: 'Sanitas EPS',
    planComplementario: '',
    tipoSangre: 'O+',
    habitacion: '',
    cama: '',
    fechaIngreso: new Date().toISOString().split('T')[0],
    estado: 'Activo' as 'Activo' | 'En Observación' | 'Hospitalizado' | 'Egresado',
    nivelMovilidad: 'Independiente' as const,
    tipoDieta: 'Normal / General' as const,
    alertasClinicas: '',
    observaciones: '',
    // Acudiente en el mismo flujo
    incluirAcudiente: true,
    acudienteNombres: '',
    acudienteApellidos: '',
    acudienteIdentificacion: '',
    acudienteParentesco: 'Hijo/a',
    acudienteTelefono: '',
    acudienteEmail: ''
  });

  if (!isRegisterResidentOpen) return null;

  const handleAgregarMedicamento = () => {
    if (!nuevoMed.medicamento.trim() || !nuevoMed.cantidad.trim() || !nuevoMed.frecuencia.trim()) {
      showAlert(
        'Por favor ingrese el nombre del medicamento, la dosis/cantidad y la frecuencia de administración.',
        'Medicamento Incompleto',
        'warning'
      );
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

  const validarPaso = (pasoActual: number): boolean => {
    if (pasoActual === 1) {
      if (!formData.nombres.trim() || !formData.primerApellido.trim() || !formData.identificacion.trim()) {
        showAlert(
          'Por favor complete los campos obligatorios del residente:\n• Nombres\n• Primer Apellido\n• Número de Documento',
          'Datos Personales Requeridos',
          'warning'
        );
        setErrorMensaje('Complete los campos obligatorios del residente (Nombres, Primer Apellido y Documento).');
        return false;
      }
    }
    if (pasoActual === 2) {
      if (!formData.habitacion.trim()) {
        showAlert(
          'Por favor asigne la habitación correspondiente al residente en la sede.',
          'Habitación Requerida',
          'warning'
        );
        setErrorMensaje('Por favor ingrese la Habitación Asignada antes de continuar.');
        return false;
      }
    }
    if (pasoActual === 4 && formData.incluirAcudiente) {
      const tieneDatos = !!(
        formData.acudienteNombres.trim() ||
        formData.acudienteApellidos.trim() ||
        formData.acudienteIdentificacion.trim() ||
        formData.acudienteTelefono.trim() ||
        formData.acudienteEmail.trim()
      );
      if (tieneDatos) {
        if (!formData.acudienteNombres.trim()) {
          showAlert('Por favor complete los nombres del acudiente responsable o desmarque la opción.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('Complete los nombres del acudiente responsable.');
          return false;
        }
        if (!formData.acudienteTelefono.trim()) {
          showAlert('Por favor complete el teléfono o WhatsApp de contacto del acudiente responsable.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('Complete el teléfono de contacto del acudiente.');
          return false;
        }
        if (!formData.acudienteEmail.trim()) {
          showAlert('El correo electrónico del acudiente es obligatorio para su vinculación institucional y acceso al portal.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('El correo electrónico del acudiente es obligatorio.');
          return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.acudienteEmail.trim())) {
          showAlert('Por favor ingrese un correo electrónico válido para el acudiente (ej. nombre@dominio.com).', 'Correo Inválido', 'warning');
          setErrorMensaje('El correo del acudiente no tiene un formato válido.');
          return false;
        }
      }
    }
    setErrorMensaje(null);
    return true;
  };

  const getBotonSiguienteTexto = () => {
    switch (step) {
      case 1:
        return 'Siguiente: Cuidado & Dieta →';
      case 2:
        return 'Siguiente: Medicamentos →';
      case 3:
        return 'Siguiente: Acudiente Responsable →';
      case 4:
        return 'Siguiente: Dotación & Entregas →';
      case 5:
        return 'Siguiente: Documentos & Archivos (Paso 6) →';
      default:
        return 'Continuar →';
    }
  };

  const handleNextStep = () => {
    if (!validarPaso(step)) return;
    setErrorMensaje(null);
    setStep((prev) => ((prev < 6 ? prev + 1 : prev) as any));
  };

  const handleGoToStep = (targetStep: number) => {
    if (targetStep > step) {
      if (!validarPaso(step)) return;
    }
    setErrorMensaje(null);
    setStep(targetStep as any);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (step < 6) {
      handleNextStep();
      return;
    }

    // Salvaguarda: ignorar si el usuario acaba de pasar al paso 6 en los últimos 600ms (evita submits por doble clic en el paso 5)
    if (Date.now() - step6MountedAt.current < 600) {
      console.warn('[RegisterResidentModal] Guardado bloqueado por protección anti-doble clic al entrar al paso 6.');
      return;
    }

    if (!formData.nombres?.trim() || !formData.primerApellido?.trim() || !formData.identificacion?.trim()) {
      showAlert(
        'Por favor complete los datos obligatorios del residente en el Paso 1 (Nombres, Primer Apellido y Documento).',
        'Datos Obligatorios Requeridos',
        'warning'
      );
      setErrorMensaje('Por favor complete Nombres, Primer Apellido y Documento.');
      setStep(1);
      return;
    }

    if (!formData.habitacion?.trim()) {
      showAlert(
        'Por favor asigne la habitación del residente en el Paso 2 (Cuidado & Dieta).',
        'Habitación Asignada Requerida',
        'warning'
      );
      setErrorMensaje('Por favor asigne la habitación del residente.');
      setStep(2);
      return;
    }

    if (formData.incluirAcudiente) {
      const tieneDatos = !!(
        formData.acudienteNombres.trim() ||
        formData.acudienteApellidos.trim() ||
        formData.acudienteIdentificacion.trim() ||
        formData.acudienteTelefono.trim() ||
        formData.acudienteEmail.trim()
      );
      if (tieneDatos) {
        if (!formData.acudienteNombres.trim()) {
          showAlert('Por favor ingrese los nombres del acudiente responsable o desmarque la casilla.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('Complete los nombres del acudiente responsable.');
          setStep(4);
          return;
        }
        if (!formData.acudienteTelefono.trim()) {
          showAlert('Por favor ingrese el teléfono / WhatsApp de contacto del acudiente.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('Complete el teléfono del acudiente.');
          setStep(4);
          return;
        }
        if (!formData.acudienteEmail.trim()) {
          showAlert('El correo electrónico del acudiente es obligatorio para su vinculación en el sistema.', 'Acudiente Responsable', 'warning');
          setErrorMensaje('El correo electrónico del acudiente es obligatorio.');
          setStep(4);
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.acudienteEmail.trim())) {
          showAlert('Por favor ingrese un correo electrónico válido para el acudiente (ej. nombre@dominio.com).', 'Correo Inválido', 'warning');
          setErrorMensaje('El correo del acudiente no es válido.');
          setStep(4);
          return;
        }
      }
    }

    setIsSubmitting(true);
    try {
      // Procesar y subir archivos adjuntos (opcionales)
      const todosLosArchivos = [...archivos];
      if (archivoSeleccionado) {
        todosLosArchivos.push({
          id: `doc-${Date.now()}`,
          file: archivoSeleccionado,
          nombreArchivo: archivoSeleccionado.name,
          claseArchivo: nuevoArchivoClase,
          descripcion: nuevoArchivoDescripcion.trim(),
          tamanoBytes: archivoSeleccionado.size,
          tipoMime: archivoSeleccionado.type
        });
      }

      const archivosProcesados: ArchivoAdjuntoResidente[] = [];
      for (const arch of todosLosArchivos) {
        try {
          const resSubida = await subirArchivoResidente({
            file: arch.file,
            identificacion: formData.identificacion,
            claseArchivo: arch.claseArchivo,
            descripcion: arch.descripcion,
            nombreCompleto: `${formData.nombres.trim()} ${[formData.primerApellido.trim(), formData.segundoApellido.trim()].filter(Boolean).join(' ')}`.trim(),
            idCentro: activeSede.id,
            nombreSede: activeSede?.nombre || 'Sede Central Bogotá'
          });

          archivosProcesados.push({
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
          console.warn('Carga de archivo residente en modo local:', errSub);
          const docIdLimpio = formData.identificacion.trim().replace(/[^a-zA-Z0-9]/g, '') || 'SIN_DOC';
          const sedeNombre = activeSede?.nombre || 'Sede Central Bogotá';
          const fallbackRuta = `Samanya/${sedeNombre}/Residentes/${docIdLimpio}/Documentos/${arch.nombreArchivo}`;
          archivosProcesados.push({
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

      await registrarResidente({
        idCentro: activeSede.id,
        tipoIdentificacion: formData.tipoIdentificacion,
        identificacion: limpiarIdentificacion(formData.identificacion).trim(),
        nombres: formData.nombres.trim(),
        apellidos: [formData.primerApellido.trim(), formData.segundoApellido.trim()].filter(Boolean).join(' '),
        nombreCompleto: `${formData.nombres.trim()} ${[formData.primerApellido.trim(), formData.segundoApellido.trim()].filter(Boolean).join(' ')}`.trim(),
        fechaNacimiento: formData.fechaNacimiento || '1945-01-01',
        genero: formData.genero,
        habitacion: formData.habitacion.trim(),
        cama: formData.cama || `${formData.habitacion.trim()}-A`,
        eps: formData.eps,
        planComplementario: formData.planComplementario,
        tipoSangre: formData.tipoSangre,
        nivelMovilidad: formData.nivelMovilidad,
        tipoDieta: formData.tipoDieta,
        alertasClinicas: formData.alertasClinicas,
        observaciones: formData.observaciones.trim() || undefined,
        fechaIngreso: formData.fechaIngreso,
        estado: formData.estado,
        fotoUrl: fotoPreview,
        medicamentos: medicamentos.length > 0 ? medicamentos : undefined,
        acudientes: [],
        archivosAdjuntos: archivosProcesados.length > 0 ? archivosProcesados : undefined,
        dotacionInicial: itemsDotacion
          .filter((it) => it.incluido && it.nombreElemento.trim())
          .map((it) => ({
            idElementoCatalogo: it.idElementoCatalogo,
            nombreElemento: it.nombreElemento,
            categoria: it.categoria,
            cantidad: it.cantidad,
            frecuenciaCambioMeses: it.frecuenciaCambioMeses,
            condicionEntrega: it.condicionEntrega,
            notas: it.notas
          })),
        familiarContacto: (formData.incluirAcudiente && formData.acudienteNombres.trim() && formData.acudienteEmail.trim()) ? {
          nombres: formData.acudienteNombres.trim(),
          apellidos: formData.acudienteApellidos.trim(),
          identificacion: limpiarIdentificacion(formData.acudienteIdentificacion).trim(),
          parentesco: formData.acudienteParentesco,
          telefono: formData.acudienteTelefono.trim(),
          email: formData.acudienteEmail.trim()
        } : undefined
      });

      setIsRegisterResidentOpen(false);
      setFotoPreview(undefined);
      setMedicamentos([]);
      setArchivos([]);
      setArchivoSeleccionado(null);
      setNuevoArchivoDescripcion('');
      setNuevoArchivoClase('Historia Clínica / Epicrisis');
      setStep(1);
      setNuevoMed({
        medicamento: '',
        cantidad: '',
        frecuencia: '',
        fechaFin: '',
        indicaciones: ''
      });
      // Reset form
      setFormData({
        tipoIdentificacion: 'CC',
        identificacion: '',
        nombres: '',
        primerApellido: '',
        segundoApellido: '',
        fechaNacimiento: '',
        genero: 'F',
        eps: 'Sanitas EPS',
        planComplementario: '',
        tipoSangre: 'O+',
        habitacion: '',
        cama: '',
        fechaIngreso: new Date().toISOString().split('T')[0],
        estado: 'Activo' as const,
        nivelMovilidad: 'Independiente',
        tipoDieta: 'Normal / General',
        alertasClinicas: '',
        observaciones: '',
        incluirAcudiente: true,
        acudienteNombres: '',
        acudienteApellidos: '',
        acudienteIdentificacion: '',
        acudienteParentesco: 'Hijo/a',
        acudienteTelefono: '',
        acudienteEmail: ''
      });
      setStep(1);
    } catch (err: any) {
      console.warn('[RegisterResidentModal] El registro no pudo completarse en Oracle:', err);
      showAlert(
        `No fue posible completar el registro del residente:\n\n${err.message || 'Error al procesar la solicitud'}`,
        'Error en Registro',
        'alert'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <div className="fixed inset-0 z-40 bg-[var(--color-page-bg)] overflow-y-auto flex flex-col animate-in fade-in duration-150">
      {/* Encabezado Sección 7 (pantalla completa) */}
      <header className="sticky top-0 z-20 bg-white/95 border-b border-[var(--color-border)] px-4 sm:px-6 py-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Volver"
          className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-primary)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="font-serif text-base font-bold text-[var(--color-text-main)]">
          Registrar Residente
        </h1>
      </header>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 space-y-5">
        {/* Separador de Secciones */}
        <div className="flex items-center border-b border-[var(--color-border)] overflow-x-auto scrollbar-none gap-1">
          <button
            type="button"
            onClick={() => handleGoToStep(1)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 1
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>1. Datos Personales</span>
          </button>
          <button
            type="button"
            onClick={() => handleGoToStep(2)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 2
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>2. Cuidado y Dieta</span>
          </button>
          <button
            type="button"
            onClick={() => handleGoToStep(3)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 3
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>3. Medicamentos</span>
            {medicamentos.length > 0 && (
              <span className="text-[11px] bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] px-2 py-0.5 rounded-lg font-bold">
                {medicamentos.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleGoToStep(4)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 4
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>4. Acudiente</span>
          </button>
          <button
            type="button"
            onClick={() => handleGoToStep(5)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 5
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>5. Dotación</span>
            <span className="text-[11px] bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] px-2 py-0.5 rounded-lg font-bold">
              {itemsDotacion.filter((i) => i.incluido).length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleGoToStep(6)}
            className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              step === 6
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>6. Documentos</span>
            {archivos.length > 0 && (
              <span className="text-[11px] bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] px-2 py-0.5 rounded-lg font-bold">
                {archivos.length}
              </span>
            )}
          </button>
        </div>

        {/* Banner de alerta de validación contextual */}
        {errorMensaje && (
          <div className="mx-6 mt-3 p-3 bg-[var(--color-alert-bg)] border border-[var(--color-alert-text)]/30 rounded-2xl flex items-center justify-between text-[var(--color-alert-strong)] text-xs font-semibold animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[var(--color-alert-text)] shrink-0" />
              <span>{errorMensaje}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMensaje(null)}
              className="text-[var(--color-alert-text)] hover:text-[var(--color-alert-strong)] p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Form Body */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          onChange={() => setHasEdited(true)}
          onKeyDown={(e) => {
            // Prevenir que presionar Enter en inputs o selects envíe accidentalmente el formulario o salte de paso
            if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
              e.preventDefault();
            }
          }}
          className="bg-[var(--color-card-bg)] rounded-2xl p-6 space-y-5"
        >
          {/* STEP 1: DATOS PERSONALES */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Foto Opcional del Residente */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center gap-4">
                <div className="relative">
                  {fotoPreview ? (
                    <img
                      src={fotoPreview}
                      alt="Vista previa residente"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--color-primary)] shadow-xs"
                    />
                  ) : (
                    (() => {
                      const apellidosPreview = [formData.primerApellido.trim(), formData.segundoApellido.trim()].filter(Boolean).join(' ');
                      const ini = obtenerIniciales(formData.nombres, apellidosPreview);
                      if (formData.nombres.trim() || apellidosPreview) {
                        return (
                          <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary-dark)] text-white border border-transparent font-serif font-bold text-xl flex items-center justify-center shrink-0 shadow-inner">
                            {ini}
                          </div>
                        );
                      }
                      return (
                        <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-subtle)] flex items-center justify-center text-[var(--color-text-sec)] border border-[var(--color-border)]">
                          <Camera className="w-7 h-7 text-[var(--color-text-sec)]" />
                        </div>
                      );
                    })()
                  )}
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-2">
                    Foto del Residente <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 bg-white hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                      <Camera className="w-3.5 h-3.5 text-[var(--color-primary)]" />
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Nombres *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Blanca Leonor"
                    value={formData.nombres}
                    onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Primer Apellido *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Gómez"
                    value={formData.primerApellido}
                    onChange={(e) => setFormData({ ...formData, primerApellido: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Segundo Apellido
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. de Restrepo"
                    value={formData.segundoApellido}
                    onChange={(e) => setFormData({ ...formData, segundoApellido: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Tipo Doc.
                  </label>
                  <select
                    value={formData.tipoIdentificacion}
                    onChange={(e) => setFormData({ ...formData, tipoIdentificacion: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="CC">Cédula de Ciudadanía (CC)</option>
                    <option value="CE">Cédula de Extranjería (CE)</option>
                    <option value="PA">Pasaporte</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Número de Documento *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 24312890"
                    value={formData.identificacion}
                    onChange={(e) => setFormData({ ...formData, identificacion: limpiarIdentificacion(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Fecha Nacimiento
                  </label>
                  <input
                    type="date"
                    value={formData.fechaNacimiento}
                    onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Género
                  </label>
                  <select
                    value={formData.genero}
                    onChange={(e) => setFormData({ ...formData, genero: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="F">Femenino</option>
                    <option value="M">Masculino</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Grupo Sanguíneo
                  </label>
                  <select
                    value={formData.tipoSangre}
                    onChange={(e) => setFormData({ ...formData, tipoSangre: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Entidad de Salud (EPS)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Sanitas EPS"
                    value={formData.eps}
                    onChange={(e) => setFormData({ ...formData, eps: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Prepagada / Plan Complementario
                  </label>
                  <input
                    type="text"
                    placeholder="Opcional: Colmédica, Colsanitas..."
                    value={formData.planComplementario}
                    onChange={(e) => setFormData({ ...formData, planComplementario: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CUIDADO Y DIETA */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Habitación Asignada *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 104, 201..."
                    value={formData.habitacion}
                    onChange={(e) => setFormData({ ...formData, habitacion: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Cama / Unidad
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. 104-A"
                    value={formData.cama}
                    onChange={(e) => setFormData({ ...formData, cama: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                    <span>Fecha de Ingreso *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fechaIngreso}
                    onChange={(e) => setFormData({ ...formData, fechaIngreso: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Estado del Residente *
                  </label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="Activo">Activo (En sede)</option>
                    <option value="En Observación">En Observación</option>
                    <option value="Hospitalizado">Hospitalizado (Externo)</option>
                    <option value="Egresado">Egresado / Alta</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Nivel de Movilidad
                  </label>
                  <select
                    value={formData.nivelMovilidad}
                    onChange={(e) => setFormData({ ...formData, nivelMovilidad: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="Independiente">Independiente</option>
                    <option value="Asistencia Leve">Asistencia Leve</option>
                    <option value="Asistencia Moderada">Asistencia Moderada</option>
                    <option value="Dependiente Total">Dependiente Total (Silla/Cama)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Tipo de Dieta Prescrita
                  </label>
                  <select
                    value={formData.tipoDieta}
                    onChange={(e) => setFormData({ ...formData, tipoDieta: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="Normal / General">Normal / General</option>
                    <option value="Hiposódica">Hiposódica (Baja en sal)</option>
                    <option value="Diabética">Diabética / Control Glucemia</option>
                    <option value="Blanda">Blanda / Fácil Masticación</option>
                    <option value="Licuada / Papilla">Licuada / Papilla</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-alert-text)]" />
                  <span>Alergias o Alertas Clínicas Relevantes</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Ej. Alergias, caídas, hipertensión"
                  value={formData.alertasClinicas}
                  onChange={(e) => setFormData({ ...formData, alertasClinicas: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                    <span>Observaciones de Admisión (Bitácora de Ingreso)</span>
                  </span>
                  <span className="text-[11px] font-normal text-[var(--color-text-sec)]">Primer registro en bitácora</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Observaciones de llegada y recomendaciones"
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)] focus:bg-white"
                />
                <p className="text-[11px] text-[var(--color-text-sec)] mt-1">
                  Este texto se registrará en la bitácora del residente con la distinción institucional <strong className="text-[var(--color-primary-dark)]">[REGISTRO DEL RESIDENTE]</strong>.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: MEDICAMENTOS Y FARMACOTERAPIA (OPCIONAL) */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-[#F2F8F5] rounded-2xl border border-[#BDE0D0] flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center shrink-0 mt-0.5">
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[var(--color-text-main)]">
                    Plan Farmacoterapéutico Inicial <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </h4>
                  <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
                    Puede registrar los medicamentos, dosis, frecuencia y fecha límite prescritos si dispone de ellos en la admisión.
                  </p>
                </div>
              </div>

              {/* Formulario para agregar medicamento */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-sans font-bold uppercase text-[var(--color-text-sec)]">
                    Agregar Medicamento
                  </h5>
                  <span className="text-[11px] text-[var(--color-text-sec)]">
                    Todos los campos con (*) son requeridos para agregar
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Medicamento *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Losartán 50 mg"
                      value={nuevoMed.medicamento}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, medicamento: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-accent)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Cantidad / Dosis *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. 1 tableta, 10 ml"
                      value={nuevoMed.cantidad}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, cantidad: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Frecuencia *
                    </label>
                    <input
                      type="text"
                      list="frecuencias-sugeridas-reg"
                      placeholder="Ej. Cada 8 horas"
                      value={nuevoMed.frecuencia}
                      onChange={(e) => setNuevoMed({ ...nuevoMed, frecuencia: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-accent)]"
                    />
                    <datalist id="frecuencias-sugeridas-reg">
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
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-accent)]"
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
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-accent)]"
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

              {/* Lista de Medicamentos Agregados */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-sans font-bold uppercase text-[var(--color-text-sec)]">
                    Medicamentos Agregados ({medicamentos.length})
                  </span>
                  {medicamentos.length === 0 && (
                    <span className="text-[11px] text-[var(--color-text-sec)] italic">
                      Ninguno agregado aún. Puedes continuar sin ingresar medicamentos.
                    </span>
                  )}
                </div>

                {medicamentos.map((m, idx) => (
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
                          <span className="text-[10px] bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] px-1.5 py-0.5 rounded font-medium border border-[var(--color-accent)]/30">
                            Dosis: {m.cantidad}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[var(--color-primary)]" />
                            {m.frecuencia}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[var(--color-accent)]" />
                            Hasta: {m.fechaFin ? m.fechaFin : 'Continuo'}
                          </span>
                        </div>
                        {m.indicaciones && (
                          <div className="text-[10px] text-[var(--color-text-sec)] italic mt-0.5">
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
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: VINCULACIÓN DE ACUDIENTE */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-[var(--color-pending-bg)] border border-[var(--color-accent)] rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <HeartHandshake className="w-5 h-5 text-[var(--color-accent)]" />
                  <span className="text-xs font-bold text-[var(--color-text-main)]">
                    Registrar familiar responsable en este momento
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.incluirAcudiente}
                  onChange={(e) => setFormData({ ...formData, incluirAcudiente: e.target.checked })}
                  className="w-4 h-4 text-[var(--color-primary)] rounded accent-[var(--color-primary)] cursor-pointer"
                />
              </div>

              {formData.incluirAcudiente && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Nombres Familiar *
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Claudia Patricia"
                        value={formData.acudienteNombres}
                        onChange={(e) => setFormData({ ...formData, acudienteNombres: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Apellidos Familiar
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. Restrepo Gómez"
                        value={formData.acudienteApellidos}
                        onChange={(e) => setFormData({ ...formData, acudienteApellidos: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Documento Acudiente
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. 52489120"
                        value={formData.acudienteIdentificacion}
                        onChange={(e) => setFormData({ ...formData, acudienteIdentificacion: limpiarIdentificacion(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Parentesco
                      </label>
                      <select
                        value={formData.acudienteParentesco}
                        onChange={(e) => setFormData({ ...formData, acudienteParentesco: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      >
                        <option value="Hijo/a">Hijo / Hija</option>
                        <option value="Cónyuge">Cónyuge / Esposo(a)</option>
                        <option value="Hermano/a">Hermano / Hermana</option>
                        <option value="Nieto/a">Nieto / Nieta</option>
                        <option value="Sobrino/a">Sobrino / Sobrina</option>
                        <option value="Apoderado Legal">Apoderado Legal</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="text"
                        placeholder="Ej. 310 845 9921"
                        value={formData.acudienteTelefono}
                        onChange={(e) => setFormData({ ...formData, acudienteTelefono: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center justify-between">
                        <span>Correo Electrónico *</span>
                        <span className="text-[10px] text-[var(--color-accent)] font-semibold">Obligatorio</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="claudia@gmail.com"
                        value={formData.acudienteEmail}
                        onChange={(e) => setFormData({ ...formData, acudienteEmail: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                          formData.incluirAcudiente && formData.acudienteNombres && !formData.acudienteEmail.trim()
                            ? 'border-[var(--color-pending-border)] bg-[var(--color-pending-bg)]/30 focus:border-[var(--color-accent)]'
                            : 'border-[var(--color-border)] bg-[var(--color-page-bg)] focus:border-[var(--color-accent)]'
                        }`}
                      />
                      <span className="text-[10px] text-[var(--color-text-sec)] mt-1 block">
                        Requerido para la cuenta y notificaciones del acudiente.
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: DOTACIÓN Y ELEMENTOS DE INGRESO */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-[var(--color-pending-bg)] rounded-2xl border border-[var(--color-accent)]/40 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-[var(--color-accent)]/30 text-[var(--color-pending-text)] flex items-center justify-center shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Control de Dotación y Elementos Entregados al Residente
                  </h4>
                  <p className="text-xs text-[var(--color-text-sec)] mt-0.5 leading-relaxed">
                    Personalice la lista de elementos entregados al residente. Puede <strong>excluir</strong> artículos
                    desmarcando la casilla, <strong>aumentar cantidades</strong> o <strong>agregar nuevos artículos</strong> personalizados.
                    Los artículos con periodicidad tendrán alertas visuales de recambio automático en la ficha.
                  </p>
                </div>
              </div>

              {/* Agregar artículo adicional o ad-hoc */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <span className="text-xs font-bold text-[var(--color-text-sec)] font-sans block">
                  + Agregar Artículo Extra o Personalizado
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Nombre Artículo</label>
                    <input
                      type="text"
                      placeholder="Ej. Almohada, cojín antireflujo"
                      value={nuevoItemDotacion.nombreElemento}
                      onChange={(e) => setNuevoItemDotacion({ ...nuevoItemDotacion, nombreElemento: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Categoría</label>
                    <select
                      value={nuevoItemDotacion.categoria}
                      onChange={(e) => setNuevoItemDotacion({ ...nuevoItemDotacion, categoria: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                    >
                      <option value="Lencería y Ropa de Cama">Lencería</option>
                      <option value="Aseo y Cuidado Personal">Aseo Personal</option>
                      <option value="Menaje">Menaje</option>
                      <option value="Ayudas Técnicas">Ayudas Técnicas</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Cantidad</label>
                    <input
                      type="number"
                      min="1"
                      value={nuevoItemDotacion.cantidad}
                      onChange={(e) => setNuevoItemDotacion({ ...nuevoItemDotacion, cantidad: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Periodicidad</label>
                    <select
                      value={nuevoItemDotacion.frecuenciaCambioMeses ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : parseInt(e.target.value);
                        setNuevoItemDotacion({ ...nuevoItemDotacion, frecuenciaCambioMeses: val });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                    >
                      <option value="">Única vez</option>
                      <option value="6">6 meses</option>
                      <option value="12">12 meses</option>
                      <option value="24">24 meses</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!nuevoItemDotacion.nombreElemento.trim()) {
                          showAlert('Por favor ingrese el nombre del artículo antes de agregarlo.', 'Artículo Requerido', 'warning');
                          return;
                        }
                        setItemsDotacion((prev) => [
                          ...prev,
                          {
                            nombreElemento: nuevoItemDotacion.nombreElemento.trim(),
                            categoria: nuevoItemDotacion.categoria,
                            cantidad: nuevoItemDotacion.cantidad,
                            frecuenciaCambioMeses: nuevoItemDotacion.frecuenciaCambioMeses,
                            condicionEntrega: 'Nuevo',
                            notas: 'Artículo adicional agregado durante admisión',
                            incluido: true
                          }
                        ]);
                        setNuevoItemDotacion({
                          nombreElemento: '',
                          categoria: 'Lencería y Ropa de Cama',
                          cantidad: 1,
                          frecuenciaCambioMeses: 12
                        });
                      }}
                      className="w-full py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold rounded-xl flex items-center justify-center cursor-pointer"
                      title="Agregar a la lista"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Lista editable de dotación sugerida */}
              <div className="border border-[var(--color-border)] rounded-2xl overflow-hidden bg-white">
                <div className="p-3 bg-[var(--color-page-bg)] border-b border-[var(--color-border)] flex items-center justify-between text-xs font-bold text-[var(--color-text-main)]">
                  <span>Artículos Propuestos para Entrega Física</span>
                  <span className="font-sans text-[var(--color-text-sec)]">
                    {itemsDotacion.filter((i) => i.incluido).length} de {itemsDotacion.length} incluidos
                  </span>
                </div>

                <div className="divide-y divide-[var(--color-border)]/60 max-h-[300px] overflow-y-auto">
                  {itemsDotacion.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 flex items-center justify-between gap-3 transition-colors ${
                        item.incluido ? 'bg-white' : 'bg-[var(--color-surface-muted)]/70 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={item.incluido}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setItemsDotacion((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, incluido: checked } : it))
                            );
                          }}
                          className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary-dark)] focus:ring-[var(--color-primary-dark)] cursor-pointer"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[var(--color-text-main)]">
                              {item.nombreElemento}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-accent)]/30 text-[#694819]">
                              {item.categoria}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-[var(--color-text-sec)] mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[var(--color-accent)]" />
                              {item.frecuenciaCambioMeses
                                ? `Recambio cada ${item.frecuenciaCambioMeses} meses (calculado automáticamente)`
                                : 'Entrega única (sin ciclo de recambio)'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <label className="text-xs text-[var(--color-text-sec)] font-bold">Cant:</label>
                        <input
                          type="number"
                          min="1"
                          disabled={!item.incluido}
                          value={item.cantidad}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 1;
                            setItemsDotacion((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, cantidad: val } : it))
                            );
                          }}
                          className="w-16 px-2 py-1 rounded-lg border border-[var(--color-border)] text-xs font-bold text-center focus:outline-none focus:border-[var(--color-primary-dark)]"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setItemsDotacion((prev) => prev.filter((_, i) => i !== idx));
                          }}
                          className="p-1.5 hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] rounded-lg transition-colors cursor-pointer"
                          title="Eliminar de la lista"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: ARCHIVOS Y DOCUMENTOS (OPCIONAL) */}
          {step === 6 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-[#F2F7F4] border border-[var(--color-primary)]/20 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[var(--color-primary-dark)] text-white shrink-0 mt-0.5">
                  <Paperclip className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[var(--color-text-main)]">
                    Subida de Documentos y Soportes (Opcional)
                  </h4>
                  <p className="text-xs text-[var(--color-text-sec)] mt-0.5 leading-relaxed">
                    Puede adjuntar historia clínica, exámenes de laboratorio, copias de cédula, consentimientos informados u otros soportes.
                    <strong className="text-[var(--color-primary)] font-bold"> Ningún archivo es obligatorio</strong> para completar la admisión del residente.
                  </p>
                </div>
              </div>

              {/* Formulario de selección y clasificación */}
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <h5 className="text-xs font-bold text-[var(--color-text-sec)] flex items-center gap-1.5 font-sans">
                  <FilePlus className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>Adjuntar Nuevo Archivo</span>
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Selector de Archivo Físico */}
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Seleccionar Archivo (PDF, JPG, PNG, DOCX)
                    </label>
                    <input
                      id="input-archivo-residente"
                      type="file"
                      accept=".pdf,image/*,.doc,.docx"
                      onChange={handleFileSelected}
                      className="w-full text-xs text-[var(--color-text-sec)] file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border file:border-[var(--color-border)] file:text-xs file:font-bold file:bg-white file:text-[var(--color-primary-dark)] hover:file:bg-[var(--color-surface-subtle)] file:cursor-pointer cursor-pointer border border-[var(--color-border)] rounded-xl p-1 bg-white"
                    />
                    {archivoSeleccionado && (
                      <span className="text-[11px] text-[var(--color-primary)] font-semibold mt-1 block">
                        Seleccionado: {archivoSeleccionado.name} ({(archivoSeleccionado.size / 1024).toFixed(1)} KB)
                      </span>
                    )}
                  </div>

                  {/* Preguntar obligatoriamente la Clase de Archivo al adjuntar */}
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Clase de Archivo *
                    </label>
                    <select
                      value={nuevoArchivoClase}
                      onChange={(e) => setNuevoArchivoClase(e.target.value as ClaseArchivoResidente)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-accent)]"
                    >
                      {CLASES_ARCHIVOS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Descripción o Título Opcional */}
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Título o Descripción del Documento <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Epicrisis, exámenes, cédula"
                    value={nuevoArchivoDescripcion}
                    onChange={(e) => setNuevoArchivoDescripcion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAgregarArchivo}
                    disabled={!archivoSeleccionado}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Documento a la Admisión</span>
                  </button>
                </div>
              </div>

              {/* Lista de archivos adjuntados */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--color-text-main)]">
                  <span>Archivos Listos para Guardar ({archivos.length})</span>
                  {archivos.length === 0 && (
                    <span className="text-[11px] text-[var(--color-text-sec)] font-normal">Opcional - Ninguno agregado</span>
                  )}
                </div>

                {archivos.length === 0 ? (
                  <div className="p-6 bg-[var(--color-page-bg)] rounded-2xl border border-dashed border-[var(--color-border)] text-center space-y-1">
                    <FileText className="w-8 h-8 text-[var(--color-text-sec)] mx-auto mb-1 opacity-60" />
                    <p className="text-xs font-bold text-[var(--color-text-sec)]">No se han adjuntado archivos</p>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      Este paso no es obligatorio. Si no dispone de los archivos en este momento, puede hacer clic en "Completar Admisión del Residente".
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {archivos.map((a) => (
                      <div
                        key={a.id}
                        className="p-3 bg-white rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-3 shadow-2xs hover:border-[var(--color-primary)]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-[var(--color-primary)]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-[var(--color-text-main)] truncate">
                                {a.nombreArchivo}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">
                                {a.claseArchivo}
                              </span>
                              <span className="text-[10px] text-[var(--color-text-sec)]">
                                ({(a.tamanoBytes / 1024).toFixed(1)} KB)
                              </span>
                            </div>
                            {a.descripcion && (
                              <p className="text-[11px] text-[var(--color-text-sec)] truncate mt-0.5">
                                {a.descripcion}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEliminarArchivo(a.id)}
                          className="p-1.5 hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Quitar archivo de la lista"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as any)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
              >
                ← Anterior
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
              >
                Cancelar
              </button>

              {step < 6 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-sm shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>{getBotonSiguienteTexto()}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Guardando...' : 'Completar Admisión del Residente'}</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
