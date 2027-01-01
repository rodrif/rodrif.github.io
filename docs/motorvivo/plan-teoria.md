# MotorVivo: plan de teoría

Las etapas y su estado están en [el backlog](backlog.md).

## El problema, al empezar

Las lecciones se escribieron antes que el simulador y no se actualizaron. Medido en el código:

- No hay ninguna lección de auto, y hay 32 casos.
- Ninguna lección nombra el osciloscopio, el escáner, la red CAN, el destellador ni la prueba de compresión con instrumento. Los casos los piden.
- La teoría de cada lección es muy breve: 105 palabras en la mitad de ellas o menos. "El circuito eléctrico" tiene 126.
- El tester solo se nombra en la lección de carga. En ningún lado se enseña a usarlo.
- El informe de los casos de auto no enlaza a ninguna lección.

## Tres niveles

| Nivel | Para qué | Cómo es |
|-------|----------|---------|
| **Lección** | Lo básico, y suficiente para resolver los casos | Corta, con dibujo interactivo y preguntas |
| **Caso** | Practicar | El simulador, con sus pistas |
| **Libro** | Profundizar | Capítulos largos, con dibujos, tablas y ejemplos resueltos. Es opcional: ningún caso lo exige |

Los enlaces van en todas las direcciones:

- Cada caso muestra "Antes de empezar" con las lecciones que hacen falta.
- Cada lección termina con "Practicá" (sus casos) y "Para saber más" (su capítulo).
- El informe del caso enlaza a la lección que lo explica.
- Las palabras técnicas abren su definición en un glosario común.

## Regla de suficiencia

Una lección está terminada cuando, para cada uno de sus casos:

1. Explica todas las palabras, instrumentos y valores que el caso usa.
2. Muestra cómo se hace la medición, con un ejemplo que **no es** el del caso.
3. Dice qué significa cada resultado posible, no solo el correcto.
4. No supone nada que no esté en la Base común o en una lección anterior.
5. No revela la falla.

Una prueba automática controla que cada caso tenga lecciones asignadas, que existan y que las palabras técnicas estén en el glosario. Que se entienda solo lo confirma una persona: para eso está la T4.

**Cómo está hecho:** los textos están en `content-base.ts`, `content-auto.ts`, `content-sistemas.ts` y `content-moto.ts`; los dibujos, en `_components/figures.tsx` y `figures-more.tsx`; los laboratorios, en `labs-base.tsx`, `labs-auto.tsx` y `labs-more.tsx`; el glosario, en `glossary.ts`; el libro, en `book.ts`, `book-1.ts` y `book-2.ts`, y qué lección pide cada caso, en `lesson-links.ts`. En los textos, `[[palabra]]` abre el glosario y `**texto**` va en negrita. Pruebas: `pnpm test:teoria` y `pnpm test:teoria:pantalla`.

## Estructura

### Base común

Va antes de moto y de auto. Sin esto, el escáner da un código y el alumno no sabe cómo comprobarlo.

| Lección | Lo que tiene que quedar claro |
|---------|-------------------------------|
| B.1 Cómo se busca una falla | De la queja a la prueba. Descartar antes de cambiar. Cómo se usa el simulador |
| B.2 Electricidad sin fórmulas | Tensión, corriente, resistencia y masa, con la comparación del agua y sus límites |
| B.3 El tester | Medir tensión con llave y resistencia sin llave. Dónde va cada punta. Qué quiere decir OL |
| B.4 Leer un circuito | Conectores, pines, colores, fusibles y relés |
| B.5 Cable cortado, a masa o con mal contacto | Qué marca el tester en cada caso |
| B.6 El osciloscopio | Una tensión que cambia, dibujada |

### Auto

Empieza directo por el escáner. La mecánica básica del motor ya está en las secciones de moto, y se enlaza donde haga falta.

