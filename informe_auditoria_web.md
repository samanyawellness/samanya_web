# Auditoría de la web de Samanya: informe final (MODO A)

Fecha: 2026-12-13. Commit auditado: `b4b8f7f`. No se modificó código.
El registro por rondas (mapa, inventario y ficha de cada pantalla) está en [hallazgos.md](hallazgos.md).

**Cómo leer la evidencia**

- **[E]**: comprobado en ejecución, en una copia fuera del repositorio con datos de ejemplo y API simulada.
- **[C]**: comprobado leyendo el código.
- **[I]**: inferencia. Falta confirmarla.
- **Confianza**: alta, media o baja.

Abreviaturas de ruta: `ctx` = `src/context/AdminContext.tsx`, `modals/` = `src/components/modals/`, `views/` = `src/components/views/`, `common/` = `src/components/common/`, `layout/` = `src/components/layout/`.

---

## 1. Resumen ejecutivo

La web no está lista para usarse con datos reales. Los fallos graves son de datos y de funcionamiento, no de estética.

1. **Muestra datos clínicos falsos.** Todos los residentes aparecen con sangre O+, Sanitas EPS, sin medicamentos y sin acudientes, aunque el servidor diga otra cosa (C-01).
2. **No se puede registrar un acudiente ni un colaborador.** La aplicación entera queda en blanco (C-02).
3. **Cambia estados y cargos al guardar.** Admitir «En Observación» guarda el código de «Egresado»; editar a cualquier colaborador lo guarda como Enfermero/a Jefe (C-03, C-04).
4. **Dice «guardado» sin guardar.** Inventario, alimentación e incidentes solo viven en ese navegador; un permiso se «aprueba» aunque el servidor falle (C-05, C-06).
5. **Los datos están expuestos.** Hay claves en git, la API no valida la sesión y al salir quedan datos clínicos en el navegador (C-08, C-09, C-10).

**Nivel de consistencia: bajo.** La paleta y la librería de íconos son coherentes, pero hay 60 variantes de etiqueta, 14 tamaños de texto, 11 variantes de botón de cerrar y 13 de fondo de ventana.
De las 10 correcciones previas: **1 aplicada, 4 parciales y 5 no aplicadas.**

---

## 2. Inventario de variantes por componente

| Componente | Usos | Variantes | Debería ser | Detalle |
|---|---|---|---|---|
| Etiquetas (tags) | 215 | **60** | 1 forma y 1 tamaño | 10px: 113, 11px: 59, 12px: 26, 9px: 8. Cinco radios. 88 con borde |
| Tamaños de texto | 2.251 | **14** | 5 o 6 | 283 usos por debajo de 11px; 86 % de los usos mide 12px o menos |
| Fondo de ventana | 35 | **13** | 1 | `modal-backdrop`, `bg-black/50`, `/60` y `/70`; relleno p-2, p-3 y p-4; z-50, z-60 y z-99999 |
| Botón de cerrar (X) | 48 | **11** | 2 (ventana y limpiar búsqueda) | 27 usan el patrón de 44px; los otros 21, no |
| Ancho de ventana | ~30 | 9 o más | 3 | de `max-w-sm` a `max-w-6xl` |
| Cajas de información | 287 | con y sin borde | sin borde | **259 con borde (90 %)** |
| Radios | 1.547 | 7 | 4 (8, 12, 16 y circular) | `rounded` 50, `md` 41 y `3xl` 1 están fuera de escala |
| Colores escritos a mano | 348 | **76** | 0 | El más repetido es #EAE7DC (75 usos en 15 archivos) |
| Avatares | — | 4 | 1 | ResidentAvatar, WorkerAvatar, `<img>` con imagen fija, iniciales a mano |
| Buscadores | — | 2 | 1 | SearchableFilterInput frente a inputs hechos a mano |
| Selectores | — | 2 | 1 | SearchableSelectFilter frente a `<select>` nativo |
| Cambio de vista o segmentado | — | 2 | 1 | ViewModeSelector frente a botones hechos a mano en Turnos, Permisos, Inventario, Alimentación y Ficha |
| Paginador | 2 | 2 | 1 | Copia dentro de InventoryView (l. 43–105) |

---

## 3. Hallazgos por severidad

### 3.1 Críticos (12)

**C-01 · Datos · La web sustituye los datos clínicos por valores fijos**
- Ubicación: `ctx:583–626`. Se ven en `modals/ResidentDetailModal.tsx:544,551`, `views/ClinicalSupervisionView.tsx:705` y `modals/FichaTecnicaIngresoModal.tsx:629–638`.
- Evidencia [E]: la API simulada devolvió `AB-`, `NUEVA EPS` y género F. Los 6 residentes quedaron con `O+`, `Sanitas EPS`, género M, 0 medicamentos y 0 acudientes. También se inventan edad 75, nacimiento 1945-01-01, habitación 101, cama A e ingreso 2024-01-10 cuando falta el dato.
- Evidencia [C]: `modals/EditResidentModal.tsx:92–97` carga esos valores y `ctx:2440–2455` los envía. Abrir «Editar» y guardar puede **sobrescribir los datos verdaderos**.
- Regla violada: los datos mostrados deben ser reales. Es un riesgo directo para la salud.
- Corrección: asignar `r.eps`, `r.tipo_sangre`, `r.genero`, medicamentos y acudientes del servidor. Si no llegan, mostrar «Sin registrar». Confirmar que la consulta del censo los devuelve.
- Confianza: alta en la web; media en si el censo real ya entrega esos campos.

