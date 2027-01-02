# MotorVivo: backlog y sprints

Complementa a [el plan general](../plan-motorvivo.md). Cada sprint termina en un incremento que se puede usar y publicar.

## Forma de trabajo

1. **Planificación:** se elige el objetivo del sprint y se detalla la sección que toca.
2. **Desarrollo:** historias chicas, cada una visible en pantalla.
3. **Revisión:** Facundo prueba el incremento y da observaciones.
4. **Retrospectiva:** las observaciones se anotan y reordenan el backlog.

Roles: Facundo es Product Owner (prioriza y acepta); Devin desarrolla.

### Definición de terminado

- Funciona en celular y escritorio, y se puede usar con teclado.
- Respeta la preferencia de movimiento reducido.
- `pnpm lint` sin errores nuevos y `pnpm build` correcto.
- Textos y dibujos propios, con el contenido técnico revisado.
- Contenido cotejado con el libro y notas en [docs/libro](../libro/README.md).

## Sprints

| Sprint | Objetivo (entregable) | Estado |
|--------|----------------------|--------|
| 1 | Portada, mapa de secciones y lección 2.1 "El ciclo de 4 tiempos" completa | Terminado |
| 2 | Lección 2.2 "Las piezas del motor" y progreso guardado | Terminado |
| 3 | Lección 2.3 "Cilindrada y compresión" | Terminado |
| 4 | Lecciones 2.4 "Par y potencia" y 2.5 "Cuántos cilindros" | Terminado |
| 5 | Caso final de la sección 2 y prueba con 3 a 5 personas (MVP) | Terminado |
| 6 | Sección 1 "Conocé tu moto" | Terminado |
| 7 | Sección 3 "Distribución" | Terminado |
| 8 | Sección 4 "2 tiempos y rotativo" | Terminado |
| 9 | Sección 5 "Refrigeración" | Terminado |
| 10 | Sección 6 "Lubricación" | Terminado |
| 11 | Sección 7 "Alimentación", parte 1: mezcla y carburador | Terminado |
| 12 | Sección 7, parte 2: inyección y emisiones | Terminado |
| 13 | Sección 8 "Electricidad", parte 1: circuitos, batería y carga | Terminado |
| 14 | Sección 8, parte 2: encendido y luces | Terminado |
| 15 | Sección 9 "Transmisión" | Terminado |
| 16 | Sección 10, parte 1: chasis y suspensión | Terminado |
| 17 | Sección 10, parte 2: ruedas, frenos y ABS | Terminado |
| 18 | Sección 11 "Taller y mantenimiento" | Terminado |
| 19 | Sección 12 "Diagnóstico de fallas" | Terminado |

Las secciones grandes (7, 8 y 10) probablemente se dividan en dos sprints al detallarlas.

## Sprint 1

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como visitante, veo las 12 secciones | La portada las muestra y distingue la disponible de las próximas |
| Como alumno, entro a la sección 2 | Veo sus lecciones y cuál se puede abrir |
| Como alumno, leo la teoría | Antes de la animación leo los conceptos de la lección |
| Como alumno, miro el ciclo | El pistón, la biela, el cigüeñal y las válvulas se mueven sincronizados y se nombra el tiempo actual |
| Como alumno, controlo la animación | Puedo pausar, cambiar la velocidad, saltar de tiempo y mover el cigüeñal a mano |
| Como alumno, compruebo lo aprendido | 5 preguntas con explicación al responder |
| Como alumno, resuelvo un caso de taller | Decido en dos pasos y recibo explicación |

## Sprint 2

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, exploro las piezas | Toco una pieza del motor despiezado y veo qué hace y cómo falla |
| Como alumno, armo el motor | Elijo las piezas en orden y recibo una pista si me equivoco |
| Como alumno, compruebo y diagnostico | 5 preguntas y el caso del humo azul en tres pasos |
| Como alumno, conservo mi avance | Al recargar, veo mi puntaje y qué lecciones completé |

Una lección está completada cuando se responde el cuestionario y se resuelve el caso de taller.

## Sprint 3

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, cambio las medidas | Muevo diámetro, carrera, cámara y cilindros y veo el dibujo y los números |
| Como alumno, resuelvo retos | Tres objetivos que se marcan al comprobarlos |
| Como alumno, compruebo y diagnostico | 5 preguntas y el caso de detonación en tres pasos |
| Como equipo, no releemos el libro | Las páginas usadas quedan anotadas en docs/libro |

## Sprint 4

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, leo las curvas de par y potencia | Elijo motor y régimen y veo el par, la potencia y la zona útil en el gráfico |
| Como alumno, resuelvo retos de par | Tres objetivos que se marcan al comprobarlos |
| Como alumno, comparo disposiciones de cilindros | Elijo cada disposición y veo el encendido, el balanceo y las vibraciones |
| Como alumno, sigo el orden de encendido | Animo el cigüeñal y la línea de tiempo muestra cuándo explota cada cilindro |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso de taller en dos pasos en cada lección |

