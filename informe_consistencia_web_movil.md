# Consistencia de la web Samanya: con la app móvil y como producto

**Fecha:** 13 dic 2026. **Web:** rama `web_v2_sin_revisar`. **Móvil:** `samanya_v11.zip`.
Solo informe: ningún hallazgo de esta lista está aplicado. No se propone quitar ningún campo.

> **Actualización 2026-12-13:** propuestas aplicadas en la web. Resultado por punto en `changelog_web_v2.md`; lo que falta conectar, en `adaptacion_base_de_datos.md`. Lo que sigue describe el estado **anterior**.

## Conclusión

Web y móvil comparten colores, letras y la idea general, pero **no hablan el mismo idioma en los datos**: turnos, incidentes, bitácora, dietas, movilidad y documentos usan listas distintas. Además, la web no tiene tareas, consentimientos ni signos vitales diarios, que son la base de la app móvil.

**El objetivo evaluado** (deducido del proyecto; corrígelo si no es así): que el administrador supervise desde la web lo que cuidadores y familias registran en el móvil. **Hoy no se cumple**, porque buena parte de lo que registra el móvil no tiene dónde verse en la web.

**Sobre la app móvil v11:** es un prototipo. Funciona con datos de ejemplo y no encontré llamadas al servidor de Samanya. Por eso las diferencias son de diseño y definición; todavía no se puede probar si un dato pasa de una a otra.

## 1. Web frente a móvil

### 1.1 Funciones del móvil que faltan en la web

| ID | Sev. | Móvil | Web |
|---|---|---|---|
| W-01 | **Crítico** | **Tareas.** El administrador crea, asigna, edita y supervisa: medicación, alimentación, higiene, actividad, fisioterapia y otro | No existe. La base de datos sí tiene las tablas (`smy_tareas_operativas`, `smy_tarea_residentes`) |
| W-02 | **Crítico** | **Consentimientos.** Crear, enviar al familiar, firmar o rechazar | No existe. Solo se puede adjuntar un documento «Consentimiento Informado». La base tiene `smy_consentimientos` |
| W-03 | **Crítico** | **Signos vitales diarios:** tensión, frecuencia, oxígeno, temperatura, glucemia y observaciones | Solo los del día de ingreso, en la Ficha. No hay historial ni glucemia. La base tiene `smy_signos_vitales` |
| W-04 | Alto | **Insumos y gastos para la familia:** gasto, recepción, pendiente o pagado | El inventario no muestra gastos ni si la familia los pagó. La base tiene `smy_suministros_registro` |
| W-05 | Alto | **Reporte de cierre de turno:** tareas cumplidas, pendientes e incidentes | No existe |
| W-06 | Medio | Foto del incidente | No existe el campo |
| W-07 | Medio | Horas propias de cada trabajador dentro de un turno | Todos heredan el horario del turno |

### 1.2 El mismo dato, con opciones distintas

| ID | Sev. | Dato | Móvil | Web |
|---|---|---|---|---|
| W-08 | **Crítico** | Horario de turnos | 07–15, 15–23 y 23–07 | Programar turno y registrar colaborador: 07–15, 14–22 y 21–07. Editar colaborador: 06–14, 14–22 y 22–06. **Tres versiones en total** |
| W-09 | Alto | Tipo de incidente | Caída, Cambio de estado de salud, Conflicto entre residentes, Error o reacción a medicación, Otro | Caída, Alteración de Signos, Traslado a Urgencias, Comportamiento / Agitación, Otro. **Un error de medicación cae en «Otro»** |
| W-10 | Alto | Gravedad | 3 niveles: Leve, Moderada, Crítica | 4 niveles: Baja, Media, Alta, Crítica |
| W-11 | Alto | Estado del incidente | Recibido, En revisión, Resuelto | Abierto, En Seguimiento, Cerrado |
| W-12 | Alto | Categoría de bitácora | Visita médica, Observación general, Gasto adicional, Visitante, Recepción, Otra | La Ficha filtra por las mismas del móvil, pero la pantalla Bitácora registra Rutina, Salud, Comportamiento, Alimentación… |
| W-13 | Alto | Movilidad | Texto: «Silla de ruedas», «Andador autónomo» | 4 niveles cerrados. Cualquier texto que no reconozca, como «Andador autónomo», aparece como **«Independiente»** (`AdminContext.tsx`, carga del censo) |
| W-14 | Alto | Dieta | Texto: «Diabética normal», «Triturada / espesantes» | 5 opciones en Residentes y 6 en Alimentación, con nombres distintos |
| W-15 | Medio | Clase de documento | Receta, Laboratorio, Examen, Nota clínica, Administrativo, Personal, Consentimiento, Otro | Historia clínica, Exámenes / Laboratorios, Fórmulas, Identidad, Consentimiento, Afiliación EPS, Otro |
| W-16 | Medio | Parentesco | «Hija mayor / Apoderada», «Hijo tutor» | Lista, distinta entre los dos formularios web. El móvil mezcla parentesco y tutela; conviene separarlos |
| W-17 | Medio | País | Sedes de Madrid, «DNI», correos `.es` | Bogotá, CC, EPS. El móvil necesita datos colombianos |