**C-02 · Funcionamiento · Registrar acudiente o colaborador deja la pantalla en blanco**
- Ubicación: `modals/RegisterFamilyModal.tsx:32` y `~108–113`; `modals/RegisterWorkerModal.tsx:33` y `~123–128`.
- Evidencia [E]: error `Rendered more hooks than during the previous render`; el contenido de la aplicación pasa a longitud 0. Ocurre en los dos. Lo introdujo el commit `b4b8f7f`, el último.
- Regla violada: reglas de hooks de React; prevención de errores.
- Corrección: mover `useState(hasEdited)` y `useUnsavedClose` antes del `return null`. Añadir una pantalla de error general para que un fallo no borre toda la aplicación.
- Confianza: alta.

**C-03 · Datos · El estado elegido al admitir se guarda como otro**
- Ubicación: `ctx:1400–1403`. El catálogo está en `creacion_modelo_relacional.sql:4399–4403`.
- Evidencia [C]: el alta envía Observación=2 y Egresado=4. En el catálogo, 2 es **EGRESADO**, 4 es **FALLECIDO** y 5 es EN OBSERVACIÓN. La edición (`ctx:~2420–2438`) sí usa los códigos correctos.
- Corrección: usar una sola tabla de equivalencias para alta y edición.
- Confianza: alta con el script del repositorio; media si producción tiene otro catálogo.

**C-04 · Datos · Editar a un colaborador le cambia el cargo y el área**
- Ubicación: `ctx:2637–2650`; `backend/db/scripts/pkgln_talento_humano.sql:229–230`.
- Evidencia [C]: siempre se envía `idCargoEmpleado: 1` e `idAreaEmpleado: 1`, que en el catálogo son «Enfermero/a Jefe» y «Enfermería». El servidor aplica el cargo siempre que llega.
- Corrección: enviar el cargo y el área que muestra el formulario; si no cambian, no enviarlos.
- Confianza: alta.

**C-05 · Datos · Módulos enteros no se guardan en el servidor**
- Ubicación: `ctx:1616`, `2273`, `2929`, `3060`, `3122`, `3207`, `3255`, `3301`, `3362`, `3409`, `3455`, `3475`, `3556`, `3623`, `3712`.
- Evidencia [C]: **15 acciones** solo escriben en el navegador: movimientos, traslados y catálogo de inventario; planes, minutas e ingestas; incidentes y sus cambios de estado; quitar a alguien de un turno; borrar del catálogo de dotación. Casi todas muestran un aviso de éxito. Del incidente solo se envía una nota de bitácora, y su fallo se ignora.
- Consecuencia: otro computador no los ve; borrar los datos del navegador los elimina.
- Corrección: conectar cada acción al servidor. Mientras tanto, avisar en pantalla «Guardado solo en este equipo».
- Confianza: alta.

**C-06 · Retroalimentación · Se anuncia éxito cuando el servidor falla**
- Ubicación: `ctx:2291–2388` (permisos), `2906–2926` (sede), `2178–2192` (turnos), `1648–1709`, `1712–1870` (dotación), `3805–3848` (bitácora).
- Evidencia [E]: con todas las respuestas en error 500, aprobar un permiso mostró «Solicitud de permiso aprobada» y quedó Aprobado.
- Evidencia [C]: los demás casos atrapan el error y siguen. Sincronizar marca «En línea» aunque fallen las consultas, porque cada una absorbe su propio error (`ctx:846–868`).
- Corrección: mostrar éxito solo con respuesta correcta; si falla, conservar lo escrito y ofrecer «Reintentar».
- Confianza: alta.

**C-07 · Prevención de errores · Enter sobre «Cancelar» confirma el borrado**
- Ubicación: `common/SamanyaAlertModal.tsx:32–35`.
- Evidencia [E]: con el foco en «Cancelar», Enter eliminó a un colaborador (de 7 a 6). Además, el foco inicial está en «Eliminar».
- Corrección: quitar el tratamiento global de Enter; foco inicial en «Cancelar» cuando la acción es destructiva.
- Confianza: alta.

**C-08 · Seguridad · Claves publicadas en git**
- Ubicación: `.env`, versionado desde los commits `7c0bfa6` y `05276bf`. También está versionado `docs_assets/gdrive/console_credentials.jpg` (no lo abrí).
- Evidencia [C]: contiene usuario y clave de la base, clave del wallet, dos secretos de sesión y la clave de OpenRouter. No se copian aquí los valores. La variable `VITE_OPENROUTER_API_KEY` puede terminar dentro del código que descarga el navegador si se usa.
- Corrección: **cambiar todas las claves**, sacar `.env` de git, añadirlo a `.gitignore` y limpiar el historial. Borrar el archivo sin cambiar las claves no basta.
- Confianza: alta.

