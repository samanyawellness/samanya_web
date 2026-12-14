# Registro de cambios: web_v2_sin_revisar

**Estado: SIN REVISAR.** Rama `web_v2_sin_revisar`, creada desde `main` (`b4b8f7f`). Cambios sin commit.
Primera tanda: C-02, C-07, C-10, A-05 y A-07. Segunda tanda: consistencia con la app móvil, más abajo. Tercera tanda: rediseño visual, al final.

| ID | Estado | Resultado |
|---|---|---|
| C-02 | Corregido | Registrar Acudiente y Registrar Colaborador abren, guardan y cierran |
| C-07 | Corregido | Enter sobre «Cancelar» ya no borra |
| C-10 | **Parcial** | Se borran residentes, acudientes, colaboradores y catálogo de dotación; el resto sigue en el navegador |
| A-05 | Corregido | La asignación se envía con la fecha del turno |
| A-07 | Corregido | Guardar o eliminar ya no pregunta «¿Salir sin guardar?» |

## Cambios por hallazgo

### C-02 · Registrar Acudiente y Registrar Colaborador rompían la aplicación
- **Archivos:** `RegisterFamilyModal.tsx`, `RegisterWorkerModal.tsx`, `main.tsx`, `ErrorBoundary.tsx` (nuevo).
- **Cambio:** los hooks se ejecutan antes del `return null`. Tras guardar se reinicia el aviso de cambios pendientes. Se añadió la pantalla general de error prevista en el informe: «No pudimos mostrar esta pantalla», con botón para recargar.
- **Prueba:** ambos formularios abren; la X con cambios pregunta; guardar cierra; al reabrir y cerrar sin cambios no pregunta. La pantalla de error se comprobó provocando un fallo.
- **Límite:** si el fallo lo causa un dato dañado guardado en el navegador, recargar no lo arregla.

### C-07 · Enter confirmaba aunque el foco estuviera en «Cancelar»
- **Archivo:** `SamanyaAlertModal.tsx`.
- **Cambio:** se quitó el atajo global de Enter. En las confirmaciones destructivas el foco empieza en «Cancelar»; en las demás ventanas, en el botón principal.
- **Prueba (Eliminar colaborador):** Enter en «Cancelar», 8 → 8; Enter en «Eliminar», 8 → 7; Esc cierra sin borrar. En un aviso normal, Enter sigue aceptando.

### C-10 · Al salir quedaban datos en el equipo (PARCIAL)
- **Archivo:** `AdminContext.tsx`.
- **Cambio:** al salir se vacían, en memoria y en el navegador, residentes, acudientes, colaboradores y catálogo de dotación. El servidor los devuelve al volver a entrar. Una respuesta tardía de las cargas generales ya no los vuelve a guardar.
- **Prueba:** tras salir, esas claves quedan como listas vacías (`[]`), igual que la de sedes. Al volver a entrar se recargan 6 residentes; turnos (3) e incidentes (2) se conservan.
- **Lo que NO se borra:** turnos, permisos, incidentes, asignaciones de dotación, inventario y alimentación (15 claves). **Contienen datos personales y de salud.** La web no los vuelve a cargar del servidor, así que borrarlos los haría desaparecer de la aplicación; inventario, alimentación e incidentes ni siquiera se envían (C-05) y se perderían para siempre.
- **Corrección al informe:** clasificó C-10 como «riesgo bajo». Borrarlo todo no lo es mientras C-05 siga abierto.

### A-05 · La asignación se enviaba con la fecha de hoy
- **Archivo:** `AdminContext.tsx`, `asignarTrabajadorATurno`.
- **Cambio:** se envía `turno.fecha`. Si el turno no existe, no se envía nada.
- **Prueba:** turno del 2026-12-20 asignado el 2026-12-13; enviado `fechaTurno: 2026-12-20`.
- **Datos anteriores:** las asignaciones ya guardadas con fecha equivocada no se corrigen.