## Sprint 5

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, elijo qué revisar | Cada prueba tiene su costo en minutos y algunas se habilitan después de otra |
| Como alumno, diagnostico con pruebas | Un diagnóstico correcto no se acepta hasta que haya mediciones que lo demuestren |
| Como alumno, guardo mi caso | Al resolverlo queda guardado y la sección lo muestra como completado |
| Como equipo, pruebo con personas | Guía de prueba con 3 a 5 personas en docs/motorvivo/prueba-usuarios.md |

## Sprint 6

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, conozco las partes | Toco la moto dibujada y encuentro la pieza que se me pide |
| Como alumno, distingo los tipos | Comparo siluetas y recomiendo una moto a cada cliente |
| Como alumno, uso los mandos | Ubico cada mando y ordeno la secuencia de arranque |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 7

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, veo cómo se abren las válvulas | Giro el cigüeñal y la leva, a la mitad de velocidad, mueve las válvulas |
| Como alumno, ajusto el diagrama | Cambio las cuatro cotas y compruebo tres desafíos |
| Como alumno, reglo las válvulas | Dejo admisión y escape dentro del valor de ejemplo y lo compruebo |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 8

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, sigo el ciclo de 2 tiempos | Veo a la vez el cilindro y el cárter y lo comparo con un 4T |
| Como alumno, ajusto las lumbreras | Cambio escape y transfers y compruebo tres desafíos |
| Como alumno, sigo un rotor Wankel | Veo en qué fase está cada cámara |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 9

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo la refrigeración por aire | Cambio las condiciones y veo cómo cambia la temperatura |
| Como alumno, sigo el circuito líquido | Veo por dónde circula según el termostato y provoco fallas |
| Como alumno, veo el aceite como refrigerante | Activo cada ayuda y veo su efecto |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 10

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo la viscosidad | Cambio temperatura y aceite y veo cómo fluye |
| Como alumno, sigo el circuito de engrase | Comparo cárter húmedo y seco y veo qué pasa si algo falla |
| Como alumno, practico el cambio de aceite | Ordeno los pasos y recibo pistas |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 11

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo la mezcla | Cambio aire y nafta y veo si queda rica o pobre |
| Como alumno, sigo el carburador | Abro el acelerador y veo qué circuito trabaja |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 12

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, sigo la inyección | Cambio las condiciones y veo cuánto inyecta la central |
| Como alumno, veo el efecto de un sensor | Desconecto sensores y aparece la luz de falla |
| Como alumno, entiendo el catalizador | Cambio mezcla y temperatura y veo qué gases salen |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 13

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo un circuito | Cambio componentes y veo corriente y fallas |
| Como alumno, mido una batería | Elijo la situación y leo la tensión en el multímetro |
| Como alumno, sigo la carga | Acelero y rompo piezas y veo la tensión resultante |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 14

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, sigo el encendido | Cambio el régimen y veo cuándo salta la chispa |
| Como alumno, leo una bujía | Comparo su aspecto según la condición |
| Como alumno, uso las luces | Acciono los mandos y veo qué enciende y qué falla |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 15

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo el embrague | Muevo la maneta y veo cuánto transmite |
| Como alumno, uso el cambio | Cambio marcha, régimen y piñones y veo velocidad y par |
| Como alumno, regulo la cadena | Dejo la holgura dentro del valor de ejemplo |
| Como alumno, sigo el arranque | Pulso el botón y veo qué llega a moverse |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 16

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, entiendo la geometría | Cambio cotas y veo agilidad o estabilidad |
| Como alumno, veo trabajar la horquilla | Freno, cambio ajustes y veo el hundimiento |
| Como alumno, regulo la trasera | Ajusto precarga y rebote según la carga |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 17

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, leo un neumático | Cambio la medida, la presión y el dibujo |
| Como alumno, practico la frenada | Reparto los frenos y veo distancia y bloqueo, con y sin ABS |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 18

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, planifico el mantenimiento | Elijo las tareas que corresponden y recibo corrección |
| Como alumno, aprieto al par | Llevo la llave al valor de ejemplo sin pasarme |
| Como alumno, inspecciono una usada | Reviso puntos, detecto problemas y decido |
| Como alumno, compruebo y diagnostico | 5 preguntas y un caso en cada lección |

## Sprint 19

| Historia | Criterio de aceptación |
|----------|------------------------|
| Como alumno, investigo una falla | Elijo pruebas y veo resultados y tiempo usado |
| Como alumno, justifico el diagnóstico | No se acepta sin las pruebas que lo demuestran |
| Como alumno, cierro el caso | Elijo la reparación y queda guardado como completado |

## Ideas para más adelante

- Sonido del motor sincronizado.
- Cuentas, grupos y panel docente.
- Modo presentación para clase.

## Teoría

Plan completo en [plan-teoria.md](plan-teoria.md). Objetivo: que alguien que no sabe nada pueda leer las lecciones y resolver los casos sin ayuda, y que quien quiera más tenga un libro para profundizar.