**C-09 · Seguridad · La API no comprueba la sesión**
- Ubicación: `api/index.py:28`, `187` y `~630–647`.
- Evidencia [C]: la ruta `/api/{pkg}/{proc}` ejecuta el procedimiento recibido sin leer la cabecera de autorización. El token es texto predecible (`samanya-token-id-fecha`) y se aceptan peticiones desde cualquier sitio. `/api/chat` y `/api/drive/foto/{id}` tampoco piden sesión.
- Consecuencia: quien conozca la dirección podría leer o modificar historias clínicas.
- Corrección: token firmado, verificación en cada petición, lista de procedimientos permitidos por rol y origen restringido.
- Confianza: alta en el código; **no se probó contra el servidor publicado**.

**C-10 · Privacidad · Al cerrar sesión quedan los datos en el equipo**
- Ubicación: `ctx:1148–1157`.
- Evidencia [E]: tras «Salir» siguen en el navegador 20 grupos de datos: residentes, acudientes, incidentes, planes nutricionales, permisos y más.
- Corrección: borrar todas las claves `samanya_admin_*` al salir y no guardar datos clínicos en el navegador.
- Confianza: alta.

**C-11 · Datos · Valores clínicos y consentimiento vienen rellenos**
- Ubicación: `modals/FichaTecnicaIngresoModal.tsx:138–148,178,1798`; `modals/RegisterResidentModal.tsx:177,456,520`.
- Evidencia [C]: la valoración abre con 120/80, pulso 72, 36.5°, SpO₂ 95, 65 kg, 162 cm y glucometría 98. **La glucometría no tiene campo visible**, así que se guarda sin que nadie pueda verla ni corregirla. La aceptación de términos viene marcada. Sin fecha de nacimiento se guarda 1945-01-01. En el alta vienen elegidos O+ y Sanitas EPS [E].
- Corrección: dejar todo vacío, con «Seleccione…»; consentimiento sin marcar; añadir el campo de glucometría; exigir fecha de nacimiento.
- Confianza: alta.

**C-12 · Datos · La identidad del administrador se mezcla con la del personal**
- Ubicación: `ctx:1026–1099`, `1188–1213`, `2692–2717`; `views/WorkersView.tsx:108,234`.
- Evidencia [E]: al entrar como «Persona Prueba», el colaborador 1, «Orlando Arturo Valverde», pasó a llamarse «Persona Prueba».
- Evidencia [C]: guardar el perfil cambia nombre, correo y teléfono de **todas** las personas del área Administrativo en pantalla. Al revés, editar a cualquier administrativo actualiza la cuenta de quien tiene la sesión abierta y lo envía al servidor.
- Corrección: relacionar solo por `idUsuario`; quitar las condiciones `id === 1` y `area === 'Administrativo'`.
- Confianza: alta.

### 3.2 Altos (21)

