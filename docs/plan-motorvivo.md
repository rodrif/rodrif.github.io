# MotorVivo: plan

Plataforma interactiva para aprender mecánica de motos con animaciones, simuladores simples y diagnóstico de fallas, en la línea de Electude.

- **Nombre:** MotorVivo (nombre de trabajo; falta verificar marca y dominio).
- **URL:** `https://facundorodriguez.com.ar/motorvivo`
- **Público:** estudiantes, aprendices de taller y aficionados.

## Cómo es cada lección

Cada lección trata una sola idea, dura de 5 a 10 minutos y tiene cinco pasos:

1. **Teoría:** texto corto y propio con los conceptos que se usan en la lección.
2. **Mirá:** animación o dibujo con las piezas rotuladas.
3. **Probá:** controles para mover, acelerar, pausar o romper algo y ver qué pasa.
4. **Comprobá:** 3 a 5 preguntas (opción múltiple, unir, ordenar, señalar la pieza).
5. **Diagnosticá:** un caso de taller con síntoma, mediciones y posible causa.

## Secciones

La columna "Libro" indica el capítulo de Arias-Paz usado como guía temática.

| # | Sección | Lecciones principales | Interactivo estrella | Libro |
|---|---------|----------------------|----------------------|-------|
| 1 | Conocé tu moto | Partes, tipos de moto, mandos | Moto dibujada con piezas clicables | I |
| 2 | Motor 4 tiempos | Ciclo, piezas, cilindrada, compresión, par y potencia, cilindros | Pistón animado con control de rpm y paso a paso | II |
| 3 | Distribución | Válvulas, árbol de levas, cruce, reglaje | Ajustar la holgura y ver el efecto | II |
| 4 | Motor 2 tiempos y rotativo | Ciclo, lumbreras, láminas, escape, Wankel | Comparador 2T y 4T lado a lado | II |
| 5 | Refrigeración | Aire, líquido, aceite, termostato | Circuito con temperatura y termostato | III |
| 6 | Lubricación | Aceites, viscosidad, cárter húmedo y seco | Recorrido del aceite | IV |
| 7 | Alimentación | Mezcla, carburador, inyección, emisiones | Carburador en corte con acelerador | V |
| 8 | Electricidad | Circuitos, carga, batería, encendido, bujía, luces | Multímetro virtual sobre un circuito | VI |
| 9 | Transmisión | Embrague, caja, cadena, variador, arranque | Caja de cambios y relación de piñones | VII |
| 10 | Chasis, suspensión y frenos | Geometría, horquilla, ruedas, neumáticos, ABS, aerodinámica | Regular suspensión y frenar | VIII y IX |
| 11 | Taller y mantenimiento | Plan periódico, herramientas, pares de apriete, moto usada | Orden de trabajo y checklist | X, XI, XIII, XIV |
| 12 | Diagnóstico de fallas | No arranca, recalienta, humea, no carga | Simulador: medir, decidir y reparar | X y averías de cada capítulo |

Quedan fuera por ahora conducción (XII) y el catálogo de modelos (XV).

## Gráficos

- Dibujos propios en SVG 2D, en corte y esquemáticos, animados con React y CSS.
- Mismo código de colores en todo el sitio: admisión azul, combustión roja, escape gris, aceite ámbar, refrigerante verde.
- Controles comunes: reproducir, pausar, velocidad y paso a paso.
- 3D en las lecciones donde hay un mecanismo que entender. Ver [el plan de dibujos](motorvivo/plan-dibujos.md).
- Uso en celular, con teclado y con movimiento reducido.

## Pantallas y rutas

| Ruta | Contenido |
|------|-----------|
| `/motorvivo` | Portada y mapa de secciones sobre el dibujo de una moto |
| `/motorvivo/<seccion>` | Lecciones y progreso de la sección |
| `/motorvivo/<seccion>/<leccion>` | Lección de cinco pasos |
| `/motorvivo/glosario` | Términos con su dibujo |

## Tecnología

- Va dentro de este repositorio: Next.js con exportación estática, Tailwind y GitHub Pages. No requiere cambios de DNS.
- El contenido (textos y preguntas) se guarda en archivos de datos, separado de las animaciones.
- El progreso se guarda en el navegador.
- Cuentas, grupos y panel docente quedan para una etapa posterior (por ejemplo, con Supabase).

## Etapas

1. **Prototipo:** portada, mapa de las 12 secciones y la lección "El ciclo de 4 tiempos".
2. **MVP:** sección 2 completa, con preguntas, progreso y un caso de diagnóstico. Probar con 3 a 5 personas.
3. **Sistemas:** secciones 1 y 3 a 9.
4. **Taller:** secciones 10 a 12.
5. **Aula:** cuentas, grupos, notas y panel docente.

La etapa 1 está lista cuando se puede recorrer en el celular y alguien sin conocimientos explica los cuatro tiempos después de usarla.

## Uso del libro

*Motocicletas*, de M. Arias-Paz, 32.ª edición (CIE Dossat), es una obra con derechos de autor. Se usa como guía de temas: los textos y dibujos del sitio son propios, sin copiar párrafos ni figuras. El libro es de principios de los 2000, así que inyección, ABS, control de tracción y emisiones se completan con fuentes actuales.

El PDF no debe subirse al repositorio: pesa 165 MB (GitHub rechaza archivos de más de 100 MB) y el sitio es público.

Cada página del PDF es una doble página: la página `p` del PDF contiene las páginas impresas `2p-2` y `2p-1`.
