import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  User,
  HeartHandshake,
  Activity,
  ShieldAlert,
  FileCheck2,
  Save,
  Printer,
  Calendar,
  Building2,
  Clock,
  Heart,
  Scale,
  Thermometer,
  Wind,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Users,
  Eye,
  Eraser,
  Sparkles,
  HelpCircle,
  Stethoscope,
  Info,
  BadgeCheck
} from 'lucide-react';
import { ResidentAvatar } from '../common/ResidentAvatar';
import {
  ValoracionIngreso,
  SignosVitalesIngreso,
  DatosGenograma,
  NodoGenograma,
  Residente
} from '../../types';

type FichaTab = 'historia' | 'multidimensional' | 'riesgos' | 'formalizacion';

interface FichaTecnicaIngresoModalProps {
  embeddedResidente?: Residente;
}

export const FichaTecnicaIngresoModal: React.FC<FichaTecnicaIngresoModalProps> = ({ embeddedResidente }) => {
  const {
    isFichaIngresoOpen,
    cerrarFichaIngreso,
    selectedResidenteParaFicha,
    activeSede,
    currentUser,
    estadosCiviles,
    guardarFichaIngreso,
    cargarFichaIngreso,
    familiares,
    trabajadores
  } = useAdmin();

  const colaboradorActual = useMemo(() => {
    return trabajadores.find(
      (t) =>
        (t.idUsuario && currentUser?.id && t.idUsuario === currentUser.id) ||
        (t.email && currentUser?.email && t.email.toLowerCase() === currentUser.email.toLowerCase()) ||
        (t.nombreCompleto && currentUser?.nombreCompleto && t.nombreCompleto.toLowerCase() === currentUser.nombreCompleto.toLowerCase())
    );
  }, [trabajadores, currentUser]);

  const cargoAsignadoEvaluador = colaboradorActual?.cargo || currentUser?.nombreRol || '';

  const activeResident = embeddedResidente || selectedResidenteParaFicha;
  const isModalOrEmbeddedOpen = Boolean(embeddedResidente) || isFichaIngresoOpen;

  const [activeTab, setActiveTab] = useState<FichaTab>('historia');
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Estado principal de la ficha técnica
  const [idFicha, setIdFicha] = useState<number | undefined>(undefined);
  const [codigoFicha, setCodigoFicha] = useState('');
  const [fechaValoracion, setFechaValoracion] = useState(
    new Date().toISOString().slice(0, 10)
  );

  // Evaluador
  const [nombreEvaluador, setNombreEvaluador] = useState(
    currentUser?.nombreCompleto || 'Equipo Interdisciplinario Samanya'
  );
  const [cargoEvaluador, setCargoEvaluador] = useState(cargoAsignadoEvaluador);

  // Pestaña 1: Datos Personales & Historia de Vida
  const [lugarNacimiento, setLugarNacimiento] = useState('');
  const [lugarCrecimiento, setLugarCrecimiento] = useState('');
  const [idEstadoCivil, setIdEstadoCivil] = useState<number>(1);
  const [ocupacionHistorica, setOcupacionHistorica] = useState('');
  const [nivelEducativo, setNivelEducativo] = useState('Secundaria');
  const [religionCreencia, setReligionCreencia] = useState('Católica');
  const [acontecimientosImportantes, setAcontecimientosImportantes] = useState('');
  const [perdidasDuelosSignificativos, setPerdidasDuelosSignificativos] = useState('');
  const [costumbresTradiciones, setCostumbresTradiciones] = useState('');
  const [gustosPasatiemposMusica, setGustosPasatiemposMusica] = useState('');
  const [aspectosTranquilidad, setAspectosTranquilidad] = useState('');
  const [aspectosTemorIncomodidad, setAspectosTemorIncomodidad] = useState('');
  const [rasgosPersonalidad, setRasgosPersonalidad] = useState('');
  const [rutinasHabitosDiarios, setRutinasHabitosDiarios] = useState('');
  const [motivoIngreso, setMotivoIngreso] = useState('');
  const [expectativasIngreso, setExpectativasIngreso] = useState('');
  const [disposicionAdaptacion, setDisposicionAdaptacion] = useState<
    'Muy Favorable' | 'Favorable' | 'Reservada' | 'Reticente / Oposición'
  >('Favorable');

  // Pestaña 2: Genograma y Red Familiar
  const [nodosGenograma, setNodosGenograma] = useState<NodoGenograma[]>([]);
  const [observacionesDinamica, setObservacionesDinamica] = useState('');
  const [situacionesRelevantes, setSituacionesRelevantes] = useState('');
  const [redApoyoNoFamiliar, setRedApoyoNoFamiliar] = useState('');

  // Modal para agregar miembro al genograma
  const [mostrarModalNodo, setMostrarModalNodo] = useState(false);
  const [nuevoNodo, setNuevoNodo] = useState<NodoGenograma>({
    id: '',
    nombre: '',
    parentesco: 'Hijo / Hija',
    genero: 'M',
    edad: 45,
    fallecido: false,
    esCercaniaAfectiva: false,
    asumeCuidado: false,
    relacionConResidente: 'Muy Buena',
    notas: ''
  });

  // Pestaña 3: Valoración Multidimensional & Signos Vitales
  const [estadoGeneralIngreso, setEstadoGeneralIngreso] = useState('');
  const [signosVitales, setSignosVitales] = useState<SignosVitalesIngreso>({
    tensionArterialSistolica: 120,
    tensionArterialDiastolica: 80,
    frecuenciaCardiaca: 72,
    frecuenciaRespiratoria: 18,
    temperatura: 36.5,
    saturacionOxigeno: 95,
    pesoKg: 65,
    tallaCm: 162,
    glucometria: 98,
    observacionesSignos: ''
  });

  const [cognitivoOrientacion, setCognitivoOrientacion] = useState('');
  const [emocionalConductual, setEmocionalConductual] = useState('');
  const [movilidadFuncional, setMovilidadFuncional] = useState('');
  const [nutricionAlimentacion, setNutricionAlimentacion] = useState('');
  const [eliminacionContinencia, setEliminacionContinencia] = useState('');
  const [higieneAutocuidado, setHigieneAutocuidado] = useState('');
  const [patronSueno, setPatronSueno] = useState('');
  const [terapiasApoyosExternos, setTerapiasApoyosExternos] = useState('');
  const [ayudasTecnicas, setAyudasTecnicas] = useState('');

  // Pestaña 4: Matriz de Riesgos
  const [riesgoCaidas, setRiesgoCaidas] = useState<'BAJO' | 'MEDIO' | 'ALTO'>('BAJO');
  const [riesgoUlcerasPresion, setRiesgoUlcerasPresion] = useState<'BAJO' | 'MEDIO' | 'ALTO'>('BAJO');
  const [riesgoFuga, setRiesgoFuga] = useState<'BAJO' | 'MEDIO' | 'ALTO'>('BAJO');
  const [riesgoBroncoaspiracion, setRiesgoBroncoaspiracion] = useState<'BAJO' | 'MEDIO' | 'ALTO'>('BAJO');
  const [gradoDependenciaGlobal, setGradoDependenciaGlobal] = useState<
    'INDEPENDIENTE' | 'DEPENDENCIA_LEVE' | 'DEPENDENCIA_MODERADA' | 'DEPENDENCIA_SEVERA' | 'DEPENDENCIA_TOTAL'
  >('INDEPENDIENTE');
  const [condicionesFisicasPiel, setCondicionesFisicasPiel] = useState('');

  // Pestaña 5: Concepto, Formalización y Firmas
  const [conceptoGeneralIngreso, setConceptoGeneralIngreso] = useState('');
  const [recomendacionesPlanCuidados, setRecomendacionesPlanCuidados] = useState('');
  const [nombreEntregaResponsable, setNombreEntregaResponsable] = useState('');
  const [identificacionEntrega, setIdentificacionEntrega] = useState('');
  const [parentescoEntrega, setParentescoEntrega] = useState('Hijo(a)');
  const [telefonoEntrega, setTelefonoEntrega] = useState('');
  const [aceptacionTerminos, setAceptacionTerminos] = useState<'S' | 'N'>('S');

  // Canvas de firma digital
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [firmaGuardada, setFirmaGuardada] = useState<string>('');
  const [modoNuevaFirma, setModoNuevaFirma] = useState<boolean>(false);

  // Cálculo reactivo del IMC y su clasificación clínica
  const calculoImc = useMemo(() => {
    const peso = Number(signosVitales.pesoKg) || 0;
    const tallaM = (Number(signosVitales.tallaCm) || 0) / 100;
    if (peso > 0 && tallaM > 0.5) {
      const imcVal = Number((peso / (tallaM * tallaM)).toFixed(1));
      let categoria = 'Normal';
      let color = 'text-[var(--color-success-text)] bg-[var(--color-success-bg)] border-[var(--color-success-text)]/30';
      if (imcVal < 18.5) {
        categoria = 'Bajo Peso / Desnutrición';
        color = 'text-[var(--color-pending-text)] bg-[var(--color-pending-bg)] border-[var(--color-pending-border)]';
      } else if (imcVal >= 25 && imcVal < 30) {
        categoria = 'Sobrepeso';
        color = 'text-[var(--color-pending-text)] bg-[var(--color-pending-bg)] border-[var(--color-pending-border)]';
      } else if (imcVal >= 30) {
        categoria = 'Obesidad';
        color = 'text-[var(--color-alert-text)] bg-[var(--color-alert-bg)] border-[var(--color-alert-text)]/30';
      }
      return { valor: imcVal, categoria, color };
    }
    return { valor: 0, categoria: 'Pendiente', color: 'text-[var(--color-text-sec)] bg-[var(--color-surface-muted)] border-[var(--color-border)]' };
  }, [signosVitales.pesoKg, signosVitales.tallaCm]);

  // Carga inicial de datos de la valoración de ingreso
  useEffect(() => {
    if (!isModalOrEmbeddedOpen || !activeResident) return;

    const res = activeResident;
    // Precargar datos existentes del residente
    setLugarNacimiento(res.lugarNacimiento || '');
    if (res.idEstadoCivil) setIdEstadoCivil(res.idEstadoCivil);
    setOcupacionHistorica(res.ocupacionHistorica || '');
    setNivelEducativo(res.nivelEducativo || 'Secundaria');
    setReligionCreencia(res.religionCreencia || 'Católica');

    // Precargar datos del acudiente principal si existe
    const mainAcu = res.acudientes?.find((a) => a.esPrincipal) || res.acudientes?.[0];
    if (mainAcu) {
      setNombreEntregaResponsable(mainAcu.nombreCompleto);
      setParentescoEntrega(mainAcu.parentesco);
      setTelefonoEntrega(mainAcu.telefono);
    }

    // Inicializar nodos genograma con el residente como nodo central
    const nodosBase: NodoGenograma[] = [
      {
        id: `res-${res.id}`,
        nombre: res.nombreCompleto,
        parentesco: 'Residente (Focal)',
        genero: res.genero === 'F' ? 'F' : 'M',
        edad: res.edad,
        fallecido: false,
        esCercaniaAfectiva: true,
        asumeCuidado: false,
        relacionConResidente: 'Muy Buena'
      }
    ];

    if (res.acudientes && res.acudientes.length > 0) {
      res.acudientes.forEach((acu, idx) => {
        nodosBase.push({
          id: `acu-${acu.id || idx}`,
          nombre: acu.nombreCompleto,
          parentesco: acu.parentesco || 'Familiar',
          genero: acu.parentesco.toLowerCase().includes('hija') || acu.parentesco.toLowerCase().includes('esposa') ? 'F' : 'M',
          fallecido: false,
          esCercaniaAfectiva: acu.esCercaniaAfectiva ?? acu.esPrincipal,
          asumeCuidado: acu.asumeAcompanamiento ?? acu.esPrincipal,
          relacionConResidente: 'Muy Buena',
          notas: `Tel: ${acu.telefono} - Frecuencia: ${acu.frecuenciaContacto || 'Semanal'}`
        });
      });
    }
    setNodosGenograma(nodosBase);

    // Precargar evaluador y cargo asignado por defecto
    setNombreEvaluador(currentUser?.nombreCompleto || 'Equipo Interdisciplinario Samanya');
    setCargoEvaluador(cargoAsignadoEvaluador);

    // Consultar valoración previa en Oracle
    setCargando(true);
    cargarFichaIngreso(res.id)
      .then((data) => {
        if (data && data.id) {
          setIdFicha(data.id);
          setCodigoFicha(data.codigo_ficha || data.codigoFicha || '');
          if (data.fecha_valoracion) setFechaValoracion(String(data.fecha_valoracion).slice(0, 10));
          if (data.nombre_evaluador) setNombreEvaluador(data.nombre_evaluador);
          if (data.cargo_evaluador && data.cargo_evaluador !== 'Director(a) de Cuidados') {
            setCargoEvaluador(data.cargo_evaluador);
          } else if (cargoAsignadoEvaluador) {
            setCargoEvaluador(cargoAsignadoEvaluador);
          }
          if (data.lugar_crecimiento) setLugarCrecimiento(data.lugar_crecimiento);
          if (data.acontecimientos_importantes) setAcontecimientosImportantes(data.acontecimientos_importantes);
          if (data.perdidas_duelos_significativos) setPerdidasDuelosSignificativos(data.perdidas_duelos_significativos);
          if (data.costumbres_tradiciones) setCostumbresTradiciones(data.costumbres_tradiciones);
          if (data.gustos_pasatiempos_musica) setGustosPasatiemposMusica(data.gustos_pasatiempos_musica);
          if (data.aspectos_tranquilidad) setAspectosTranquilidad(data.aspectos_tranquilidad);
          if (data.aspectos_temor_incomodidad) setAspectosTemorIncomodidad(data.aspectos_temor_incomodidad);
          if (data.rasgos_personalidad) setRasgosPersonalidad(data.rasgos_personalidad);
          if (data.rutinas_habitos_diarios) setRutinasHabitosDiarios(data.rutinas_habitos_diarios);
          if (data.motivo_ingreso) setMotivoIngreso(data.motivo_ingreso);
          if (data.expectativas_ingreso) setExpectativasIngreso(data.expectativas_ingreso);
          if (data.disposicion_adaptacion) setDisposicionAdaptacion(data.disposicion_adaptacion);
          if (data.estado_general_ingreso) setEstadoGeneralIngreso(data.estado_general_ingreso);

          // Signos vitales JSON
          if (data.signos_vitales_json) {
            try {
              const sv = typeof data.signos_vitales_json === 'string'
                ? JSON.parse(data.signos_vitales_json)
                : data.signos_vitales_json;
              setSignosVitales((prev) => ({ ...prev, ...sv }));
            } catch (e) {
              console.warn('Error al parsear signos vitales:', e);
            }
          }

          if (data.cognitivo_orientacion) setCognitivoOrientacion(data.cognitivo_orientacion);
          if (data.emocional_conductual) setEmocionalConductual(data.emocional_conductual);
          if (data.movilidad_funcional) setMovilidadFuncional(data.movilidad_funcional);
          if (data.nutricion_alimentacion) setNutricionAlimentacion(data.nutricion_alimentacion);
          if (data.eliminacion_continencia) setEliminacionContinencia(data.eliminacion_continencia);
          if (data.higiene_autocuidado) setHigieneAutocuidado(data.higiene_autocuidado);
          if (data.patron_sueno) setPatronSueno(data.patron_sueno);
          if (data.terapias_apoyos_externos) setTerapiasApoyosExternos(data.terapias_apoyos_externos);
          if (data.ayudas_tecnicas) setAyudasTecnicas(data.ayudas_tecnicas);

          // Riesgos
          if (data.riesgo_caidas) setRiesgoCaidas(data.riesgo_caidas);
          if (data.riesgo_ulceras_presion) setRiesgoUlcerasPresion(data.riesgo_ulceras_presion);
          if (data.riesgo_fuga) setRiesgoFuga(data.riesgo_fuga);
          if (data.riesgo_broncoaspiracion) setRiesgoBroncoaspiracion(data.riesgo_broncoaspiracion);
          if (data.grado_dependencia_global) setGradoDependenciaGlobal(data.grado_dependencia_global);
          if (data.condiciones_fisicas_piel) setCondicionesFisicasPiel(data.condiciones_fisicas_piel);

          // Genograma y red
          if (data.red_apoyo_no_familiar) setRedApoyoNoFamiliar(data.red_apoyo_no_familiar);
          if (data.datos_genograma_json) {
            try {
              const dg = typeof data.datos_genograma_json === 'string'
                ? JSON.parse(data.datos_genograma_json)
                : data.datos_genograma_json;
              if (Array.isArray(dg.nodos) && dg.nodos.length > 0) {
                setNodosGenograma(dg.nodos);
              }
              if (dg.observacionesDinamicaFamiliar) setObservacionesDinamica(dg.observacionesDinamicaFamiliar);
              if (dg.situacionesRelevantes) setSituacionesRelevantes(dg.situacionesRelevantes);
            } catch (e) {
              console.warn('Error al parsear datos de genograma:', e);
            }
          }

          // Concepto y formalización
          if (data.concepto_general_ingreso) setConceptoGeneralIngreso(data.concepto_general_ingreso);
          if (data.recomendaciones_plan_cuidados) setRecomendacionesPlanCuidados(data.recomendaciones_plan_cuidados);
          if (data.nombre_entrega_responsable) setNombreEntregaResponsable(data.nombre_entrega_responsable);
          if (data.identificacion_entrega) setIdentificacionEntrega(data.identificacion_entrega);
          if (data.parentesco_entrega) setParentescoEntrega(data.parentesco_entrega);
          if (data.telefono_entrega) setTelefonoEntrega(data.telefono_entrega);
          if (data.aceptacion_terminos) setAceptacionTerminos(data.aceptacion_terminos);

          // Carga y restauración de la firma digital guardada
          let firmaRecuperada = data.firma_entrega_base64 || data.firmaEntregaBase64 || '';
          if (!firmaRecuperada && data.datos_genograma_json) {
            try {
              const parsedDg = typeof data.datos_genograma_json === 'string'
                ? JSON.parse(data.datos_genograma_json)
                : data.datos_genograma_json;
              if (parsedDg?.firmaEntregaBase64) {
                firmaRecuperada = parsedDg.firmaEntregaBase64;
              }
            } catch (e) {
              console.warn('Error al extraer firma de genograma JSON:', e);
            }
          }

          if (firmaRecuperada && typeof firmaRecuperada === 'string' && firmaRecuperada.length > 30) {
            setFirmaGuardada(firmaRecuperada);
            setHasSignature(true);
            setModoNuevaFirma(false);
          } else {
            setFirmaGuardada('');
            setHasSignature(false);
            setModoNuevaFirma(false);
          }
        }
      })
      .finally(() => setCargando(false));
  }, [isModalOrEmbeddedOpen, activeResident]);

  // Manejo del canvas de firma
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#075158';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const limpiarFirma = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  // Agregar un familiar o nodo al genograma
  const handleAgregarNodoGenograma = () => {
    if (!nuevoNodo.nombre.trim()) return;
    const idGenerado = `nodo-${Date.now()}`;
    setNodosGenograma((prev) => [...prev, { ...nuevoNodo, id: idGenerado }]);
    setNuevoNodo({
      id: '',
      nombre: '',
      parentesco: 'Hijo / Hija',
      genero: 'M',
      edad: 45,
      fallecido: false,
      esCercaniaAfectiva: false,
      asumeCuidado: false,
      relacionConResidente: 'Muy Buena',
      notas: ''
    });
    setMostrarModalNodo(false);
  };

  const handleEliminarNodo = (id: string) => {
    setNodosGenograma((prev) => prev.filter((n) => n.id !== id));
  };

  // Guardar la valoración integral completa
  const handleGuardarFicha = async () => {
    if (!activeResident) return;
    setGuardando(true);

    let firmaBase64 = '';
    if (modoNuevaFirma && canvasRef.current && hasSignature) {
      try {
        firmaBase64 = canvasRef.current.toDataURL('image/png');
      } catch (e) {
        console.warn('No se pudo exportar firma en canvas:', e);
      }
    } else if (firmaGuardada) {
      firmaBase64 = firmaGuardada;
    } else if (canvasRef.current && hasSignature) {
      try {
        firmaBase64 = canvasRef.current.toDataURL('image/png');
      } catch (e) {
        console.warn('No se pudo exportar firma en canvas:', e);
      }
    }

    const payload: Record<string, any> = {
      id: idFicha,
      idResidente: activeResident.id,
      idCentro: activeResident.idCentro || activeSede.id,
      idUsuarioEvaluador: currentUser?.id || 1,
      nombreEvaluador: nombreEvaluador.trim(),
      cargoEvaluador: cargoEvaluador.trim(),

      // Datos Biográficos del Residente
      lugarNacimiento: lugarNacimiento.trim(),
      idEstadoCivil: idEstadoCivil,
      ocupacionHistorica: ocupacionHistorica.trim(),
      nivelEducativo: nivelEducativo.trim(),
      religionCreencia: religionCreencia.trim(),

      // Historia Personal y Vida
      lugarCrecimiento: lugarCrecimiento.trim(),
      acontecimientosImportantes: acontecimientosImportantes.trim(),
      perdidasDuelosSignificativos: perdidasDuelosSignificativos.trim(),
      costumbresTradiciones: costumbresTradiciones.trim(),
      gustosPasatiemposMusica: gustosPasatiemposMusica.trim(),
      aspectosTranquilidad: aspectosTranquilidad.trim(),
      aspectosTemorIncomodidad: aspectosTemorIncomodidad.trim(),
      rasgosPersonalidad: rasgosPersonalidad.trim(),
      rutinasHabitosDiarios: rutinasHabitosDiarios.trim(),

      // Ingreso y Adaptación
      motivoIngreso: motivoIngreso.trim(),
      expectativasIngreso: expectativasIngreso.trim(),
      disposicionAdaptacion: disposicionAdaptacion,

      // Valoración Multidimensional
      estadoGeneralIngreso: estadoGeneralIngreso.trim(),
      signosVitalesJson: JSON.stringify({
        ...signosVitales,
        imc: calculoImc.valor,
        clasificacionImc: calculoImc.categoria
      }),
      cognitivoOrientacion: cognitivoOrientacion.trim(),
      emocionalConductual: emocionalConductual.trim(),
      movilidadFuncional: movilidadFuncional.trim(),
      nutricionAlimentacion: nutricionAlimentacion.trim(),
      eliminacionContinencia: eliminacionContinencia.trim(),
      higieneAutocuidado: higieneAutocuidado.trim(),
      patronSueno: patronSueno.trim(),
      terapiasApoyosExternos: terapiasApoyosExternos.trim(),
      ayudasTecnicas: ayudasTecnicas.trim(),

      // Matriz de Riesgos
      riesgoCaidas: riesgoCaidas,
      riesgoUlcerasPresion: riesgoUlcerasPresion,
      riesgoFuga: riesgoFuga,
      riesgoBroncoaspiracion: riesgoBroncoaspiracion,
      gradoDependenciaGlobal: gradoDependenciaGlobal,
      condicionesFisicasPiel: condicionesFisicasPiel.trim(),

      // Red Familiar y Genograma
      redApoyoNoFamiliar: redApoyoNoFamiliar.trim(),
      datosGenogramaJson: JSON.stringify({
        nodos: nodosGenograma,
        observacionesDinamicaFamiliar: observacionesDinamica.trim(),
        situacionesRelevantes: situacionesRelevantes.trim(),
        firmaEntregaBase64: firmaBase64
      }),

      // Concepto y Cuidados
      conceptoGeneralIngreso: conceptoGeneralIngreso.trim(),
      recomendacionesPlanCuidados: recomendacionesPlanCuidados.trim(),

      // Formalización y Entrega
      nombreEntregaResponsable: nombreEntregaResponsable.trim(),
      identificacionEntrega: identificacionEntrega.trim(),
      parentescoEntrega: parentescoEntrega.trim(),
      telefonoEntrega: telefonoEntrega.trim(),
      aceptacionTerminos: aceptacionTerminos,
      firmaEntregaBase64: firmaBase64
    };

    try {
      await guardarFichaIngreso(payload);
      if (firmaBase64) {
        setFirmaGuardada(firmaBase64);
        setModoNuevaFirma(false);
        setHasSignature(true);
      }
    } finally {
      setGuardando(false);
    }
  };

  const handlePrint = () => {
    if (!activeResident) return;
    const printWindow = window.open('', '_blank', 'width=920,height=740');
    if (!printWindow) {
      window.print();
      return;
    }

    const esc = (val: string | number | undefined | null) => {
      if (val === undefined || val === null || val === '') return 'No registrado';
      return String(val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    };

    const estadoCivilNombre =
      estadosCiviles.find((ec) => ec.id === idEstadoCivil)?.nombre || 'No registrado';
    const firmaHtml = firmaGuardada
      ? `<div style="margin-top:8px;"><img src="${firmaGuardada}" alt="Firma registrada" style="max-height:90px;border:1px solid #DEDBD1;border-radius:8px;padding:6px;background:#fff;" /></div>`
      : '<div style="margin-top:8px;color:#5C6058;font-style:italic;">Sin firma registrada</div>';

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Ficha del Residente - ${esc(activeResident.nombreCompleto)}</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #292A24; margin: 24px; font-size: 12px; line-height: 1.45; }
          .doc-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #075158; padding-bottom: 12px; margin-bottom: 18px; }
          .doc-title { font-size: 18px; font-weight: 700; color: #075158; margin: 0; }
          .doc-sub { font-size: 11px; color: #5C6058; margin-top: 2px; }
          .section { margin-bottom: 18px; page-break-inside: avoid; }
          .section-title { font-size: 13px; font-weight: 700; color: #075158; border-bottom: 1px solid #DEDBD1; padding-bottom: 4px; margin: 0 0 10px 0; }
          .sub-title { font-size: 12px; font-weight: 700; color: #292A24; margin: 12px 0 6px 0; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 14px; }
          .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 14px; }
          .field { background: #F7F7F8; padding: 7px 10px; border-radius: 8px; }
          .field-label { font-size: 10px; font-weight: 700; color: #5C6058; display: block; margin-bottom: 2px; }
          .field-val { font-size: 12px; color: #292A24; word-break: break-word; }
          @media print { body { margin: 12mm; } }
        </style>
      </head>
      <body>
        <div class="doc-header">
          <div>
            <h1 class="doc-title">Ficha Integral del Residente</h1>
            <div class="doc-sub">${esc(activeSede?.nombre || 'Sede Samanya')} • Expediente ${esc(activeResident.codigoExpediente)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700;color:#075158;">${esc(codigoFicha || 'Valoración de Ingreso')}</div>
            <div class="doc-sub">Fecha de valoración: ${esc(fechaValoracion)}</div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">1. Datos Básicos del Residente</h2>
          <div class="grid">
            <div class="field"><span class="field-label">Nombre Completo</span><span class="field-val">${esc(activeResident.nombreCompleto)}</span></div>
            <div class="field"><span class="field-label">Identificación</span><span class="field-val">${esc(activeResident.tipoIdentificacion)} ${esc(activeResident.identificacion)}</span></div>
            <div class="field"><span class="field-label">Edad</span><span class="field-val">${esc(activeResident.edad)} años</span></div>
            <div class="field"><span class="field-label">Fecha de Nacimiento</span><span class="field-val">${esc(activeResident.fechaNacimiento)}</span></div>
            <div class="field"><span class="field-label">Género</span><span class="field-val">${activeResident.genero === 'F' ? 'Femenino' : activeResident.genero === 'M' ? 'Masculino' : esc(activeResident.genero)}</span></div>
            <div class="field"><span class="field-label">Estado</span><span class="field-val">${esc(activeResident.estado)}</span></div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">2. Información General</h2>
          <div class="grid">
            <div class="field"><span class="field-label">Grupo Sanguíneo</span><span class="field-val">${esc(activeResident.tipoSangre)}</span></div>
            <div class="field"><span class="field-label">EPS / Asegurador</span><span class="field-val">${esc(activeResident.eps)}</span></div>
            <div class="field"><span class="field-label">Plan Complementario</span><span class="field-val">${esc(activeResident.planComplementario)}</span></div>
            <div class="field"><span class="field-label">Habitación / Cama</span><span class="field-val">Hab. ${esc(activeResident.habitacion)}${activeResident.cama ? ` · ${esc(activeResident.cama)}` : ''}</span></div>
            <div class="field"><span class="field-label">Movilidad</span><span class="field-val">${esc(activeResident.nivelMovilidad)}</span></div>
            <div class="field"><span class="field-label">Dieta</span><span class="field-val">${esc(activeResident.tipoDieta)}</span></div>
            <div class="field"><span class="field-label">Fecha de Ingreso</span><span class="field-val">${esc(activeResident.fechaIngreso)}</span></div>
            <div class="field" style="grid-column: span 2;"><span class="field-label">Alertas Médicas / Alergias</span><span class="field-val">${esc(activeResident.alertasClinicas || 'Sin alertas registradas')}</span></div>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title">3. Valoración de Ingreso</h2>
          <div class="grid" style="margin-bottom:10px;">
            <div class="field"><span class="field-label">Profesional Evaluador(a)</span><span class="field-val">${esc(nombreEvaluador)}</span></div>
            <div class="field"><span class="field-label">Cargo / Especialidad</span><span class="field-val">${esc(cargoEvaluador)}</span></div>
            <div class="field"><span class="field-label">Fecha de Valoración</span><span class="field-val">${esc(fechaValoracion)}</span></div>
          </div>

          <h3 class="sub-title">3.1 Historia & Vida</h3>
          <div class="grid-2">
            <div class="field"><span class="field-label">Lugar de Nacimiento</span><span class="field-val">${esc(lugarNacimiento)}</span></div>
            <div class="field"><span class="field-label">Lugar de Crecimiento</span><span class="field-val">${esc(lugarCrecimiento)}</span></div>
            <div class="field"><span class="field-label">Estado Civil</span><span class="field-val">${esc(estadoCivilNombre)}</span></div>
            <div class="field"><span class="field-label">Ocupación Histórica</span><span class="field-val">${esc(ocupacionHistorica)}</span></div>
            <div class="field"><span class="field-label">Nivel Educativo</span><span class="field-val">${esc(nivelEducativo)}</span></div>
            <div class="field"><span class="field-label">Religión / Creencia</span><span class="field-val">${esc(religionCreencia)}</span></div>
            <div class="field"><span class="field-label">Acontecimientos Importantes</span><span class="field-val">${esc(acontecimientosImportantes)}</span></div>
            <div class="field"><span class="field-label">Pérdidas y Duelos Significativos</span><span class="field-val">${esc(perdidasDuelosSignificativos)}</span></div>
            <div class="field"><span class="field-label">Gustos y Pasatiempos</span><span class="field-val">${esc(gustosPasatiemposMusica)}</span></div>
            <div class="field"><span class="field-label">Costumbres y Tradiciones</span><span class="field-val">${esc(costumbresTradiciones)}</span></div>
            <div class="field"><span class="field-label">Aspectos de Tranquilidad</span><span class="field-val">${esc(aspectosTranquilidad)}</span></div>
            <div class="field"><span class="field-label">Temores o Incomodidades</span><span class="field-val">${esc(aspectosTemorIncomodidad)}</span></div>
            <div class="field"><span class="field-label">Rasgos de Personalidad</span><span class="field-val">${esc(rasgosPersonalidad)}</span></div>
            <div class="field"><span class="field-label">Rutinas y Hábitos Diarios</span><span class="field-val">${esc(rutinasHabitosDiarios)}</span></div>
          </div>
        </div>

        <div class="section">
          <h3 class="sub-title">3.2 Valoración Multidimensional</h3>
          <div class="grid" style="margin-bottom:8px;">
            <div class="field"><span class="field-label">Tensión Arterial</span><span class="field-val">${signosVitales.tensionArterialSistolica || '--'}/${signosVitales.tensionArterialDiastolica || '--'} mmHg</span></div>
            <div class="field"><span class="field-label">Frecuencia Cardíaca / Resp.</span><span class="field-val">${signosVitales.frecuenciaCardiaca || '--'} lpm / ${signosVitales.frecuenciaRespiratoria || '--'} rpm</span></div>
            <div class="field"><span class="field-label">Temp. / SatO2</span><span class="field-val">${signosVitales.temperatura || '--'} °C / ${signosVitales.saturacionOxigeno || '--'} %</span></div>
            <div class="field"><span class="field-label">Peso / Talla / IMC</span><span class="field-val">${signosVitales.pesoKg || '--'} kg · ${signosVitales.tallaCm || '--'} cm · IMC ${calculoImc.valor || '--'} (${esc(calculoImc.categoria)})</span></div>
            <div class="field" style="grid-column: span 2;"><span class="field-label">Estado General al Ingreso</span><span class="field-val">${esc(estadoGeneralIngreso)}</span></div>
          </div>
          <div class="grid-2">
            <div class="field"><span class="field-label">Cognitiva y Orientación</span><span class="field-val">${esc(cognitivoOrientacion)}</span></div>
            <div class="field"><span class="field-label">Emocional y Conductual</span><span class="field-val">${esc(emocionalConductual)}</span></div>
            <div class="field"><span class="field-label">Movilidad y Marcha</span><span class="field-val">${esc(movilidadFuncional)}</span></div>
            <div class="field"><span class="field-label">Nutrición y Deglución</span><span class="field-val">${esc(nutricionAlimentacion)}</span></div>
            <div class="field"><span class="field-label">Eliminación y Continencia</span><span class="field-val">${esc(eliminacionContinencia)}</span></div>
            <div class="field"><span class="field-label">Higiene y Autocuidado</span><span class="field-val">${esc(higieneAutocuidado)}</span></div>
            <div class="field"><span class="field-label">Patrón de Sueño</span><span class="field-val">${esc(patronSueno)}</span></div>
            <div class="field"><span class="field-label">Terapias y Apoyos Externos</span><span class="field-val">${esc(terapiasApoyosExternos)}</span></div>
          </div>
        </div>

        <div class="section">
          <h3 class="sub-title">3.3 Riesgos & Cuidados</h3>
          <div class="grid" style="margin-bottom:8px;">
            <div class="field"><span class="field-label">Riesgo de Caídas</span><span class="field-val">${esc(riesgoCaidas)}</span></div>
            <div class="field"><span class="field-label">Riesgo UPP</span><span class="field-val">${esc(riesgoUlcerasPresion)}</span></div>
            <div class="field"><span class="field-label">Riesgo de Fuga</span><span class="field-val">${esc(riesgoFuga)}</span></div>
            <div class="field"><span class="field-label">Riesgo Broncoaspiración</span><span class="field-val">${esc(riesgoBroncoaspiracion)}</span></div>
          </div>
          <div class="grid-2">
            <div class="field"><span class="field-label">Condiciones Físicas e Inspección de Piel</span><span class="field-val">${esc(condicionesFisicasPiel)}</span></div>
            <div class="field"><span class="field-label">Ayudas Técnicas y Dispositivos</span><span class="field-val">${esc(ayudasTecnicas)}</span></div>
          </div>
        </div>

        <div class="section">
          <h3 class="sub-title">3.4 Ingreso y Firma</h3>
          <div class="grid-2">
            <div class="field"><span class="field-label">Motivo Principal del Ingreso</span><span class="field-val">${esc(motivoIngreso)}</span></div>
            <div class="field"><span class="field-label">Disposición hacia la Adaptación</span><span class="field-val">${esc(disposicionAdaptacion)}</span></div>
            <div class="field"><span class="field-label">Expectativas de la Familia y Acudientes</span><span class="field-val">${esc(expectativasIngreso)}</span></div>
            <div class="field"><span class="field-label">Recomendaciones para el Plan Integral de Cuidados</span><span class="field-val">${esc(recomendacionesPlanCuidados)}</span></div>
            <div class="field"><span class="field-label">Responsable / Acudiente de Entrega</span><span class="field-val">${esc(nombreEntregaResponsable)} (${esc(parentescoEntrega)}) • ${esc(identificacionEntrega)} • Tel: ${esc(telefonoEntrega)}</span></div>
            <div class="field"><span class="field-label">Firma del Responsable o Acudiente</span>${firmaHtml}</div>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 300);
  };

  if (!isModalOrEmbeddedOpen || !activeResident) return null;

  const content = (
    <>
        {/* Cabecera */}
        {embeddedResidente ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                Valoración Técnica de Ingreso
              </h4>
              {codigoFicha && (
                <span className="text-[11px] font-sans px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-bold">
                  {codigoFicha}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir Ficha</span>
              </button>
              <button
                type="button"
                onClick={handleGuardarFicha}
                disabled={guardando}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{guardando ? 'Guardando...' : 'Guardar Ficha'}</span>
              </button>
            </div>
          </div>
        ) : (
        <div className="bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <ResidentAvatar
              fotoUrl={activeResident.fotoUrl}
              nombres={activeResident.nombres}
              apellidos={activeResident.apellidos}
              nombreCompleto={activeResident.nombreCompleto}
              sizeClass="w-12 h-12"
              roundedClass="rounded-full"
              textClass="text-base"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base text-[var(--color-text-main)] leading-tight">
                  {activeResident.nombreCompleto}
                </h3>
                <span className="text-[11px] font-sans px-2 py-0.5 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-special-text)] font-bold">
                  {codigoFicha || 'Ficha Técnica Oficial'}
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
                {activeResident.codigoExpediente} • {activeResident.edad} años • {activeResident.tipoIdentificacion} {activeResident.identificacion}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Imprimir Ficha Técnica de Ingreso"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Imprimir Ficha</span>
            </button>

            <button
              type="button"
              onClick={handleGuardarFicha}
              disabled={guardando}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{guardando ? 'Guardando...' : 'Guardar Ficha'}</span>
            </button>

            <button
              type="button"
              onClick={cerrarFichaIngreso}
              className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        )}

        {/* Barra de Pestañas (4 Secciones) */}
        <div className={`bg-[var(--color-surface-hover)] rounded-2xl border border-[var(--color-border)] p-1 grid grid-cols-2 sm:grid-cols-4 gap-1 shrink-0 ${embeddedResidente ? '' : 'mx-4 mt-3'}`}>
          <button
            type="button"
            onClick={() => setActiveTab('historia')}
            className={`py-2 px-2 text-xs font-bold flex items-center justify-center rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'historia'
                ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span className="truncate">1. Historia & Vida</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('multidimensional')}
            className={`py-2 px-2 text-xs font-bold flex items-center justify-center rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'multidimensional'
                ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span className="truncate">2. Multidimensional</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('riesgos')}
            className={`py-2 px-2 text-xs font-bold flex items-center justify-center gap-1.5 rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'riesgos'
                ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span className="truncate">3. Riesgos & Cuidados</span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg shrink-0 ${
                riesgoCaidas === 'ALTO' || riesgoUlcerasPresion === 'ALTO'
                  ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                  : 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
              }`}
            >
              {riesgoCaidas}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('formalizacion')}
            className={`py-2 px-2 text-xs font-bold flex items-center justify-center rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'formalizacion'
                ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span className="truncate">4. Ingreso y Firma</span>
          </button>
        </div>

        {/* Cuerpo del Formulario */}
        <div className={embeddedResidente ? 'pt-4 space-y-6' : 'flex-1 overflow-y-auto p-6 space-y-6'}>
          
          {/* ======================================================== */}
          {/* PESTAÑA 1: IDENTIFICACIÓN & HISTORIA DE VIDA            */}
          {/* ======================================================== */}
          {activeTab === 'historia' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Bloque Profesional Evaluador */}
              <div className="p-4 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-text-sec)] uppercase mb-1">
                    Profesional Evaluador(a)
                  </label>
                  <input
                    type="text"
                    value={nombreEvaluador}
                    onChange={(e) => setNombreEvaluador(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-text-sec)] uppercase mb-1">
                    Cargo / Especialidad
                  </label>
                  <input
                    type="text"
                    value={cargoEvaluador}
                    onChange={(e) => setCargoEvaluador(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-text-sec)] uppercase mb-1">
                    Fecha de la Valoración
                  </label>
                  <input
                    type="date"
                    value={fechaValoracion}
                    onChange={(e) => setFechaValoracion(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                  />
                </div>
              </div>

              {/* Bloque Datos Biográficos del Adulto Mayor */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <User className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Historia Personal, Biográfica y Civil
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Lugar de Nacimiento
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Sonsón, Antioquia"
                      value={lugarNacimiento}
                      onChange={(e) => setLugarNacimiento(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Lugar donde creció
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Medellín, Barrio Laureles"
                      value={lugarCrecimiento}
                      onChange={(e) => setLugarCrecimiento(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Estado Civil
                    </label>
                    <select
                      value={idEstadoCivil}
                      onChange={(e) => setIdEstadoCivil(Number(e.target.value))}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    >
                      {estadosCiviles.map((ec) => (
                        <option key={ec.id} value={ec.id}>
                          {ec.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Oficio / Ocupación Histórica
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Docente, comerciante"
                      value={ocupacionHistorica}
                      onChange={(e) => setOcupacionHistorica(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Nivel Educativo
                    </label>
                    <select
                      value={nivelEducativo}
                      onChange={(e) => setNivelEducativo(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    >
                      <option value="Primaria Incompleta">Primaria Incompleta</option>
                      <option value="Primaria Completa">Primaria Completa</option>
                      <option value="Secundaria">Secundaria / Bachillerato</option>
                      <option value="Técnico / Tecnólogo">Técnico / Tecnólogo</option>
                      <option value="Universitario">Universitario / Profesional</option>
                      <option value="Posgrado / Maestría">Posgrado / Maestría</option>
                      <option value="Sin Escolaridad">Sin Escolaridad</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Religión o Creencia Espiritual
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Católica, cristiana, ninguna"
                      value={religionCreencia}
                      onChange={(e) => setReligionCreencia(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Acontecimientos Importantes y Trayectoria de Vida
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ej. Matrimonio, viajes, logros"
                      value={acontecimientosImportantes}
                      onChange={(e) => setAcontecimientosImportantes(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Pérdidas y Duelos Significativos
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ej. Duelos o cambios importantes"
                      value={perdidasDuelosSignificativos}
                      onChange={(e) => setPerdidasDuelosSignificativos(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Gustos, Hábitos y Factores Emocionales */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <Heart className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Personalidad, Gustos y Bienestar Emocional
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Gustos, Pasatiempos y Preferencias Musicales
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Boleros, lectura, jardinería, dominó"
                      value={gustosPasatiemposMusica}
                      onChange={(e) => setGustosPasatiemposMusica(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Costumbres y Tradiciones Familiares
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Celebraciones, comidas típicas, devociones"
                      value={costumbresTradiciones}
                      onChange={(e) => setCostumbresTradiciones(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-success-text)] mb-1">
                      Aspectos que le dan Tranquilidad y Calma
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Música suave, compañía, pasear por el jardín"
                      value={aspectosTranquilidad}
                      onChange={(e) => setAspectosTranquilidad(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[#F0F8F4] border border-[#BDE0D0] rounded-xl focus:border-[var(--color-success-text)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-alert-text)] mb-1">
                      Aspectos que le causan Temor o Incomodidad
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Ruidos fuertes, oscuridad, estar solo"
                      value={aspectosTemorIncomodidad}
                      onChange={(e) => setAspectosTemorIncomodidad(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[#FDF2F1] border border-[#F5C2BE] rounded-xl focus:border-[var(--color-alert-text)] outline-hidden resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Rasgos Característicos de Personalidad
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Alegre, sociable, reservado"
                      value={rasgosPersonalidad}
                      onChange={(e) => setRasgosPersonalidad(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Rutinas y Hábitos Diarios Previos
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Desayuno 7 a.m., siesta 2 p.m."
                      value={rutinasHabitosDiarios}
                      onChange={(e) => setRutinasHabitosDiarios(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* PESTAÑA 2: VALORACIÓN MULTIDIMENSIONAL INTEGRAL          */}
          {/* ======================================================== */}
          {activeTab === 'multidimensional' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Signos Vitales y Calculadora de IMC */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[var(--color-primary-dark)]" />
                    <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                      Signos Vitales y Antropometría al Ingreso
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--color-text-sec)]">
                      IMC Calculado:
                    </span>
                    <span className={`text-xs font-bold font-sans px-2.5 py-0.5 rounded-full border ${calculoImc.color}`}>
                      {calculoImc.valor > 0 ? `${calculoImc.valor} kg/m² (${calculoImc.categoria})` : 'Pendiente datos'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      TA Sistólica
                    </label>
                    <input
                      type="number"
                      placeholder="120"
                      value={signosVitales.tensionArterialSistolica || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          tensionArterialSistolica: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">mmHg</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      TA Diastólica
                    </label>
                    <input
                      type="number"
                      placeholder="80"
                      value={signosVitales.tensionArterialDiastolica || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          tensionArterialDiastolica: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">mmHg</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      FC (Pulso)
                    </label>
                    <input
                      type="number"
                      placeholder="72"
                      value={signosVitales.frecuenciaCardiaca || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          frecuenciaCardiaca: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">lpm</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      FR
                    </label>
                    <input
                      type="number"
                      placeholder="18"
                      value={signosVitales.frecuenciaRespiratoria || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          frecuenciaRespiratoria: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">rpm</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      Temperatura
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="36.5"
                      value={signosVitales.temperatura || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          temperatura: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">°C</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      Sat. Oxígeno
                    </label>
                    <input
                      type="number"
                      placeholder="95"
                      value={signosVitales.saturacionOxigeno || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          saturacionOxigeno: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">% SpO2</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      Peso
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      placeholder="65"
                      value={signosVitales.pesoKg || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          pesoKg: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">Kg</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">
                      Talla (Altura)
                    </label>
                    <input
                      type="number"
                      placeholder="160"
                      value={signosVitales.tallaCm || ''}
                      onChange={(e) =>
                        setSignosVitales((prev) => ({
                          ...prev,
                          tallaCm: Number(e.target.value)
                        }))
                      }
                      className="w-full text-xs font-sans font-bold px-2.5 py-1.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden text-center"
                    />
                    <span className="text-[10px] text-[var(--color-text-sec)] block text-center mt-0.5">cm</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Estado General al Ingreso
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Consciente, estable, en silla de ruedas"
                    value={estadoGeneralIngreso}
                    onChange={(e) => setEstadoGeneralIngreso(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                  />
                </div>
              </div>

              {/* Dimensiones Clínicas y Funcionales */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <Stethoscope className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Evaluación por Sistemas y Actividades de la Vida Diaria (AVD)
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Dimensión Cognitiva y Orientación (Tiempo, Espacio, Memoria)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Orientación, memoria, juicio"
                      value={cognitivoOrientacion}
                      onChange={(e) => setCognitivoOrientacion(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Dimensión Emocional y Conductual
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Ánimo, ansiedad, colaboración"
                      value={emocionalConductual}
                      onChange={(e) => setEmocionalConductual(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Movilidad Funcional, Marcha y Transferencias
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Marcha, equilibrio, traslados"
                      value={movilidadFuncional}
                      onChange={(e) => setMovilidadFuncional(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Nutrición, Deglución y Apetito
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Deglución, apetito, prótesis"
                      value={nutricionAlimentacion}
                      onChange={(e) => setNutricionAlimentacion(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Eliminación y Continencia de Esfínteres
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Continencia, uso de pañal"
                      value={eliminacionContinencia}
                      onChange={(e) => setEliminacionContinencia(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Higiene, Vestido y Autocuidado
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Asistencia en baño y vestido"
                      value={higieneAutocuidado}
                      onChange={(e) => setHigieneAutocuidado(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Patrón de Sueño y Descanso Nocturno
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Horas de sueño, insomnio"
                      value={patronSueno}
                      onChange={(e) => setPatronSueno(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Terapias y Apoyos Profesionales Externos
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Fisioterapia, fonoaudiología"
                      value={terapiasApoyosExternos}
                      onChange={(e) => setTerapiasApoyosExternos(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* PESTAÑA 4: MATRIZ DE RIESGOS & ENTORNO                   */}
          {/* ======================================================== */}
          {activeTab === 'riesgos' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Tarjetas de Selección de Riesgos Clínicos */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <ShieldAlert className="w-4 h-4 text-[var(--color-alert-text)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Matriz de Riesgos Clínicos Asistenciales
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Riesgo de Caídas */}
                  <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] space-y-2">
                    <span className="text-xs font-bold text-[var(--color-primary-dark)] block">
                      Riesgo de Caídas (Downton)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['BAJO', 'MEDIO', 'ALTO'] as const).map((nivel) => (
                        <button
                          key={nivel}
                          type="button"
                          onClick={() => setRiesgoCaidas(nivel)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            riesgoCaidas === nivel
                              ? nivel === 'ALTO'
                                ? 'bg-[var(--color-alert-text)] text-white border-[var(--color-alert-text)]/30 shadow-xs'
                                : nivel === 'MEDIO'
                                ? 'bg-[var(--color-accent-strong)] text-white border-[var(--color-pending-border)] shadow-xs'
                                : 'bg-[var(--color-success-text)] text-white border-[var(--color-success-text)]/30 shadow-xs'
                              : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
                          }`}
                        >
                          {nivel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Riesgo Úlceras por Presión */}
                  <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] space-y-2">
                    <span className="text-xs font-bold text-[var(--color-primary-dark)] block">
                      Riesgo UPP (Braden)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['BAJO', 'MEDIO', 'ALTO'] as const).map((nivel) => (
                        <button
                          key={nivel}
                          type="button"
                          onClick={() => setRiesgoUlcerasPresion(nivel)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            riesgoUlcerasPresion === nivel
                              ? nivel === 'ALTO'
                                ? 'bg-[var(--color-alert-text)] text-white border-[var(--color-alert-text)]/30 shadow-xs'
                                : nivel === 'MEDIO'
                                ? 'bg-[var(--color-accent-strong)] text-white border-[var(--color-pending-border)] shadow-xs'
                                : 'bg-[var(--color-success-text)] text-white border-[var(--color-success-text)]/30 shadow-xs'
                              : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
                          }`}
                        >
                          {nivel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Riesgo de Fuga */}
                  <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] space-y-2">
                    <span className="text-xs font-bold text-[var(--color-primary-dark)] block">
                      Riesgo de Fuga / Extravío
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['BAJO', 'MEDIO', 'ALTO'] as const).map((nivel) => (
                        <button
                          key={nivel}
                          type="button"
                          onClick={() => setRiesgoFuga(nivel)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            riesgoFuga === nivel
                              ? nivel === 'ALTO'
                                ? 'bg-[var(--color-alert-text)] text-white border-[var(--color-alert-text)]/30 shadow-xs'
                                : nivel === 'MEDIO'
                                ? 'bg-[var(--color-accent-strong)] text-white border-[var(--color-pending-border)] shadow-xs'
                                : 'bg-[var(--color-success-text)] text-white border-[var(--color-success-text)]/30 shadow-xs'
                              : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
                          }`}
                        >
                          {nivel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Riesgo de Broncoaspiración */}
                  <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] space-y-2">
                    <span className="text-xs font-bold text-[var(--color-primary-dark)] block">
                      Riesgo Broncoaspiración
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['BAJO', 'MEDIO', 'ALTO'] as const).map((nivel) => (
                        <button
                          key={nivel}
                          type="button"
                          onClick={() => setRiesgoBroncoaspiracion(nivel)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            riesgoBroncoaspiracion === nivel
                              ? nivel === 'ALTO'
                                ? 'bg-[var(--color-alert-text)] text-white border-[var(--color-alert-text)]/30 shadow-xs'
                                : nivel === 'MEDIO'
                                ? 'bg-[var(--color-accent-strong)] text-white border-[var(--color-pending-border)] shadow-xs'
                                : 'bg-[var(--color-success-text)] text-white border-[var(--color-success-text)]/30 shadow-xs'
                              : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
                          }`}
                        >
                          {nivel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Grado de Dependencia Global */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1.5">
                    Grado Global de Dependencia Funcional (Barthel / Katz)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {[
                      { key: 'INDEPENDIENTE', label: 'Independiente' },
                      { key: 'DEPENDENCIA_LEVE', label: 'Dependencia Leve' },
                      { key: 'DEPENDENCIA_MODERADA', label: 'Dependencia Moderada' },
                      { key: 'DEPENDENCIA_SEVERA', label: 'Dependencia Severa' },
                      { key: 'DEPENDENCIA_TOTAL', label: 'Dependencia Total' }
                    ].map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        onClick={() => setGradoDependenciaGlobal(g.key as any)}
                        className={`p-2.5 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                          gradoDependenciaGlobal === g.key
                            ? 'bg-[var(--color-primary-dark)] text-white border-[var(--color-primary-dark)] shadow-xs'
                            : 'bg-[var(--color-page-bg)] text-[var(--color-text-main)] border-[var(--color-border)] hover:bg-[#EAE7DC]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Inspección Cutánea y Ayudas Técnicas */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Condiciones Físicas e Inspección de la Piel al Ingreso
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ej. Hematomas, cicatrices, lesiones en piel"
                      value={condicionesFisicasPiel}
                      onChange={(e) => setCondicionesFisicasPiel(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Ayudas Técnicas y Dispositivos de Apoyo
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Ej. Bastón, caminador, silla de ruedas, gafas"
                      value={ayudasTecnicas}
                      onChange={(e) => setAyudasTecnicas(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* PESTAÑA 4: INGRESO Y FIRMA                               */}
          {/* ======================================================== */}
          {activeTab === 'formalizacion' && (
            <div className="space-y-6 animate-in fade-in duration-150">

              {/* Ingreso a la institución */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <Clock className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Ingreso a la institución
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Motivo Principal del Ingreso
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ej. Cuidados 24/7, rehabilitación, compañía"
                      value={motivoIngreso}
                      onChange={(e) => setMotivoIngreso(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Disposición hacia la Adaptación
                    </label>
                    <select
                      value={disposicionAdaptacion}
                      onChange={(e) => setDisposicionAdaptacion(e.target.value as any)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    >
                      <option value="Muy Favorable">Muy Favorable (Desea ingresar)</option>
                      <option value="Favorable">Favorable (Acepta con agrado)</option>
                      <option value="Reservada">Reservada (Con cautela o expectativa)</option>
                      <option value="Reticente / Oposición">Reticente / Con Oposición</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Expectativas de la Familia y Acudientes
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Socialización, acompañamiento médico y bienestar"
                    value={expectativasIngreso}
                    onChange={(e) => setExpectativasIngreso(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Recomendaciones para el Plan Integral de Cuidados
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ej. Indicaciones para enfermería y nutrición"
                    value={recomendacionesPlanCuidados}
                    onChange={(e) => setRecomendacionesPlanCuidados(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden resize-none"
                  />
                </div>
              </div>

              {/* Responsable de la Entrega y Declaración */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <User className="w-4 h-4 text-[var(--color-primary-dark)]" />
                  <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                    Familiar o Responsable que Hace Entrega del Residente
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      placeholder="Nombre del familiar"
                      value={nombreEntregaResponsable}
                      onChange={(e) => setNombreEntregaResponsable(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Documento Identificación
                    </label>
                    <input
                      type="text"
                      placeholder="Cédula / Pasaporte"
                      value={identificacionEntrega}
                      onChange={(e) => setIdentificacionEntrega(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Parentesco
                    </label>
                    <input
                      type="text"
                      placeholder="Hijo, Cónyuge, Hermano..."
                      value={parentescoEntrega}
                      onChange={(e) => setParentescoEntrega(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                      Teléfono de Contacto
                    </label>
                    <input
                      type="tel"
                      placeholder="Móvil principal"
                      value={telefonoEntrega}
                      onChange={(e) => setTelefonoEntrega(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl focus:border-[var(--color-primary-dark)] outline-hidden"
                    />
                  </div>
                </div>

                <div className="p-3 bg-[#F0F8F4] border border-[#BDE0D0] rounded-xl text-xs text-[var(--color-success-text)] flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="chkAcepto"
                    checked={aceptacionTerminos === 'S'}
                    onChange={(e) => setAceptacionTerminos(e.target.checked ? 'S' : 'N')}
                    className="mt-0.5 rounded border-[#BDE0D0] text-[var(--color-primary-dark)]"
                  />
                  <label htmlFor="chkAcepto" className="cursor-pointer">
                    <strong>Declaración de Veracidad:</strong> Certifico que toda la información consignada en esta ficha técnica de valoración es verídica, corresponde al estado real del adulto mayor y autorizo el inicio del protocolo asistencial y residencial en Samanya OS.
                  </label>
                </div>
              </div>

              {/* Panel de Firma Digital */}
              <div className="p-5 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                  <div className="flex items-center gap-2">
                    <Edit2 className="w-4 h-4 text-[var(--color-primary-dark)]" />
                    <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                      Firma Digital del Responsable o Acudiente
                    </h4>
                  </div>

                  {firmaGuardada ? (
                    <span className="text-[11px] font-bold text-[var(--color-success-text)] bg-[var(--color-success-bg)] border border-[var(--color-success-text)]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success-text)]" />
                      <span>Firma Registrada</span>
                    </span>
                  ) : modoNuevaFirma ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={limpiarFirma}
                        className="text-xs text-[var(--color-alert-text)] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Eraser className="w-3.5 h-3.5" />
                        <span>Limpiar Trazo</span>
                      </button>
                      <button
                        type="button"
                        disabled={!hasSignature}
                        onClick={() => {
                          if (!canvasRef.current || !hasSignature) return;
                          const dataUrl = canvasRef.current.toDataURL('image/png');
                          setFirmaGuardada(dataUrl);
                          setModoNuevaFirma(false);
                        }}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirmar Firma</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {firmaGuardada ? (
                  <div className="border-2 border-[#BDE0D0] rounded-2xl bg-[#F0F8F4]/30 flex flex-col items-center justify-center p-4 relative min-h-[160px] space-y-3">
                    <div className="bg-white rounded-xl p-3 border border-[var(--color-border)] shadow-2xs w-full max-w-[480px] flex items-center justify-center">
                      <img
                        src={firmaGuardada}
                        alt="Firma del responsable registrada"
                        className="max-h-[120px] max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-center w-full max-w-[480px] pt-1 text-xs">
                      <span className="text-[var(--color-success-text)] font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[var(--color-success-text)]" />
                        <span>Firma confirmada y bloqueada en la valoración</span>
                      </span>
                    </div>
                  </div>
                ) : modoNuevaFirma ? (
                  <div className="border-2 border-dashed border-[var(--color-border)] rounded-2xl bg-[#FDFCF7] flex flex-col items-center justify-center p-2 relative">
                    <canvas
                      ref={canvasRef}
                      width={500}
                      height={160}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="cursor-crosshair w-full max-w-[500px] h-[160px] touch-none"
                    />
                    {!hasSignature && (
                      <div className="absolute pointer-events-none text-xs text-[var(--color-text-sec)] flex items-center gap-1.5 opacity-60">
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Firme aquí con el cursor o pantalla táctil</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex flex-col items-center justify-center gap-3 text-center">
                    <p className="text-xs text-[var(--color-text-sec)]">
                      Aún no se ha registrado la firma del responsable o acudiente.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setModoNuevaFirma(true);
                        setHasSignature(false);
                      }}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span>Firmar</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Barra Inferior de Acciones (solo en modo modal independiente) */}
        {!embeddedResidente && (
        <div className="bg-white border-t border-[var(--color-border)] px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="text-xs text-[var(--color-text-sec)] flex items-center gap-2">
            <span>Residente: <strong>{activeResident.nombreCompleto}</strong></span>
            <span>•</span>
            <span>Expediente: {activeResident.codigoExpediente}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={cerrarFichaIngreso}
              className="px-4 py-2 rounded-xl bg-[var(--color-page-bg)] hover:bg-[#EAE7DC] text-[var(--color-text-main)] text-xs font-bold transition-colors cursor-pointer border border-[var(--color-border)]"
            >
              Cerrar
            </button>

            <button
              type="button"
              onClick={handleGuardarFicha}
              disabled={guardando}
              className="px-5 py-2 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
            >
              <span>{guardando ? 'Guardando...' : 'Guardar y Finalizar Valoración'}</span>
            </button>
          </div>
        </div>
        )}
    </>
  );

  return (
    <>
      {embeddedResidente ? (
        <div className="space-y-4">{content}</div>
      ) : (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 animate-in fade-in duration-200">
          <div className="bg-[#FAF9F5] w-full max-w-5xl h-[92vh] rounded-2xl shadow-2xl flex flex-col border border-[var(--color-border)] overflow-hidden">
            {content}
          </div>
        </div>
      )}

      {/* Modal Secundario: Agregar Miembro a la Red Familiar */}
      {mostrarModalNodo && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 ">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl border border-[var(--color-border)] space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)]">
                Agregar Familiar al Genograma
              </h4>
              <button
                type="button"
                onClick={() => setMostrarModalNodo(false)}
                className="text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)]"
              >
                
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[var(--color-text-main)] mb-1">Nombre Completo</label>
                <input
                  type="text"
                  placeholder="Ej. Carlos Arturo Gómez"
                  value={nuevoNodo.nombre}
                  onChange={(e) => setNuevoNodo((prev) => ({ ...prev, nombre: e.target.value }))}
                  className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[var(--color-text-main)] mb-1">Parentesco</label>
                  <select
                    value={nuevoNodo.parentesco}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, parentesco: e.target.value }))}
                    className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                  >
                    <option value="Hijo / Hija">Hijo / Hija</option>
                    <option value="Cónyuge / Pareja">Cónyuge / Pareja</option>
                    <option value="Hermano / Hermana">Hermano / Hermana</option>
                    <option value="Nieto / Nieta">Nieto / Nieta</option>
                    <option value="Padre / Madre">Padre / Madre</option>
                    <option value="Sobrino / Sobrina">Sobrino / Sobrina</option>
                    <option value="Amigo(a) Cercano">Amigo(a) Cercano</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[var(--color-text-main)] mb-1">Género</label>
                  <select
                    value={nuevoNodo.genero}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, genero: e.target.value as 'M' | 'F' }))}
                    className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                  >
                    <option value="M">Masculino (Cuadrado)</option>
                    <option value="F">Femenino (Círculo)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[var(--color-text-main)] mb-1">Edad Aproximada</label>
                  <input
                    type="number"
                    value={nuevoNodo.edad || ''}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, edad: Number(e.target.value) }))}
                    className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--color-text-main)] mb-1">Relación Afectiva</label>
                  <select
                    value={nuevoNodo.relacionConResidente}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, relacionConResidente: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                  >
                    <option value="Muy Buena">Muy Buena / Estrecha</option>
                    <option value="Normal">Normal</option>
                    <option value="Distante">Distante</option>
                    <option value="Conflictiva">Conflictiva</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={nuevoNodo.fallecido}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, fallecido: e.target.checked }))}
                    className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)]"
                  />
                  <span>Fallecido(a)</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={nuevoNodo.esCercaniaAfectiva}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, esCercaniaAfectiva: e.target.checked }))}
                    className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)]"
                  />
                  <span>Mayor Cercanía Afectiva</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={nuevoNodo.asumeCuidado}
                    onChange={(e) => setNuevoNodo((prev) => ({ ...prev, asumeCuidado: e.target.checked }))}
                    className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)]"
                  />
                  <span>Asume Acompañamiento</span>
                </label>
              </div>

              <div>
                <label className="block font-bold text-[var(--color-text-main)] mb-1">Notas / Observaciones</label>
                <input
                  type="text"
                  placeholder="Ej. Llama todos los domingos"
                  value={nuevoNodo.notas || ''}
                  onChange={(e) => setNuevoNodo((prev) => ({ ...prev, notas: e.target.value }))}
                  className="w-full px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl outline-hidden focus:border-[var(--color-primary-dark)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
              <button
                type="button"
                onClick={() => setMostrarModalNodo(false)}
                className="px-3 py-1.5 rounded-xl bg-[var(--color-page-bg)] text-[var(--color-text-main)] text-xs font-bold hover:bg-[#EAE7DC]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAgregarNodoGenograma}
                className="px-4 py-1.5 rounded-xl bg-[var(--color-primary-dark)] text-white text-xs font-bold hover:bg-[var(--color-primary)]"
              >
                Agregar al Genograma
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