| ID | Categoría | Ubicación | Evidencia | Regla violada | Corrección | Conf. |
|---|---|---|---|---|---|---|
| A-01 | Regla de negocio | `views/ShiftsView.tsx:822,876,1368` | [C] Se asigna y se quita personal sin mirar si el turno está Finalizado | Turno cerrado nunca se edita | Ocultar esas acciones en turnos finalizados y bloquearlas también en `ctx:2090,2273` | Alta |
| A-02 | Regla de negocio | `modals/EditResidentModal.tsx:196,1134` | [C] Borra cualquier documento, sin límite de tiempo ni confirmación | Documentos: solo 24 h y con confirmación | Mostrar «Eliminar» solo hasta 24 h después de la subida; pedir confirmación | Alta |
| A-03 | Regla de negocio | Toda la web | [C] No existe aviso de las 6:00 p. m. por turnos de mañana sin equipo (búsqueda en todo `src`) | Aviso obligatorio | Añadirlo al Resumen y a las notificaciones | Alta |
| A-04 | Privacidad | `ctx:1520,2504,3678,3830` | [C] Toda nota e incidente se crea con `visibleAcudiente: true`, sin opción. No se envía al servidor en el alta de la nota | Control del usuario | Añadir «Visible para la familia» con valor definido por Dani (P-03) | Alta |
| A-05 | Datos | `ctx:2098` | [C] Asignar a un turno envía siempre la fecha de **hoy**, aunque el turno sea de otro día | Exactitud | Enviar `turno.fecha` | Alta |
| A-06 | Datos | 30 usos: 15 en ventanas, 4 en pantallas y 11 en `ctx` | [C] «Hoy» se calcula en UTC. Desde las 7:00 p. m. de Bogotá ya marca mañana | AGENTS.md, regla de fechas | Usar `obtenerFechaBogota()`, que ya existe en `ctx:40` | Alta |
| A-07 | Retroalimentación | `modals/EditSedeModal.tsx:99`, `EditResidentModal.tsx:284`, `EditFamilyModal.tsx:104,126`, `EditWorkerModal.tsx:145` | [E] En sede: guarda bien y enseguida pregunta «¿Salir sin guardar?… los cambios no se guardarán». [C] en las otras tres | Estado del sistema visible | Al guardar, cerrar directamente sin pasar por `handleClose` | Alta |
| A-08 | Datos clínicos | `views/AlimentacionView.tsx:710–735` y vistas de tarjeta y lista | [E] Residente sin evaluar aparece con «200 ml» y «BUENA». [C] La tarjeta muestra 100 % | Exactitud | Mostrar «Sin evaluar» hasta que haya registro | Alta |
| A-09 | Datos clínicos | `ctx:3556–3612` | [C] «Precargar» crea para cada residente un registro de 100 %, 250 ml y tolerancia BUENA, firmado por el usuario | Exactitud | Crear solo la lista de asistentes, sin porcentaje ni líquidos | Alta |
| A-10 | Datos | `modals/RegisterFamilyModal.tsx:29–30,64–80`; `ctx:1474–1475,1894–1895,1962–1963` | [C] «Autorizado para retirar al residente» y «Responsable de pagos» no se envían; se guarda siempre «sí» en ambos | Exactitud y seguridad del residente | Enviar el valor elegido; dejarlas sin marcar al abrir | Alta |
| A-11 | Datos | `modals/EditResidentModal.tsx:263`, `modals/RegisterResidentModal.tsx:431–443` | [C] Si la subida falla, el documento queda como enlace temporal y se pierde sin aviso | Prevención de errores | Avisar y dejar reintentar | Alta |
| A-12 | Datos | `ctx:2906–2916` | [C] Los interruptores de Inventario, Costos y Alimentación, y la ciudad, no se envían. Vuelven a su valor anterior al recargar | Persistencia | Incluirlos en el envío | Alta |
| A-13 | Accesibilidad | 35 ventanas; solo `SamanyaAlertModal` y `RegisterIncidentModal` tienen `role="dialog"` | [E] En Editar sede, Esc no cierra, el clic fuera no cierra y el foco queda detrás de la ventana | WCAG 2.4.3, 4.1.2; corrección previa 7 | Un componente de ventana único con foco atrapado, Esc, clic fuera y devolución del foco | Alta |
| A-14 | Accesibilidad | 455 `<label>`, 3 con `htmlFor` | [C] Casi ninguna etiqueta está unida a su campo | WCAG 1.3.1, 3.3.2 | Añadir `id` y `htmlFor` en todos | Alta |
| A-15 | Accesibilidad | 49 botones | [C] Sin nombre para lector de pantalla: casi todas las X e interruptores (`EditSedeModal.tsx:255,293,332`) | WCAG 4.1.2 | `aria-label`; en interruptores, además, `role="switch"` y `aria-checked` | Alta |
| A-16 | Contraste | `--color-primary`: 114 usos como texto y 24 como fondo | [E] #068591 con blanco = **4,40:1** (mínimo 4,5). Sobre #F7F7F8 = 4,11 | WCAG 1.4.3 | Texto y fondos con texto: usar `primary-dark` #075158. El color de marca queda para íconos grandes y bordes | Alta |
| A-17 | Contraste | `--color-accent`: 143 usos (texto e íconos) | [E] #C68A3D sobre blanco = **2,96:1**; sobre #EFE8DF = 2,43. Bitácora: «Activo» sobre la franja verde = **1,53:1** | WCAG 1.4.3 | Usar `accent-strong` en texto; en la franja, etiqueta con fondo claro sólido | Alta |
| A-18 | Legibilidad | 283 usos menores de 11px; 1.929 de 2.251 miden 12px o menos | [E] Alimentación: 86 textos de 10px; Turnos: 11 de 9px | Cuerpo ≥16px, ningún texto <11px | Escala 14, 16, 18, 20 y 24, con 12 solo en datos secundarios (ver P-06) | Alta |
| A-19 | Objetivos | 3 a 47 controles por pantalla | [E] Por debajo de 44px: Turnos 47 de 48, Alimentación 45 de 45, Acudientes 24 de 26. Por debajo de 24px: Turnos 35, Alimentación 27 | ≥44×44px | Alto mínimo de 44px en botones, campos y porcentajes | Alta |
| A-20 | Adaptación | `layout/AdminHeader.tsx` | [E] En 375px el encabezado mide 563px: «Nuevo Registro», perfil y «Salir» quedan fuera. En 1280px el buscador se reduce a dos letras | WCAG 1.4.10 | En móvil: sede y «+» visibles, lo demás en un menú. En escritorio, ancho mínimo para el buscador | Alta |
| A-21 | Teclado | `views/DashboardView.tsx:196,231,255,277`, días de `ShiftsView.tsx`, `layout/AdminHeader.tsx` | [C] 20 elementos con clic no se alcanzan con teclado; el detalle de personal del calendario solo sale con ratón | WCAG 2.1.1 | Convertirlos en `<button>` | Alta |

