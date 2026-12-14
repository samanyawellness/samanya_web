# Hallazgos por ronda: auditoría de la web de Samanya

Registro de trabajo. El informe ordenado, con evidencia y correcciones, está en [informe_auditoria_web.md](informe_auditoria_web.md). Los IDs son los mismos.

Nota: el prompt pedía guardar este archivo al cerrar cada ronda. Lo escribí completo al final, no ronda a ronda.

---

## Ronda 0. Mapa

**Rol:** la web solo admite Administrador (`AdminContext.tsx:1101`). Trabajador y Familiar no tienen vistas.
**Navegación:** sin rutas; cambia según `activeTab`. El botón atrás del navegador no vuelve a la pantalla anterior y no se puede compartir el enlace de una pantalla.

| Pantalla | Archivo | Subpestañas |
|---|---|---|
| Iniciar sesión | LoginView | — |
| Resumen | DashboardView | — |
| Residentes | ResidentsView | — |
| Acudientes | FamilyMembersView | — |
| Talento | WorkersView | — |
| Turnos | ShiftsView | Calendario (mes, día, agenda) y tarjetas |
| Permisos | LeavesView | — |
| Bitácora | ClinicalSupervisionView | Por paciente, historial, incidentes |
| Inventario | InventoryView | 4, según la sede |
| Alimentación | AlimentacionView | Comedor, planes, minuta; según la sede |

**Pantallas completas con flecha:** Ficha del Residente (8 pestañas) y Registrar Residente (6 pasos).
**Ventanas:** 25 archivos en `components/modals`, más 5 dentro de InventoryView.
**Compartidos:** AdminHeader, AdminSidebar, ResidentAvatar, PaginadorTabla, SearchableFilterInput, SearchableSelectFilter, ViewModeSelector, ToastNotification, SamanyaAlertModal, AdminResetPasswordPanel.
**Fuentes de reglas:** `estilos.txt`, `src/theme.css`, `.agents/skills/criterios-diseno-interfaces/SKILL.md` y las secciones 7 a 10 del prompt. Falta el documento de diseño.

---

## Ronda 1. Inventario automático

Conteos sobre los `.tsx` de interfaz, sin contexto ni datos.

| Medida | Resultado | ID |
|---|---|---|
| Colores a mano | 348 usos, 76 distintos | correcciones 8 |
| Tokens inexistentes | 7 usos de 2 tokens | M-18 |
| Tamaños de texto | 14; 283 usos <11px (10px: 260, 9px: 22, 8px: 1) | A-18 |
| Mayúsculas forzadas | 155 en 26 archivos | B-02 |
| Etiquetas | 215 usos, 60 variantes, 88 con borde | correcciones 1 |
| Cajas | 287, de ellas 259 con borde | correcciones 3 |
| Fondos de ventana | 35 usos, 13 variantes | A-13 |
| Botones X | 48 usos, 11 variantes | A-13 |
| Botones | 452; 49 sin nombre accesible | A-15 |
| Etiquetas de campo | ~455; 3 unidas a su campo | A-14 |
| `outline-none` | 275; 64 sin reemplazo | M-12 |
| `scope` en tablas | 0 | M-14 |
| Movimiento reducido | 0 reglas | M-13 |
| Fecha en UTC | 30 usos, sin contar datos de ejemplo | A-06 |
| Plurales «(s)», «&», «→» | 65, 36, 16 | B-03, B-04 |
| Restos de emoji | 9 en interfaz y 1 en contexto | B-01 |
| Archivos sin uso | 3 (2.723 líneas) | B-06 |

---

## Ronda 2. Medición y ficha por pantalla

Medido en ejecución, a 1280×800, en el contenido principal.

| Pantalla | Textos | <11px | Contraste insuficiente | Controles <44px | Controles <24px | Encabezados |
|---|---|---|---|---|---|---|
| Resumen | 47 | 0 | 4 | 3 de 3 | 1 | H2, H3 |
| Residentes | 134 | 9 | 0 | 20 de 25 | 5 | H2, H4 |
| Acudientes | 105 | 13 | 10 | 24 de 26 | 5 | H2, H4 |
| Talento | 146 | 7 | 0 | 16 de 26 | 0 | H2, H4 |
| Turnos | 104 | **45** | **37** | 47 de 48 | **35** | H2, H3 |
| Permisos | 47 | 4 | 10 | 9 de 10 | 1 | H2, H4 |
| Bitácora | 103 | 18 | 13 | 15 de 22 | 0 | H2, H4, H3, H4, H5 |
| Inventario | 148 | 39 | 15 | 12 de 23 | 0 | H2 |
| Alimentación | 182 | **86** | 1 | 45 de 45 | 27 | H2, H3 |

Ninguna tiene H1. El medidor no cuenta los textos de ejemplo de los campos ni los fondos con degradado.

Cada ficha usa los puntos del prompt; solo se anotan los problemas.

### Iniciar sesión
- «En línea» fijo y mismo título para cualquier error (B-12).
- Descripción bajo el título (corrección 2).
- Sin recuperación de clave visible. Pregunta P-12 sobre el inicio único.