| Lección | Casos |
|---------|-------|
| A.1 Centrales, sensores y actuadores | Todos |
| A.2 El escáner: códigos, datos en vivo y qué no dice | Todos |
| A.3 La red CAN: dos cables, 60 Ω, quién no contesta | Red, 1 a 8 |
| A.4 La red de carrocería, el tablero como intermediario y la línea K | Red, 9 a 14 |
| A.5 Acelerador electrónico | Sistemas, 1 a 3 |
| A.6 ABS y sensores de rueda | Sistemas, 4 y 5 |
| A.7 Dirección eléctrica | Sistemas, 6 a 8 |
| A.8 Cuatro cilindros: cuando falla uno | Sistemas, 9 a 13 |
| A.9 Mezcla, corrección y sensores | Sistemas, 14 a 18 |

### Moto

Las 12 secciones actuales siguen, marcadas como de moto y con las mismas direcciones. Se suma lo que falta para los casos:

| Lección | Casos |
|---------|-------|
| M.1 Seguir el circuito de arranque | Carburador, 1 a 8 |
| M.2 Luces, giros y destellador | Carburador, 9 a 16 |
| M.3 Medir la carga | Carburador, 17 a 24 |
| M.4 Medir el encendido: captador, CDI, bobina y pico | Carburador, 25 a 32 |
| M.5 Medir el motor: compresión, fugas, holgura y desgaste | Carburador, 33 a 46 |
| M.6 La luz de falla y la caja de pines | Inyección, 1 a 8 |
| M.7 Los sensores de la inyección | Inyección, 1 a 8, 18 y 19 |
| M.8 La nafta y el ralentí: presión, caudal, inyector y válvula | Inyección, 9 a 16 |
| M.9 El escáner en la moto | Inyección, 17 a 20 |

## El libro

Un libro propio en la web, en `/motorvivo/libro`, con índice por partes y por capítulo. Falta el buscador de temas, que tiene sentido con más capítulos, y revisar la impresión.

**Cada capítulo trae:** cómo funciona a fondo, dibujos propios (varios por capítulo, algunos animados), tablas de valores con el vehículo al que corresponden, un diagnóstico resuelto paso a paso, errores comunes, seguridad y fuentes consultadas.

**Capítulos,** en orden de lectura para alguien que está aprendiendo:

| Parte | Capítulos |
|---|---|
| 1. Fundamentos | 1. Electricidad y medición. 2. Mecánica del motor |
| 2. Circuitos del vehículo | 3. Carga, arranque y luces. 4. Encendido, de la moto al auto |
| 3. Electrónica del motor | 5. Sensores y actuadores. 6. Inyección, mezcla y corrección. 7. Escáner y códigos de falla |
| 4. Redes y sistemas del auto | 8. Red CAN y diagnóstico de redes. 9. Acelerador electrónico. 10. ABS y dirección eléctrica |

**Derechos:** texto y dibujos propios. Los manuales y el Arias-Paz se usan para verificar datos: no se copian párrafos ni figuras, ni se sigue su redacción. `docs/libro/` son notas internas de trabajo, no este libro.

**Honestidad técnica:** se distingue lo que sale de un manual, lo general de la tecnología y lo que es de práctica en el simulador.

**Revisión:** cada capítulo lo tiene que leer alguien de taller antes de promocionarlo o venderlo.

## Estado

Están hechas las 24 lecciones y los 10 capítulos. Los 98 casos guiados tienen todas sus lecciones, y el informe de cada caso enlaza a la que lo explica.

Las 46 lecciones de moto anteriores siguen como estaban: explican cómo funciona cada cosa. Las nuevas de "Medir la moto" y "Diagnosticar la inyección" enseñan a diagnosticarla.

**Falta:**

- La prueba con personas (T4). La prueba automática comprueba que cada palabra y valor esté explicado, no que se entienda.
- Que alguien de taller lea los capítulos. Los diagnósticos resueltos son inventados para enseñar, y los datos generales que no salen de un manual figuran con su fuente o son conocimiento común del oficio.
- El de red CAN es el capítulo más largo, con el doble de texto que los demás. Se pueden ampliar según lo que pidan los lectores.
- Buscador de temas y versión para imprimir.

## Para decidir más adelante

- Si el libro es gratis o pago. Mientras el sitio no tenga cuentas, todo lo publicado es de acceso libre.
- Si hacen falta fotos reales, además de dibujos.