### 3.3 Medios (20)

| ID | Categoría | Ubicación | Evidencia | Corrección | Conf. |
|---|---|---|---|---|---|
| M-01 | Datos | `views/DashboardView.tsx:34` | [C] Si la sede no tiene turno activo, muestra `turnos[0]`, que puede ser de otra sede, con «En servicio activo» | Mostrar «No hay turno activo» | Alta |
| M-02 | Datos | `layout/AdminSidebar.tsx:41`, `DashboardView.tsx:36`, `LeavesView.tsx` | [C] Los permisos pendientes suman todas las sedes | Filtrar por la sede activa, como los incidentes | Alta |
| M-03 | Selección | `RegisterIncidentModal.tsx:83`, `SolicitarDotacionModal.tsx:68`, `PrescribirPlanNutricionalModal.tsx:61,96`, `RegisterFamilyModal.tsx:25` | [C] Viene elegido el primer residente: es fácil registrar una caída o una dieta a la persona equivocada | Empezar en «Seleccione un residente» y usar selector con buscador | Alta |
| M-04 | Datos | `InventoryView.tsx:1439–1440,1795–1796`, `ResidentInventoryModals.tsx:56–57` | [C] Lotes y vencimientos inventados. En traslados se envían `LOT-TRAS-01` y `2026-10-30` **sin mostrarlos** | Campos vacíos y visibles | Alta |
| M-05 | Datos | `views/InventoryView.tsx` (`ModalRegistrarMovimiento`); `ctx:2956` | [C] Una salida mayor al saldo se acepta: el saldo queda en 0 y el movimiento registra la cantidad completa | Limitar a lo disponible, como en Dispensar | Alta |
| M-06 | Copy | `InventoryView.tsx:1745` | [C] El botón dice «Confirmar Ingreso» y «ingresarán al stock» también en salidas y mermas | Cambiar el texto según el tipo de movimiento | Alta |
| M-07 | Confirmación | `WorkersView.tsx:355,496,680`; `ShiftsView.tsx:822,1368`; `EditResidentModal.tsx:924`; `ProgramarMinutaModal.tsx:127` | [C] Inactivar, quitar de turno, borrar medicamento y borrar plato se ejecutan sin preguntar | Usar la confirmación propia que ya existe | Alta |
| M-08 | Prevención de errores | `RegisterIncidentModal.tsx`, `RegisterLeaveModal.tsx`, `ProgramarTurnosModal.tsx`, modales de Inventario y Alimentación | [C] Se cierran sin avisar de cambios sin guardar. En Registrar acudiente (434) y colaborador (379), «Cancelar» salta el aviso; la X no | Aplicar `useUnsavedClose` a todos los formularios | Alta |
| M-09 | Datos | `modals/RegisterWorkerModal.tsx:64` | [C] La foto se sube con un número de usuario al azar: puede quedar asociada a otra persona | Subirla después de crear al colaborador | Alta |
| M-10 | Datos | `GestionDotacionModal.tsx:33,110–114` | [C] El ciclo en días o semanas se guarda vacío; la unidad elegida no se guarda | Guardar cantidad y unidad | Alta |
| M-11 | Estado vacío | `views/LeavesView.tsx` | [C] Si el filtro no encuentra nada, la lista queda en blanco sin mensaje | «No hay permisos con ese filtro» y botón para limpiar | Alta |
| M-12 | Accesibilidad | 64 campos con `outline-none` y sin reemplazo; 0 `focus-visible` | [C] No se ve dónde está el foco | Anillo de foco único de 2px | Alta |
| M-13 | Accesibilidad | Toda la web | [C] 0 reglas para `prefers-reduced-motion` | Regla global en `theme.css` | Alta |
| M-14 | Estructura | Tablas (0 `scope`) y encabezados | [E] Las 9 pantallas no tienen H1 y 5 saltan de H2 a H4 | Título de pantalla como H1; `scope="col"` en tablas | Alta |
| M-15 | Copy | `AdminHeader.tsx:362`, `LeavesView.tsx:173,185,258,262`, `RegisterLeaveModal.tsx:155,157,373`, `LeaveAttachmentModal.tsx:116,183`, `AlimentacionView.tsx:~347,383` | [C] Lenguaje técnico visible: «SMY_ARCHIVOS», «Depurar caché local», «modo local», «Feature Flag», «Multisede Activo», rutas de carpetas (`_DOC` es inventada) | Textos de uso: «Actualizar datos», «Soporte adjunto», «Módulo desactivado» | Alta |
| M-16 | Tipografía | `index.html:11` | [C] Work Sans se carga solo en 400 y 500, pero hay 1.680 usos de negrita o seminegrita. [E] Se ve emborronada en botones | Cargar 600 y 700, y Plus Jakarta 800, como pide `estilos.txt` | Alta |
| M-17 | Idioma | Formularios con validación del navegador | [E] El error salió en inglés: «Value must be greater than or equal to 5», y fechas `mm/dd/yyyy`. Depende del idioma del navegador | Validación propia junto al campo, en español | Media |
| M-18 | Color | `--color-special-hover` (6) y `--color-alert-hover` (1): `ResidentsView.tsx:414,526,650`, `InventoryView.tsx:393`, `ResidentDetailModal.tsx:357`, `ImprimirConstanciaInventarioModal.tsx:141`, `ResidentInventoryTabContent.tsx:253` | [C] Los tokens no existen: el botón no reacciona al pasar el ratón | Definirlos en `theme.css` | Alta |
| M-19 | Color | `views/ShiftsView.tsx` | [E] Mañana usa el tono de «pendiente» y Tarde y Noche son casi iguales. [C] «24 Horas» usa el color de alerta | Colores de categoría propios; los de estado solo para estados | Alta |
| M-20 | Retroalimentación | `EditWorkerModal.tsx`, `RegisterWorkerModal.tsx` | [C] Si guardar un colaborador falla, el motivo solo va a la consola | Mensaje junto al botón y conservar lo escrito | Media |

