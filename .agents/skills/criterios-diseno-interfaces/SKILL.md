---
name: "criterios-diseno-interfaces"
description: "Aplicar los criterios de diseño de interfaces de la usuaria al crear o revisar pantallas web o móviles: dashboards, calendarios, filtros, menús, color y responsive."
---

# Criterios de diseño de interfaces

Usa estos criterios al diseñar o revisar cualquier pantalla (web o móvil). Son criterios para aplicar a casos nuevos, no plantillas para copiar. Siempre responde en español, con mensajes cortos y sin jerga.

## Cómo trabajar
1. Antes de diseñar, define la **intención** de la plataforma (juvenil/tecnológica, institucional, suave/bienestar u otra) y, con ella, la **paleta** y el **tema** (claro u oscuro, uno solo).
2. Aplica los criterios de abajo. Si dos chocan, dilo y pregunta cuál gana.
3. Distingue siempre: **principio** (aplica en general), **gusto personal** (aplica en este caso) y **error objetivo** (contraste, accesibilidad: no es opinión).
4. No inventes preferencias. Lo que propongas y no esté aquí, márcalo como "sugerencia mía".
5. Todo cálculo visual (colores, tamaños, espacios) sale de tokens, nunca valores sueltos.

## Reglas de partida
UI concisa; WCAG estricto; sin emojis; sin diálogos nativos del navegador; una sola recomendación con razón breve; botones "?" solo donde se pidan; acciones compactas como botones solo de ícono; enlaces externos como pastillas con ícono gris claro; poco azul; punto discreto para notificar lo nuevo; borrar siempre con confirmación en ventana propia; botón volver solo flecha; avisos de éxito de pocos segundos; estados de carga visibles; lo escrito en un chat no se pierde al cambiar de pantalla; explicaciones largas solo a petición, en ventana.

## Dashboards
- **Cada caja tiene razón de ser**: si faltara, faltaría información importante. Varios tipos de gráficos, cajas de distinto tamaño, sin huecos. Gráficos en vez de texto.
- **Dato al pasar el mouse**, pegado al elemento del gráfico (burbuja sobre la barra o el punto), no como etiqueta aparte. Frase muy corta: tooltip; mucha información: ventana emergente.
- **No repetir lo que ya está en pantalla**: si el periodo está claro, no pongas "hoy", "esta semana" ni la misma fecha en títulos o etiquetas. Las comparaciones con el periodo anterior sí se conservan.
- **Un solo periodo**: si se muestra un día, semana, mes o rango, todo (datos, títulos, gráficos) corresponde a ese periodo; el nivel del gráfico cambia (hora, día, semana).
- Lo constante en todas las apps es la forma de las cajas (tarjetas redondeadas) y cómo se distribuyen en el espacio; el resto cambia con la intención.

## Filtro de fechas (predeterminado)
Un botón de filtro (píldora blanca, ícono de calendario en círculo de color suave, fecha, flecha hacia abajo) abre un panel con: dos meses a la izquierda; a la derecha "Intervalo de fechas" (atajo desplegable + De/A) y "Comparar con" (periodo anterior, mismo periodo del año anterior, sin comparar + De/A); abajo Cancelar y Confirmar. "Comparar con" empieza en **Sin comparar**; si no se compara, el panel se reacomoda sin espacio muerto. Los cambios se aplican solo al confirmar. Flechas anterior/siguiente a los lados del botón: **opcionales**, según lo que se pida. Si el tablero solo necesita día/semana/mes/rango se puede usar un selector más simple; si no convence, se usa el predeterminado. Vale la organización, no los colores de marca.

## Color y estilo
- La paleta sale de la **intención** y los colores armonizan; uno o dos principales y los demás de apoyo. Ningún color está vetado.
- **Un solo tema por pantalla**: nada de menú oscuro con contenido claro, ni al revés.
- **Fondo de página poco saturado** (casi neutro) cuando hay mucho color en las cajas; no repetir el fondo de una versión anterior al hacer una versión nueva.
- Institucional: radios pequeños, bordes finos, pero **moderno** (no aburrido ni rígido); evita beige cálido y verde azulado con terracota; azul y verde sin morado.
- Suave: colores en opacidad baja, uno o dos principales; para lo oscuro usa el negro del botón principal, no un morado oscuro.
- **Contraste**: texto siempre legible sobre su fondo (error objetivo). Una etiqueta amarilla sobre fondo azul no cumple: quita el fondo y usa trazo del color de la letra.
- Color con significado (tipo semáforo): ayuda, no obligación; nunca como único medio si el significado es crítico.

## Menús y tipografía
- Computador: menú lateral. Juvenil: riel flotante de íconos. Institucional: menú clásico desde el borde izquierdo hasta el fondo. El menú inferior flotante se siente de celular.
- Menús, subtítulos de cajas, descripciones y chips **no deben quedar chicos** (títulos de caja ~20–22 px). Solo etiquetas tipo "Lun" o "8:00" pueden ser pequeñas.

## Calendarios
- Los estados se distinguen **solo con color**, sin punteado, rayado ni trazados.
- **Leyenda de estados**: si los colores de estado solo aparecen en el calendario semanal, va debajo de ese calendario; si aparecen en varias cajas, va en una caja aparte "Estados".
- El mini calendario que dirige uno grande es una opción a evaluar, no obligatorio; si ya hay mes pequeño y semana grande sobra un selector Día/Semana/Mes.

## Espacio y listas
- **Sin espacio muerto** en ninguna caja (abajo ni a los lados), pero sin que el relleno se vea forzado: deja que un elemento crezca para ocupar el espacio, o reparte el contenido; centra el contenido de cada caja. Excepción solo cuando se ve bien y la usuaria lo aprueba.
- **Listas que pueden crecer** (lista de espera, pendientes, tablas): no alargues la caja; usa scroll dentro de ella con encabezado fijo y, si se alarga mucho, un mini buscador en lugar de la etiqueta de "pendientes".

## Responsive
Todas las pantallas deben adaptarse: si se diseña para computador, debe verse bien en celular, y si se diseña para celular, bien en computador. En ancho pequeño: el menú lateral pasa a barra horizontal, las cajas se apilan, las rejillas de varias columnas bajan a menos columnas, las tablas y calendarios semanales se desplazan de lado y los botones no tienen ancho mínimo fijo.

## Dudas abiertas
Reglas débiles por refinar: "poco azul", "UI concisa", "sin tarjetas por todo", "botones compactos", "paleta moderna". Cuando la usuaria defina algo nuevo, agrégalo aquí con la forma Decisión / Por qué / Cuándo sí y cuándo no / Ejemplo.