### A-07 · «¿Salir sin guardar?» después de guardar
- **Archivos:** `EditSedeModal.tsx`, `EditResidentModal.tsx`, `EditFamilyModal.tsx`, `EditWorkerModal.tsx`.
- **Cambio:** tras guardar o eliminar, la ventana se cierra directamente. La X con cambios sin guardar sigue preguntando.
- **Prueba:** guardar en las cuatro ventanas y eliminar un acudiente con cambios pendientes: cierran sin preguntar.

## Regresión

| Comprobación | Antes | Después |
|---|---|---|
| Errores de tipos (`tsc --noEmit`) | 0 | 0 |
| Compilación (`vite build`) | No medida | Correcta |
| `inv.py` (colores, letras, textos, botones) | 257 líneas | Idéntico |
| `inv2.py` | 163 líneas | Idéntico |
| `r4.py` (etiquetas, ventanas, cajas) | 13 líneas | Mismos conteos; solo cambian números de línea |
| Fechas con `toISOString().split` | 40 líneas | 39 (la de A-05) |
| Hooks después de un `return null` | 3 archivos | 1 archivo (ver abajo) |

Pruebas hechas en una copia con servidor simulado y datos de ejemplo, sin Oracle ni credenciales.

## No verificado
- Comportamiento con el servidor y la base de datos reales.
- No se repitieron las medidas visuales por pantalla (contraste y tamaños) de la Ronda 2.
- Graphify no está instalado aquí. Se consultó el grafo existente en `graphify-out`, que no incluye los cambios recientes, y se completó con búsquedas. **El grafo queda sin actualizar.**

## Observado, sin tocar
- `LeaveAttachmentModal.tsx:55` tiene el mismo patrón de hooks que C-02. Hoy no debería fallar, porque la ventana se monta con un permiso ya elegido (deducido del código, no probado).
- `package-lock.json`: el cambio viene de `npm install` y `npm audit fix`, ejecutados por Dani. Aclarado. `npm audit` quedó en 0 vulnerabilidades.
- **Seguridad, hallazgo nuevo (no estaba en el informe):** `api/index.py:160` y `:389`, y `backend/oracle_bridge.py:125` y `:376`, aceptan cuatro contraseñas fijas para **cualquier usuario**, aunque no sea la suya. Puede servir en pruebas; hay que quitarlo antes de publicar.

## Añadido después, a petición de Dani

### Usuarios de prueba en el inicio de sesión
- **Origen:** el selector se quitó en el commit `68248b9` (28 nov 2026), no en esta versión.
- **Archivos:** `LoginView.tsx` y `.env.development.local` (nuevo, ignorado por git).
- **Cambio:** vuelven «Administrador» y «Cuidador». Al elegir uno se rellenan usuario y contraseña; después se pulsa «Ingresar». Cuidador sigue bloqueado porque la web solo admite administradores.
- **Solo en pruebas:** aparece con `npm run dev`. En la versión compilada no queda rastro del selector, los usuarios ni la clave.
- **En otro equipo:** hay que crear `.env.development.local` con `VITE_CLAVE_PRUEBA=...`. Sin él se rellena solo el usuario.
- **Prueba:** hecha con servidor simulado; no se inició sesión en el servidor real.

### C-10
Se mantiene parcial hasta resolver C-05, para no perder registros.

### Abrir la web en otro computador
- **`npm run demo`** (nuevo, `vite.demo.config.ts`): abre la web en `http://localhost:3001` con los datos de `src/data/seedData.ts`. No usa Python, Oracle ni claves. Nada llega al servidor. Por eso `seedData.ts` ya no es un archivo sin uso (B-06).
- **`vite.config.ts`:** busca `python`, `py` o `python3` y usa el primero que funcione. En Windows, `python` puede ser solo el acceso a Microsoft Store.
- **Instalado en este equipo:** `oracledb` y `bcrypt`, que ya estaban en `requirements.txt`.
- **Falta para usar datos reales:** la carpeta `backend/wallet`, que no se sube a git. Hay que copiarla desde el otro computador.
- **Seguridad, ampliación de C-08:** esa llave de Oracle (`api/wallet/`) sí está en el historial de git, y `api/index.py` y `backend/oracle_bridge.py` traen claves de la base escritas en el código. Hay que cambiarlas, no solo borrarlas.