### 3.4 Bajos (13)

| ID | Ubicación | Evidencia | Corrección | Conf. |
|---|---|---|---|---|
| B-01 | `ShiftsView.tsx:834,972,1083,1508`, `ClinicalSupervisionView.tsx:891,1285`, `RegisterIncidentModal.tsx:412`, `ImprimirSolicitudDotacionModal.tsx:73,93`, `ctx:1618` | [C] 10 restos invisibles de emojis delante de textos | Borrarlos | Alta |
| B-02 | 26 archivos | [C] 155 `uppercase` y 69 con espaciado ancho | Mayúscula inicial | Alta |
| B-03 | `AdminHeader.tsx`, Bitácora, Inventario | [C] 16 flechas «→» escritas como texto | Ícono o nada | Alta |
| B-04 | Toda la web | [C] 65 plurales «(s)» y 36 «&» en textos | «1 turno / 2 turnos»; «y» | Alta |
| B-05 | `ctx:859` | [C] «Sincronización completa completa exitosa» | «Datos actualizados» | Alta |
| B-06 | `src/components/chat/SamanyaAiChat.tsx` (362 líneas), `aiService.ts` (267), `seedData.ts` (2.094) | [C] Nadie los importa | Decidir con P-09 | Alta |
| B-07 | `FichaTecnicaIngresoModal.tsx:117–122,1965` | [C] La ventana de red familiar nunca se puede abrir; tres textos se guardan sin campo visible | Decidir con P-08; no borrar | Alta |
| B-08 | Varios | [C] ~180 imports de íconos sin uso y 70 `console.*` | Limpiar | Media |
| B-09 | `InventoryView.tsx:1903` | [C] Código de artículo al azar entre 100 y 999: puede repetirse | Generarlo en el servidor | Alta |
| B-10 | `avatarUtils.ts:62` y plantillas de impresión | [C] Georgia, Segoe UI y Helvetica; tamaños de 8pt | Fuentes de marca; mínimo 10pt | Alta |
| B-11 | `theme.css` | [C] Variables definidas dos veces y nombres heredados (`--forest`, `--ochre`) | Una sola definición | Alta |
| B-12 | `LoginView.tsx` | [C] «En línea» fijo, sin comprobarlo; «Acceso no autorizado» para cualquier error | Comprobar conexión; título según el error | Alta |
| B-13 | `views/ClinicalSupervisionView.tsx` | [E] Con Bitácora abierta se vieron «Turnos» y «Bitácora» resaltados a la vez en la captura. Puede ser la transición | Revisar | Baja |

---

## 4. Información y campos

No se propone quitar ningún campo.