Los guiones SQL del repositorio no incluyen estos catálogos, así que **no pude comprobar cuál es la lista oficial**.

### 1.3 Lo que sí coincide
- Colores, estados y tipografías.
- Turno de mañana de 07 a 15, salvo al editar colaborador.
- Nombres de las categorías de bitácora en la Ficha.
- El móvil bloquea editar o eliminar documentos después de 24 horas. En la web el administrador no tiene ese límite (pregunta P-11 del primer informe).

## 2. Organización y sentido de la web

| ID | Sev. | Qué no tiene sentido | Propuesta |
|---|---|---|---|
| O-01 | **Alto** | **El Resumen no ayuda a decidir.** No muestra tareas, medicación pendiente, inventario bajo ni residentes en observación u hospitalizados | Bloque «Requiere tu atención» con enlace a cada caso |
| O-02 | **Alto** | **Datos que se piden una vez y no se pueden corregir.** «Autorizado para salidas», «Responsable de pago», residente y parentesco solo aparecen al registrar un acudiente | Añadirlos a Editar Acudiente |
| O-03 | Alto | **Registrar y editar no se parecen.** Residente: 6 pasos frente a 5 pestañas con otro orden; EPS y sangre están en «Personales» al registrar y en «Salud» al editar. Segundo apellido solo existe al registrar | Mismas secciones, nombres y orden en ambos |
| O-04 | Alto | **Colaborador:** «Unidad» y «Estado» solo existen al editar; el área se llama distinto en cada formulario; «Jornada Completa Diurna» solo al registrar y «Rotativo» solo al editar | Mismos campos y lista única |
| O-05 | Alto | **La información clínica está repartida** entre Ficha, Bitácora, Alimentación y Resumen, sin una vista del día del residente | Pestaña «Hoy» en la Ficha, como «Actividad de hoy» del móvil |
| O-06 | Alto | Bitácora anuncia «visibilidad en el portal» pero no deja elegir si la familia verá la nota | Casilla «Visible para la familia» |
| O-07 | Medio | **Incidentes escondidos** en la tercera pestaña de Bitácora, aunque el Resumen los destaca | Entrada propia en el menú |
| O-08 | Medio | **Lenguaje técnico a la vista:** «SMY_ARCHIVOS», rutas de carpetas, «Google Drive», «Multisede Activo» | Mostrar solo el nombre del archivo y «Ver archivo» |
| O-09 | Medio | **El soporte de un permiso se repite:** botón arriba, caja del archivo y «Ver Archivo» | Una sola fila de archivo |
| O-10 | Medio | **Aprobar un permiso no avisa si deja un turno sin cobertura** | Mostrar los turnos afectados antes de aprobar |
| O-11 | Medio | **Tarjeta de residente muy cargada:** medicinas, dotación, insumos y acudiente pesan lo mismo que las alertas | Alertas y estado primero; el resto, resumido. Sin quitar datos |
| O-12 | Medio | «Residente», «Paciente» y «Comensal» nombran a la misma persona | Residente |
| O-13 | Medio | La Ficha tiene 8 pestañas y la última se corta a 1280 px | Permitir dos filas o agrupar, sin perder ninguna |
| O-14 | Bajo | A 1280 px el encabezado parte «En línea» y «Nuevo Registro» en dos líneas y encoge el buscador | Reordenar el encabezado |

**Orden del menú propuesto:** Resumen · Residentes · Bitácora · Incidentes · Tareas (nuevo) · Alimentación · Acudientes · Turnos · Talento · Permisos · Inventario. Primero el cuidado diario, luego el personal y al final los recursos.

## 3. Decisiones que necesito

1. **Turnos:** ¿cuál es el horario oficial? (W-08)
2. **Incidentes:** ¿qué tipos, niveles y estados quedan? Recomiendo unir los tipos de ambas apps y usar los 4 niveles de la web. (W-09 a W-11)
3. **Bitácora:** ¿las categorías del móvil o las de la web? Recomiendo unirlas. (W-12)
4. **Alcance:** ¿la web debe tener Tareas, Consentimientos y Signos vitales? Recomiendo que sí. (W-01 a W-03)

## 4. Orden recomendado

| Grupo | IDs | ¿Necesita decisión? |
|---|---|---|
| A. Orden y claridad | O-03, O-04, O-08, O-09, O-12, O-13, O-14 | No |
| B. Datos que faltan | O-02, O-06, W-06 | No, pero parte depende del servidor |
| C. Listas únicas | W-08 a W-16 | Sí: 1, 2 y 3 |
| D. Resumen y Ficha | O-01, O-05, O-07, O-10, O-11 | Revisar propuesta visual antes |
| E. Módulos nuevos | W-01 a W-05, W-07 | Sí: 4. Requiere trabajo en la base de datos |

## 5. Cómo se revisó y qué falta
- Web: recorrido de las 9 pantallas con datos de ejemplo, la Ficha, y lectura de los formularios.
- Móvil: lectura del código; **no ejecuté la app**.
- No verificado: datos reales, catálogos de la base y vistas de la web distintas de Administrador.