---

## Segunda tanda: consistencia con la app móvil

Autorizada por Dani el 2026-12-13. La web es solo para el dueño o administrador. El móvil es la referencia.
Lo que falta conectar a Oracle está en `adaptacion_base_de_datos.md`.

### Funciones del móvil que faltaban

| ID | Resultado | ¿Guarda en la base? |
|---|---|---|
| W-01 Tareas | Pantalla nueva: crear, asignar, repetir por días, completar y filtrar | No, solo en el equipo |
| W-02 Consentimientos | Pantalla nueva: crear, elegir quién responde, adjuntar y ver respuesta | No, la familia no lo recibe todavía |
| W-03 Signos vitales | Pestaña en la Ficha con registro e historial | No |
| W-04 Gastos y entregas | Pestaña en la Ficha con total por cobrar y pagos | No |
| W-05 Cierre de turno | Resumen con tareas, incidentes y observaciones. Un turno cerrado no se modifica (A-01) | No |
| W-06 Foto del incidente | Campo añadido | No |
| W-07 Horas propias | Entrada y salida de cada persona dentro del turno | No |

### Listas únicas
- **W-08 a W-16:** turnos, incidentes, bitácora, movilidad, dieta, documentos y parentesco salen de `src/data/catalogos.ts`, con los valores del móvil. Los registros anteriores se traducen al leerlos.
- **W-13:** una movilidad desconocida ya no aparece como «Independiente».
- **W-17:** no aplica a la web; es un cambio del móvil.

### Organización

| ID | Cambio |
|---|---|
| O-01 | Resumen: bloque «Requiere tu atención», con lo urgente primero y enlace a cada pantalla |
| O-02 | Editar acudiente: parentesco, salidas, pagos y vincular otro residente |
| O-03, O-04 | Registrar y editar tienen los mismos campos, nombres y orden |
| O-05 | Ficha: pestaña «Hoy» con pendientes, tareas, medicinas, signos y dieta |
| O-06, A-04 | Casilla «Visible para la familia» en notas e incidentes |
| O-07 | Incidentes tiene entrada propia en el menú |
| O-08, M-15 | Fuera de la vista: nombres de tablas, rutas, «Google Drive» y «Multisede Activo» |
| O-09, M-11 | Permisos: un solo bloque de soporte y mensaje cuando el filtro no encuentra nada |
| O-10 | Antes de aprobar un permiso se ven los turnos que quedarían sin esa persona |
| O-11 | Tarjeta de residente: alertas completas primero; medicinas, dotación e insumos en un desplegable |
| O-12 | «Residente» en lugar de «Comensal» |
| O-13, O-14, A-20 | Pestañas en varias filas y encabezado que cabe en 1280 y 375 px |

### Errores corregidos en el camino
- **C-01:** la web ya no inventa EPS, sangre, ARL ni fechas cuando el servidor no las envía. Muestra «Sin dato».
- **A-10:** salidas y pagos se envían con lo marcado. Antes iban siempre autorizados.
- **A-06:** «hoy» se calcula en hora de Bogotá. Antes, desde las 7:00 p. m. la web ya usaba la fecha de mañana. Comprobado a las 7:02 p. m.
- **I-07:** la dirección vacía de un acudiente queda vacía; ya no se llena con la de la sede.
- **M-01:** el Resumen ya no muestra un turno de otra sede como activo.
- **Nuevo:** las notas privadas se perdían al cerrar sesión o cambiar de sede. Ahora se guardan aparte.
- **Nuevo:** la sincronización borraba los cambios del vínculo acudiente–residente. Ahora los respeta.
- **Nuevo:** «Borrar lo guardado en este equipo» actuaba sin preguntar y borraba los incidentes. Ahora pide confirmación y los conserva.
- **Nuevo:** registrar un colaborador sin foto le ponía la foto de otra persona. Ahora usa sus iniciales.
- **Nuevo:** rechazar un permiso sin motivo cerraba el formulario. Ahora avisa y lo mantiene abierto.
- Los avisos del navegador (`alert`) pasaron a la ventana propia de la web.