| ID | Sev. | Qué pasa | Evidencia | Corrección |
|---|---|---|---|---|
| I-01 | Alto | **Opciones distintas entre alta y edición.** Turno habitual: 07–15 y 21–07 frente a 06–14 y 22–06. Pasaporte: `PA` frente a `PAS`. TI solo existe al editar residente | `RegisterWorkerModal.tsx:366–368`, `EditWorkerModal.tsx:420–422`, `RegisterFamilyModal.tsx:230`, `EditFamilyModal.tsx:273` | Una sola lista compartida (P-04) |
| I-02 | Alto | **Documento mal clasificado.** Alta de residente: todo lo que no es CC o CE se envía como 3. Edición: todo lo que no es CC se envía como 2 | `ctx:1389,1923,2446,2643,2755` | Tabla única de equivalencias |
| I-03 | Alto | **Categorías de bitácora incompatibles** entre la pantalla Bitácora y la ficha del residente | `ClinicalSupervisionView.tsx:763–768`, `ResidentDetailModal.tsx:190–194,709–713` | Lista única (P-05) |
| I-04 | Alto | **La categoría de la nota no se envía al servidor**, solo el texto | `ctx:3807–3811` | Incluirla en el envío |
| I-05 | Medio | Parentesco: «Apoderado Legal» frente a «Tutor / Apoderado»; en el alta solo se reconoce «Tutor Legal», así que cae en «Otro Familiar» | `RegisterResidentModal.tsx:1285`, `RegisterFamilyModal.tsx:371`, `ctx:1409` | Usar los nombres del catálogo |
| I-06 | Medio | Admisión ofrece «Egresado / Alta» como estado de ingreso | `RegisterResidentModal.tsx:957` | Confirmar con Dani (P-10) |
| I-07 | Medio | Si la dirección del acudiente queda vacía se guarda la de la sede | `RegisterFamilyModal.tsx:71`, `ctx:1464` | Guardar vacío |
| I-08 | Medio | Colaboradores: contrato, EPS y ARL fijos («Término Indefinido», «Sanitas EPS», «Sura ARL»); ingreso 2023-01-15 si falta | `ctx:677–680` | Dato real o «Sin registrar» |
| I-09 | Medio | Código de expediente fijo en el año 2025 y calculado con el número de residentes cargados | `ctx:1385` | Que lo asigne el servidor |
| I-10 | Medio | Dotación: «Entregar Artículo» no pide cantidad y siempre registra 1 | `modals/ResidentDetailModal.tsx:~1634` | Añadir el campo cantidad |
| I-11 | Medio | Alimentación ignora a residentes «En Observación» y «Hospitalizado»: el primero come, pero no aparece | `AlimentacionView.tsx:122` | Incluir «En Observación» (confirmar) |
| I-12 | Bajo | Signos vitales sin límites; hora del incidente como texto libre; teléfonos sin teclado numérico | `FichaTecnicaIngresoModal.tsx`, `RegisterIncidentModal.tsx` | `min` y `max`, `type="time"`, `type="tel"` |
| I-13 | Bajo | Fechas en formato 2026-12-13 en varias vistas | Turnos, Permisos, Alimentación, Ficha | «13 dic 2026» |

**Terminología: términos que compiten (textos visibles contados)**

| Concepto | Términos encontrados | Propuesta |
|---|---|---|
| Persona cuidada | Residente 55, Paciente 5, Comensal 3 | Residente |
| Familia | Acudiente 39, Familiar 27, además de Responsable y Contacto | Uno solo (P-07) |
| Personal | Colaborador 15, Talento 9, Cuidador 3, Trabajador 2 | Colaborador; «Cuidador» solo como cargo |
| Historia | Expediente 9, Ficha 8, además de Valoración | Ficha |
| Ingreso | Admisión 12, Admitir 2, Registrar Residente | Admitir residente. Hoy el botón «Admitir Residente» abre «Registrar Residente» |
| Trato | Usted ~77, tú ~24 | Uno solo (P-07) |

---

## 5. Verificación de las 10 correcciones previas

| # | Corrección declarada | Resultado | Evidencia |
|---|---|---|---|
| 1 | Etiquetas de un solo tamaño y sin borde; ningún texto <11px | **No aplicada** | 60 variantes, 88 con borde, 283 textos <11px |
| 2 | Sin texto descriptivo bajo botones y títulos | **Parcial** | Los botones están limpios. Quedan descripciones en Bitácora (3), Login, Turnos, Incidentes, Editar sede (3), KPIs del Resumen y Alimentación |
| 3 | Cajas planas sin borde | **No aplicada** | 259 de 287 cajas con borde |
| 4 | Nada con el mismo tono que su contenedor | **Aplicada en las 9 pantallas** | Medido en ejecución: 1 caso en total, «Ver Expediente» en Bitácora. No medido dentro de las ventanas |
| 5 | Encabezado secundario con flecha y título | **Parcial** | Ficha y Registrar Residente coinciden. En la Ficha, «Cerrar Ficha» duplica la flecha |
| 6 | Filtro segmentado único con indicador animado | **No aplicada** | 0 indicadores animados; ViewModeSelector convive con versiones hechas a mano en 5 módulos |
| 7 | Ventanas con la estructura definida | **No aplicada** | 13 fondos, 11 botones X, Esc solo en 1 ventana, foco no atrapado |
| 8 | Sin emojis, mayúsculas ni colores fuera del tema | **Parcial** | 0 emojis visibles, pero 10 restos; 155 mayúsculas; 76 colores a mano; 2 tokens inexistentes |
| 9 | Sin textos ni datos repetidos | **Parcial** | Habitación o cama junto al nombre en 16 archivos; «Nuevo Artículo» y «Solicitar Traslado» dos veces; soporte de permiso tres veces |
| 10 | Código sin uso eliminado | **No aplicada** | 3 archivos sin uso (2.723 líneas), ~180 imports y una ventana inaccesible |

---

## 6. Preguntas para Dani