| Etapa | Entregable | Estado |
|-------|------------|--------|
| T1. Orden | La portada separa Base común, Moto y Auto. Las 12 secciones actuales quedan marcadas como de moto, con las mismas direcciones | En revisión |
| T2. Base común | 6 lecciones: diagnosticar, electricidad sin fórmulas, tester, leer un circuito, tipos de falla y osciloscopio | En revisión |
| T3. Auto: escáner y red CAN | 4 lecciones, enlazadas con los 14 casos de red, y el capítulo del libro sobre redes, que es el primero que se escribe | En revisión |
| T4. Prueba con alumnos | 2 o 3 personas sin conocimientos resuelven casos solo con las lecciones. Lo que falle se corrige | Es lo que sigue |
| T5. Auto: sistemas | 5 lecciones: acelerador, ABS, dirección, cilindros, y mezcla y sensores. Enlazadas con los 18 casos | En revisión |
| T6. Moto: inyección | 4 lecciones nuevas, para los 20 casos | En revisión |
| T7. Moto: eléctrica y mecánica | 5 lecciones nuevas, para los 46 casos | En revisión |
| T8. Libro | Los 10 capítulos | En revisión |

## Dibujos

Plan completo en [plan-dibujos.md](plan-dibujos.md). La etapa D1, el piloto en "El ciclo de 4 tiempos", está terminada. La D2, el motor, está en curso: levas, piezas y reglaje están en revisión y sigue cilindros.

## Simulador

Plan completo en [plan-simulador.md](plan-simulador.md).

| Etapa | Estado |
|-------|--------|
| 1. Banco de pruebas: circuito de arranque | Terminado |
| 2.1. Moto 3D, primer plano y factura | Terminado |
| 2.2. Freno, giros y bocina | Terminado |
| 3.1. Práctica libre y lámpara de prueba | Terminado |
| 3.2. Pistas, informe y enlace a las lecciones | Terminado |
| 4.1. Motor en marcha: carga y faro | Terminado |
| 4.2. Encendido con osciloscopio | Terminado |
| 6.1. Mecánica: compresión, fugas, holgura y marcas | Terminado |
| 6.2. Mecánica: desarmar y medir piezas | Terminado |
| 7. Aula: cuentas, grupos y resultados | En pausa |
| 5.1a. Inyección, en la CG150 a inyección: central, sensores, luz de falla, caja de pines y 8 casos | Terminado |
| 5.1b. Inyección: presión de nafta, inyector, bomba, válvula de ralentí, práctica libre, pistas e informe | Terminado |
| 5.2. Escáner: leer y borrar códigos, sensores en vivo y pruebas activas | Terminado |
| 9.1. Auto: la red CAN del motor (F-CAN), con tester, osciloscopio y escáner | Terminado |
| 9.2. Auto: la red de carrocería (B-CAN) y el tablero como puerta de enlace | Terminado |
| 9.3. Auto: sistemas que usan la red (acelerador electrónico, ABS, dirección eléctrica) | En revisión |
| 9.4. Auto: inyección de cuatro cilindros con códigos P (fallo de encendido, mezcla, sensor de mezcla) | En revisión |
| 10. Auto más nuevo: lo que el Fit no tiene | Más adelante. Necesita otro auto y su manual |
| 8. CAN bus, en una moto que lo tenga | En pausa |

**Manual de la 5:** CG150 Titan 2009 a 2013, Honda 00X6B-KVSL-001, en `manual-inyeccion/` (783 páginas, portugués). Se usa la versión ES a nafta. Páginas del PDF: diagrama PGM-FI con pines y colores 122, conectores 123-124, lectura de códigos 125-128, diagnóstico por código 129-144, presión y caudal de la bomba 148-149, diagrama completo 452. El de la 452 está en baja resolución: comparar con el de la MIX ES (537), que se lee mejor pero cambia el sensor de oxígeno. La CBR600RR de la misma carpeta es solo un anexo.

**Datos de la 9:** red del Honda Fit 2009 a 2012, en [las notas](../libro/17-can-bus-fit.md). El modelo 3D del WR-V no se publica hasta aclarar su origen y su licencia.

**Qué cubre el Fit:** CAN de alta y de baja velocidad, puerta de enlace, línea K, acelerador electrónico, ABS y control de estabilidad, sensor de mezcla, distribución variable, inmovilizador y presión de neumáticos. Los cuatro capítulos necesarios (4, 7, 8 y 12) están en `manual-fit/`.

**Para la 10, que no aparece en los capítulos revisados del Fit:**

- CAN FD y redes con varias ramas separadas por una central de enlace.
- Acceso protegido al diagnóstico, que pide autorización para borrar códigos o programar.
- Inyección directa y turbo.
- Asistencias a la conducción: radar, cámara, frenado automático y su calibración.
- Freno de estacionamiento eléctrico, y llave de presencia con botón de arranque.
- Híbridos y eléctricos. Solo teoría y medición simulada: la alta tensión exige formación aparte.

El auto se elige cuando la 9 esté probada con alumnos. Buscar uno con diagrama de redes completo, códigos y valores.