### Resumen
- Puede mostrar un turno de otra sede como activo (M-01) y permisos de todas las sedes (M-02).
- Tarjetas que se abren con clic, pero no con teclado (A-21).
- «Gestionar Turnos» tiene contraste 2,96 (A-17).
- Falta el aviso de las 6:00 p. m. (A-03).

### Residentes y Ficha
- Datos clínicos fijos (C-01). La Ficha dice «0 prescripciones» y «Sin familiares vinculados» aunque existan.
- Botones que no reaccionan al pasar el ratón (M-18).
- «Cerrar Ficha» duplica la flecha (corrección 5).
- A 1440px las 8 pestañas no caben y la última queda cortada.
- Categorías de bitácora distintas a las de la pantalla Bitácora (I-03).
- «Google Drive» visible en Expediente Digital (M-15).

### Registrar y editar residente
- Valores ya elegidos: O+, Sanitas, Femenino (C-11); estado mal codificado (C-03).
- Botón «Admitir Residente» abre «Registrar Residente».
- Documentos: se pierden si la subida falla (A-11) y se borran sin límite (A-02).

### Valoración de ingreso
- Signos vitales, glucometría oculta y consentimiento premarcado (C-11).
- Red familiar inaccesible (B-07).
- Se puede guardar desde arriba y desde abajo: dos botones para lo mismo.

### Acudientes
- Registrar deja la pantalla en blanco (C-02).
- Autorización de retiro y responsable de pagos no se envían (A-10).
- Iniciales con contraste 2,43 (A-17).
- WhatsApp y llamada: pregunta P-02.

### Talento
- Registrar deja la pantalla en blanco (C-02).
- Editar cambia cargo y área (C-04); identidad mezclada (C-12).
- Inactivar sin confirmar (M-07).
- Distintivo «Admin» junto al cargo «Administrador»: dato repetido.

### Turnos
- Turnos cerrados editables (A-01); asignación con fecha de hoy (A-05); quitar personal no llega al servidor (C-05).
- Un turno que no es Activo ni Finalizado siempre se muestra «Próximo», también si tiene alerta de cobertura.
- 35 controles por debajo de 24px y «+ Programar» con contraste 2,67.
- Colores de tipo confusos (M-19).

### Permisos
- Se anuncia «aprobada» aunque el servidor falle (C-06).
- Soporte mostrado tres veces; nombres de tablas y carpetas visibles (M-15).
- Lista en blanco si el filtro no encuentra nada (M-11).
- El alta viene en estado «Aprobado», con nota ya escrita.

### Bitácora
- «Activo» casi ilegible sobre la franja: 1,53 (A-17).
- Viene seleccionado el primer residente para escribir (M-03).
- Barra de filtros repetida tres veces en el código.
- Toda nota queda visible para la familia (A-04). La pantalla solo dice «visibilidad en el portal».
- El contador «activos» suma a todos los residentes.

### Inventario
- Nada llega al servidor (C-05).
- Lotes y vencimientos inventados (M-04); salidas mayores al saldo (M-05); «Confirmar Ingreso» en salidas (M-06).
- Botones duplicados: «Nuevo Artículo» y «Solicitar Traslado».

### Alimentación
- Nada llega al servidor (C-05).
- Residentes sin evaluar con «200 ml» y «BUENA» (A-08). «Precargar» crea registros completos (A-09).
- El porcentaje se guarda con un clic, sin deshacer.
- Siempre abre en Almuerzo, a cualquier hora.
- Plan nuevo: primer residente elegido (M-03) y 1800 kcal ya escritas.
- «Haz click», «lápiz» y «Feature Flag» en textos (M-15).

### Encabezado y menú
- En 375px mide 563px (A-20).
- «Nuevo Registro» ofrece dos opciones que rompen la aplicación (C-02).
- «En línea» no refleja fallos reales (C-06).

---

## Ronda 3. Transversal

- **Guardado:** 15 acciones sin servidor (C-05) y 6 grupos que ocultan el fallo (C-06).
- **Seguridad:** C-08, C-09, C-10.
- **Ventanas:** en Editar sede, Esc y clic fuera no cierran; el foco queda en la página (A-13).
- **Listas sin unificar:** I-01, I-02, I-03, I-05.
- **Terminología:** tabla en la sección 4 del informe.

## Ronda 4. Correcciones previas

1 aplicada (4), 4 parciales (2, 5, 8, 9) y 5 no aplicadas (1, 3, 6, 7, 10). Evidencia en la sección 5 del informe.

## Ronda 5. Cierre

12 críticos, 21 altos, 20 medios, 13 bajos, y 13 hallazgos de información y campos. Total: 79.

**Cómo se probó:** copia del proyecto fuera del repositorio, sin `.env`, con `npm ci`, revisión de tipos sin errores, Vite y API simulada con los datos de ejemplo de `seedData.ts`. No hubo conexión con Oracle ni Google Drive.
