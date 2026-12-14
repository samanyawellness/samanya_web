# Conectar el nuevo diseño a la base de datos

Guía para el computador que tiene la conexión a Oracle. El diseño ya está hecho; aquí está lo que falta conectar.

Nada de esto se probó con la base real. Los nombres de tablas y paquetes salen de los scripts del repositorio.

## Cómo funciona mientras tanto

- Lo que no está conectado se guarda **solo en el navegador** y la pantalla lo avisa con una franja amarilla.
- El control está en `src/data/conexion.ts`. Al conectar una parte, cambie su valor a `true` y el aviso desaparece. **El valor solo quita el aviso y los respaldos locales: antes hay que hacer la llamada al servidor.**
- Tareas, consentimientos, signos y gastos se leen y guardan en un solo archivo: `src/context/OperacionContext.tsx`. Ahí se reemplaza el guardado local por la llamada.
- Las llamadas van en `src/services/api.ts`. El servidor ya acepta cualquier `paquete/procedimiento` con un JSON; no hace falta crear rutas.

## 1. Primero: riesgos que hay que revisar

| Qué | Por qué | Cómo comprobarlo |
|---|---|---|
| **Número de cada dieta** | **Riesgo para la salud.** Residentes usa 3 = Hiposódica y 4 = Diabética. Alimentación usa 2 = Hiposódica, 3 = Diabética y 4 = Blanda. Un residente podría quedar con la dieta equivocada | `SELECT id, nombre_tipo_dieta FROM smy_tipos_dietas ORDER BY id;` y corregir `ID_DIETA` en `src/data/catalogos.ts` y la lista de `PrescribirPlanNutricionalModal.tsx` |
| **Notas privadas** | El servidor guardaba toda nota como visible para la familia. El script ya está corregido, falta compilarlo | Compilar `pkgln_admision_residente.sql`, guardar una nota sin la casilla «Visible para la familia», comprobar que queda `N` y poner `notasPrivadas: true` |
| **Canal de aviso del acudiente** | Registrar y editar enviaban números distintos para «Llamada» y «Push App». Ahora es uno solo, sin confirmar | `SELECT * FROM smy_canales_notificacion ORDER BY id;` y comparar con `ID_CANAL_NOTIFICACION` en `catalogos.ts` |
| **Claves** | La llave de Oracle está en el historial de git, `.env` y `docs_assets/gdrive/console_credentials.jpg` se suben con el proyecto, hay claves en el código y el servidor acepta cuatro contraseñas fijas para cualquier usuario | Cambiarlas antes de publicar. Quitar las contraseñas fijas de `api/index.py` y `backend/oracle_bridge.py` |

Los demás números (movilidad, parentesco, tipo de documento, turnos) también están en `src/data/catalogos.ts`. Conviene compararlos con sus tablas.

## 2. Partes por conectar

| Parte | Valor en `conexion.ts` | Tablas que ya existen | Qué falta en la base |
|---|---|---|---|
| Tareas | `tareas` | `smy_tareas_operativas`, `smy_tarea_residentes`, `smy_tipos_tareas`, `smy_estados_tareas` | Crear, editar, completar, eliminar y consultar por sede |
| Consentimientos | `consentimientos` | `smy_consentimientos`, `smy_consentimiento_destinatarios` | Crear con destinatarios y consultar. Para responder ya existe `pkgln_consentimientos.pr_firmar_consentimiento` |
| Signos vitales | `signosVitales` | `smy_signos_vitales` | Registrar y consultar por residente |
| Gastos y entregas de la familia | `gastosFamilia` | `smy_suministros_registro` | Registrar, marcar como pagado y consultar |
| Incidentes | `incidentes` | `smy_incidentes` | Registrar, cambiar estado, foto y consultar |
| Cierre de turno | `cierreTurno` | No se encontró una tabla para el resumen | Definir dónde guardar resumen, observaciones y horas propias de cada persona |
| Vínculo acudiente–residente | `vinculoAcudiente` | La que usa `pkgln_gestion_familiares` | Actualizar un vínculo existente: hoy solo se puede crear uno nuevo |

Los campos de cada parte están en `src/types/operacion.ts` (tareas, consentimientos, signos y gastos) y `src/types/index.ts` (incidentes, cierre y acudientes).

## 3. Otros detalles

- **Categoría de la bitácora:** el servidor guarda siempre la categoría 1. Falta recibir la que elige la persona (`smy_categorias_bitacora`).
- **Ficha del residente:** ahora se completa con `pkgca_residentes.f_obtener_ficha_json`. Comprobar que EPS, sangre, plan e ingreso llegan bien.
- **Datos inventados:** la web ya no rellena EPS, sangre, ARL ni fechas cuando el servidor no las envía; queda «Sin dato». Los registros **ya guardados** con datos inventados no se corrigen solos: hay que revisarlos. El tipo de contrato todavía se muestra como «Término Indefinido» si el servidor no lo envía.
- **Reglas del proyecto:** los paquetes nuevos siguen `AGENTS.md` y se agregan a `build_all.sql`.

## 4. Pasar el diseño al otro computador

1. En este equipo: hacer el commit y subir la rama `web_v2_sin_revisar`.
2. En el otro: traer la rama y ejecutar `npm install`.
3. Comprobar que allí estén los archivos que git no lleva: `backend/wallet` y, para los usuarios de prueba, `.env.development.local`.
4. `npm run dev` abre la web con la base; `npm run demo` la abre con datos de ejemplo.

Las pruebas hechas en la demo no pasan al otro equipo: son del navegador.