### Comprobaciones (demo, sin Oracle)

| Comprobación | Resultado |
|---|---|
| Errores de tipos | 0 |
| Compilación | Correcta |
| Las 12 pantallas a 1280 y 375 px | Abren, sin contenido fuera de la pantalla (las tablas anchas se desplazan) |
| Las 7 ventanas de «Nuevo Registro» a 375 px | Abren y caben |
| Registrar residente (6 pasos), acudiente y colaborador nuevos | Correcto |
| Guardar tarea, signos, consentimiento, incidente, cierre, permiso, acudiente, residente y colaborador | Correcto |
| Textos de 11 px o menos (líneas) | 689 antes, 659 ahora |
| Mayúsculas forzadas (líneas) | 155 antes, 152 ahora |
| Datos de ejemplo de tareas o consentimientos en la versión compilada | 0 |

### Sin probar
- Nada se probó con Oracle ni con el servidor real. `pkgln_admision_residente.sql` cambió y **no está compilado**.
- Graphify no está instalado aquí: se consultó el grafo existente y **queda sin actualizar**.

### Sigue abierto del primer informe
No forma parte de esta tanda. Lo más serio: **A-09** («Precargar» en Alimentación crea registros de consumo que nadie midió), **A-08**, **A-02** (borrar documentos sin confirmar), **C-05** y **C-10** parcial, y accesibilidad (A-13 a A-19).

## Tercera tanda: menos color, menú corto y secciones iguales

- **Separador único** (`common/Separador.tsx`, nuevo): la línea subrayada de Inventario se usa en la ficha, editar residente, editar colaborador, Alimentación, Bitácora e Inventario. Si no cabe, se desliza y muestra flechas. Los filtros por estado (Tareas, Incidentes, Consentimientos, Permisos) siguen siendo botones porque filtran una lista; no son secciones.
- **Menú de 12 a 6 opciones** (`layout/useGruposMenu.tsx`, nuevo): Resumen · Residentes (Residentes, Acudientes, Consentimientos) · Cuidado diario (Bitácora, Tareas, Incidentes) · Alimentación · Personal (Turnos, Talento, Permisos) · Inventario. No se eliminó ninguna pantalla. El número del menú suma lo pendiente, no el total.
- **Requiere tu atención:** agrupa por tipo, lo urgente primero, tres a la vista y «Ver N más». Los nombres se resumen («Ana, Luis y 3 más»). La lista de incidentes del Resumen muestra tres.
- **Color:** verde = acción o sección abierta; rojo = urgente; ámbar = pendiente; lo demás es neutro. Al pasar el mouse, el borde es verde. Los iconos toman el color de su texto. Los turnos ya no tienen un color por horario: el punto rojo avisa que falta personal.
- **Tablas:** encabezado claro en todas. Letra mínima de 12 px en las pantallas y ventanas (no en los formatos de impresión).
- **Inventario:** sin icono de alerta en «Stock bajo», sin iconos en Bodega, «Disponible» del tamaño de la tabla, residente sin etiqueta amarilla en Movimientos. Se quitó «Stock Crítico», que repetía la columna Estado.
- **Textos quitados:** subtítulos y ayudas que repetían el título. Quedan los que explican una consecuencia o un requisito.
- **Aviso de datos locales:** ahora es una línea gris: «Se guarda solo en este equipo.»
- **Sin tocar:** `EditSedeModal.tsx` y los formatos de impresión en esta tanda. Tampoco servidor, base de datos ni reglas de negocio.
- **Prueba (demo, 1280 y 375 px):** todas las pantallas del menú y todas las pestañas de la ficha, editar residente y editar colaborador, sin texto de bajo contraste ni contenido fuera de la pantalla. No probado con Oracle.