1. **P-01.** El prompt traía `[PEGAR AQUÍ EL PROMPT DE DISEÑO]` sin rellenar. ¿Puedes pegarlo? Sin él no puedo validar el orden de bloques ni los valores exactos de ventana y segmentado.
2. **P-02.** Acudientes tiene botones de WhatsApp y Llamar (siempre con prefijo 57). ¿Son compatibles con «no hay mensajería»?
3. **P-03.** ¿Las notas e incidentes deben verse por defecto en el portal de la familia?
4. **P-04.** ¿Cuál es el horario oficial: 07–15 / 14–22 / 21–07 o 06–14 / 14–22 / 22–06?
5. **P-05.** ¿Cuál es la lista definitiva de categorías de bitácora?
6. **P-06.** ¿Qué tamaño mínimo aceptas en tablas densas: 12 o 14px?
7. **P-07.** ¿«Acudiente» o «Familiar»? ¿«Usted» o «tú»?
8. **P-08.** ¿La red familiar de la Ficha se retiró a propósito o debe volver a poderse abrir?
9. **P-09.** ¿Se eliminan el chat de IA y los datos de ejemplo, o se conservan para demostraciones?
10. **P-10.** ¿Se puede admitir a alguien ya «Egresado»?
11. **P-11.** ¿Un administrador puede eliminar documentos después de 24 h?
12. **P-12.** ¿La web es solo para administradores? El prompt habla de un único inicio de sesión para todos los roles; hoy rechaza a los demás.
13. **P-13.** Fondo alterno: ¿#EFECE6 (`estilos.txt`) o #EAE8DF (`theme.css`)? ¿Habrá modo oscuro?

---

## 7. Lo que está bien y no se debe tocar

- El proyecto compila sin errores de tipos.
- Una sola librería de íconos y ningún color por defecto de Tailwind.
- Los avisos nativos del navegador están reemplazados por la ventana propia (`ctx:1321`). Los 18 `alert(` del código no muestran la ventana nativa.
- Los filtros se conservan al cambiar de pantalla.
- La confirmación propia y el aviso de cambios sin guardar son buenos patrones; falta extenderlos.
- Ninguna de las 9 pantallas desborda su contenido en 375px; el problema es el encabezado.
- Dispensar insumos limita la cantidad al saldo y muestra el saldo resultante.
- Los títulos de las 9 pantallas coinciden con el menú.

---

## 8. Lo que no se verificó y por qué

| Qué | Motivo |
|---|---|
| Documento de diseño | No estaba pegado. Usé `estilos.txt`, `theme.css`, la guía de criterios del repositorio y las reglas del prompt |
| Coherencia con la app móvil | El proyecto móvil no está en el repositorio |
| Vistas de Trabajador y Familiar | La web solo tiene el rol Administrador |
| Base de datos y servidor publicados | No me conecté a producción ni usé sus claves. Todo lo del servidor es lectura de código |
| Subida real de archivos, fotos y PDF | Requieren Google Drive |
| Contraste y tamaños dentro de cada ventana | Medí las 9 pantallas, la Ficha, Registrar Residente y Login. El resto de ventanas, por código |
| Lector de pantalla y zoom al 200 % | No los probé. El ancho de 375px es una aproximación al zoom |
| Safari, Firefox y dispositivos reales | Solo se usó el navegador integrado |
| Conteos por búsqueda de texto | Son exactos para el patrón buscado, pero pueden incluir algún caso que no sea, por ejemplo, una etiqueta |

---

## 9. Plan de corrección

| Orden | IDs | Riesgo | Nota |
|---|---|---|---|
| 0. Hoy, fuera de la interfaz | C-08, C-09 | Alto si se espera | Cambiar claves es decisión y acción de quien administra las cuentas |
| 1. Arreglos pequeños y urgentes | C-02, C-07, C-10, A-05, A-07 | Bajo | Pocos cambios de línea |
| 2. Datos verdaderos | C-01, C-03, C-04, C-11, C-12, A-06, A-08, A-09, A-10, I-02, I-04, I-08 | Medio | Probar con una base de pruebas. Puede requerir que el censo devuelva más campos |
| 3. Guardado honesto | C-05, C-06, A-11, A-12, M-20 | **Alto** | C-05 necesita trabajo en la base de datos y sigue las reglas de AGENTS.md |
| 4. Reglas de negocio | A-01, A-02, A-03, A-04, M-03, M-07 | Medio | Responder antes P-03 y P-11 |
| 5. Base visual y accesible | A-13 a A-21, M-12 a M-14, M-16, M-18 | Medio | Crear primero ventana, etiqueta, segmentado y botón únicos; luego reemplazar |
| 6. Textos y listas | M-06, M-15, M-17, I-01, I-03, I-05, B-01 a B-05 | Bajo | Responder antes P-04, P-05 y P-07 |
| 7. Resto | M-01, M-02, M-04, M-05, M-08 a M-11, M-19, I-06, I-07, I-09 a I-13, B-06 a B-13 | Bajo | B-06 y B-07 dependen de P-08 y P-09 |

No se ha aplicado nada. El MODO B empieza cuando Dani diga «aplica» e indique los IDs.
