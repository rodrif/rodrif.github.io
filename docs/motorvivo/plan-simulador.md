# MotorVivo Simulador: plan

Simulador de diagnóstico: llega una moto con una orden de trabajo, el alumno investiga con instrumentos, saca, desconecta y cambia piezas, repara y entrega. Referencia: [Electude Simulator](https://simulator.electude.com/sim/help/EN.html). Se toma la forma de trabajo; el diseño, los dibujos y los casos son propios.

Estado: aprobado. Etapa 1 terminada. Etapa 2 terminada. Etapa 3 terminada. Etapa 4 terminada. Entrega 6.1 terminada. Entrega 6.2 terminada. Etapa 7 en pausa: después de la 6 sigue la 5, terminada, y la 9 (auto) con la 9.1 y la 9.2 terminadas y la 9.3 y la 9.4 en revisión. Las etapas 8 y 9 quedan para más adelante.

## Decisiones

- **Moto:** 150 con arranque eléctrico, basada en el manual de taller de la Honda CG150 Titan (carpeta `manual-taller/`, fuera de git). En pantalla se presenta como "150 genérica".
- **Dispositivo:** primero computadora y tableta.
- **Faro y luz de posición:** en esta moto los alimenta el alternador (15-0), así que van en la etapa 4, con el motor en marcha.
- **Uso:** enseñanza y venta, o publicidad. El manual tiene derechos de autor: se usan los datos (valores, colores de cable, conexiones), no sus textos, fotos ni diagramas.

## Diferencia con las lecciones actuales

Los casos actuales tienen los resultados escritos de antemano. En el simulador **las mediciones se calculan**: la moto es un circuito modelado, una falla modifica ese circuito y cada instrumento lee lo que hay en el punto donde se lo conecta. Así se puede medir cualquier cosa, en cualquier orden, y aparecen resultados que nadie escribió (una caída de tensión por un borne sulfatado, por ejemplo).

## Piezas del sistema

| Parte | Qué hace |
|-------|----------|
| Modelo eléctrico | Componentes, pines, cables y conectores. Calcula tensiones y corrientes (análisis nodal) |
| Estado de la moto | Llave, mandos, motor girando o en marcha, batería que se descarga |
| Fallas | Cable cortado, resistencia en un contacto, corto a masa, pieza dañada |
| Vista de la moto | Dibujo 2D con zoom, para llegar a cada pieza y conector |
| Diagrama eléctrico | Interactivo, vinculado con la vista |
| Instrumentos | Multímetro, lámpara de prueba y, después, osciloscopio, escáner y caja de pines |
| Taller | Estante de piezas sacadas, repuestos, costo, orden de trabajo y puntaje |

Todo corre en el navegador, así que sigue funcionando en el sitio estático actual.

## Etapas

Cada etapa termina en algo que se puede usar. Las etapas grandes se dividen en sprints al detallarlas.

| Etapa | Entregable | Se aprueba si |
|-------|-----------|---------------|
| 1. Banco de pruebas | Circuito de arranque completo. Multímetro con dos puntas, desconectar, cambiar piezas y reparar cables. 8 casos | Medir se siente natural y los valores son creíbles |
| 2. Primera moto | 2.1: moto 3D para ubicar cada pieza, primer plano para medir y factura. 2.2: freno, giros y bocina, con 3 casos o más | Alguien resuelve un caso sin ayuda |
| 3. Banco de fallas | 3.1: práctica libre con fallas al azar y lámpara de prueba. 3.2: pistas, informe del recorrido y enlace a las lecciones | Los casos no se resuelven de memoria |
| 4. Carga y encendido | Motor en marcha, faro y luz de posición, osciloscopio, captador, CDI y bobina | Las señales se distinguen y sirven para diagnosticar |
| 6. Mecánica | 6.1: compresión, fugas, holgura de válvulas y marcas. 6.2: desarme por pasos y medición de piezas | |
| 7. Aula | Cuentas, grupos y resultados por alumno. Requiere un servidor | |
| 5. Inyección | 5.1: CG150 a inyección, con central, sensores, inyector, bomba, luz de falla y caja de pines. 5.2: escáner por línea K, separado del vehículo para usarlo también en otros | Se diagnostica un sensor sin cambiar piezas al azar |
| 8. CAN bus | Una moto con red entre central, tablero y ABS: cable cortado, resistencia entre los dos cables y señales en el osciloscopio. Hay que confirmar en su diagrama que usa CAN | Se ubica una falla de la red sin cambiar centrales |
| 9. Autos | Honda Fit: conector de 16 pines y códigos estándar. Año, motor y uso de CAN a confirmar con el manual. Hay que decidir si va dentro de MotorVivo o como otro curso | |

## Gráficos

| Para | Se usa | Motivo |
|------|--------|--------|
| Tablero, conectores y diagrama | SVG, como hoy | Son pocas piezas, se ve nítido al acercar y cada pin funciona con teclado. Konva o PixiJS dibujan en un lienzo y habría que rehacer eso a mano |
| Moto completa (etapa 2) | Three.js con `@react-three/fiber` y un modelo 3D existente | Resuelve el realismo sin dibujar la moto a mano |
| Osciloscopio (etapa 4) | SVG propio | La señal se calcula punto a punto; no hizo falta una librería |

Modelo 3D candidato: [Mid Poly Motorcycle](https://sketchfab.com/3d-models/mid-poly-motorcycle-honda-titan-160-d3c83ca58e86449b89b75d1986d57daf), de Crimson. Licencia CC BY 4.0: permite uso comercial citando al autor. Tiene 37 mil triángulos y un solo material. Muestra la moto por fuera, así que las piezas eléctricas se agregan aparte. El original queda en `models/`, fuera de git; en `public/motorvivo/moto/` va la versión con texturas reducidas. Se usa three + `@react-three/fiber`.

## Datos tomados del manual

| Dato | Valor | Página |
|------|-------|--------|
| Batería ES | 12 V – 6 Ah; cargada 13,0–13,2 V; cargar por debajo de 12,3 V | 15-2 |
| Fusibles | Principal 15 A; secundarios 10 A y 5 A | 18-1 |
| Testigo de punto muerto | 12 V – 3 W | 18-1 |
| Circuito de arranque y colores | Diagrama tipo ES | 19-2 |
| Freno 21/5 W, giros 16 W, testigos 3 W | | 18-1 |
| Circuito de freno, giros y bocina, con colores | Diagrama tipo ES | 19-2 |
| Prueba del relé de giros y de la bocina | | 18-15, 18-16 |
| Carga a 5.000 rpm con luz alta: más que la batería en reposo y menos de 15,5 V | | 15-6 |
| Luces a 5.000 rpm: 12–13 V, medidos en el conector del faro | | 15-7 |
| Bobina de carga 0,3–1,1 Ω; de luces 0,1–1,0 Ω | | 15-7 |
| Faro 35/35 W, posición 5 W, tablero 2 × 2 W | | 18-1 |
| Circuito de carga y faro, con colores | Diagrama tipo ES | 19-2 |
| Pico del primario: 100 V como mínimo. Pico del captador: 0,7 V como mínimo | | 16-1 |
| Orden de diagnóstico del encendido y conexión del adaptador de pico | | 16-3 a 16-7 |
| Circuito de encendido, con colores | Diagrama tipo ES | 19-2 |
| Compresión: 1.402 kPa a 1.000 rpm, con aceite para separar segmentos de válvulas | | 7-4 |
| Holgura en frío: admisión 0,08 mm, escape 0,12 mm | | 3-8 |
| Desgaste: medidas de fábrica y límites de levas, válvulas, guías, resortes, culata, cilindro, pistón y segmentos | | 7-1, 8-1 |
| Orden de desarme y armado de la culata y el cilindro | | 7-4 a 7-25, 8-3 a 8-9 |
| Causas de baja compresión y orden cuando no arranca | | 7-3, 8-2, 20-1 |
| Orden de diagnóstico y pruebas del relé y del diodo | | 17-2, 17-12, 17-13 |

Son de práctica, porque no figuran en lo leído: resistencias de la bobina del relé, del motor de arranque y de los contactos, corriente de arranque y consumo de la bocina. También el parpadeo rápido con una lámpara menos y la unión de las masas de atrás en un solo cable.

## Motor en marcha

El circuito se resuelve dos veces con los mismos cables: una en continua (batería y rectificador) y otra en alterna (alternador), en valor eficaz. El tester tiene V para continua y V~ para alterna. El manual no dice con qué función medir las luces; se usa alterna porque salen directo del alternador.

Son de práctica: la curva del alternador según las vueltas, su resistencia interna girando y que con el regulador sin masa las luces se pasen de tensión.

## Encendido

En cada vuelta el captador da un pulso. Si supera 0,7 V y el módulo tiene batería y masa, descarga en el primario; con 100 V o más hay chispa. Los pulsos se resuelven con los mismos cables que el resto. El osciloscopio y el pico leen la suma de continua, alterna y pulsos entre las dos puntas.

Son de práctica: la forma y la duración de las señales, los 2,5 V del captador y los 156 V del primario al dar arranque, las resistencias del captador y de la bobina, y el consumo del módulo. La alta tensión no se puede medir, para enseñar que no se hace con esas herramientas.

## Mecánica

`mech.ts` guarda el estado del motor según la falla. Un manómetro solo dice si la compresión es alta, normal o baja; para nombrar la pieza hacen falta el aceite, las fugas, la holgura o las marcas. Con el acelerador cerrado, o con el pistón fuera de lugar, la prueba no descarta nada.

Son de práctica: la compresión de cada falla, los límites para arrancar y para tener fuerza, los porcentajes de fuga, las holguras fuera de medida y los tiempos. La prueba de fugas no figura en las páginas leídas del manual: es una práctica habitual de taller. La falta de nafta no está modelada.

## Desarme

`teardown.ts` guarda los pasos, las medidas y los límites. Un paso se abre cuando ya salió el de arriba y se arma al revés. Al armar van siempre juntas y retenes nuevos, y se ponen a punto la distribución y las válvulas; eso puede arreglar la falla aunque nadie la haya encontrado, igual que en un taller.

Una medida descarta solo por dentro o fuera de límite, y solo con el instrumento correcto. El cilindro se gasta arriba: medirlo abajo no alcanza.

Son de práctica: cuánto desgaste tiene cada falla, los tiempos y los precios.

## Inyección

Es una segunda moto, con su propio modelo: `fi-circuit.ts` (piezas, pines y colores), `fi.ts` (cálculo), `fi-layout.ts` (tableros) y `fi-cases.ts`. Usa la versión ES a nafta del manual 00X6B-KVSL-001. Las páginas están en el backlog.

La central decide con las tensiones que llegan a sus pines. Por eso el mismo código aparece con el sensor roto, el cable cortado o el cable a masa, y un corto en la línea de 5 V da varios a la vez. La luz parpadea el código (largo vale 10, corto vale 1), queda fija por encima de 2.000 rpm y los códigos guardados se leen y se borran con un puente en el conector de diagnóstico.

Del manual: los pines y colores, las tensiones y resistencias de cada sensor, los límites del inyector, los códigos, los valores de reemplazo y el borrado. Son de práctica: las resistencias internas de la central, los límites con los que da por mala una señal, la tensión de los sensores en marcha, el consumo de la bomba y los costos. No están modelados la carga ni el circuito de arranque. Tampoco los cortos en cables de alimentación, que quemarían un fusible.

La línea de nafta tiene dos pruebas: presión, después de la manguera, y caudal, a la salida de la bomba. Juntas separan bomba, manguera e inyector. Del manual salen los 294 kPa y los 120 cm³; lo que marca cada falla es de práctica, igual que la tensión con la que la central vigila la válvula de ralentí.

El escáner (`scanner.tsx`) no conoce la moto: recibe códigos, datos, pruebas y el nombre del protocolo, así que sirve para otra moto o un auto. Se alimenta del conector de diagnóstico y se comunica por la línea K; si se corta uno u otro cable, no prende o no se comunica. Muestra lo que la central cree: con un código presente, el valor de reemplazo del manual. Dos fallas son sensores corridos, que dan un valor posible pero falso y no dejan código: solo se ven comparando.

Son de práctica: la lista de datos y sus nombres, las curvas de los sensores fuera de los puntos del manual, el tiempo de inyección, el avance y las pruebas activas. La pantalla es un diseño propio.

`fi-diagnosis.ts` razona como `diagnosis.ts`: 64 fallas, y todas se aíslan. La luz va primero porque es gratis. Un sensor muerto y su cable a masa marcan 0 V los dos, y se separan con el conector suelto y Ω a masa. Las pistas, el informe y los números de práctica son componentes compartidos por las dos motos.

## Auto: red CAN

Está en `simulador/auto`. Es un auto genérico con los datos de un Fit 2009 a 2012 con ABS y caja automática. Los datos y las páginas del manual están en `docs/libro/17-can-bus-fit.md`. Archivos: `car-net.ts` (módulos, pines y cables), `car.ts` (cálculo), `car-diagnosis.ts` (pistas e informe), `car-cases.ts` y los componentes `car-*` y `net-view`. El dibujo es propio: el modelo 3D del WR-V no se usa.

El circuito se resuelve en reposo y con cada módulo transmitiendo. Un módulo escucha a otro si le llegan más de 0,9 V de diferencia al hablar y menos de 0,5 V en reposo, los umbrales del estándar CAN. De ahí salen los códigos, las luces, los síntomas y lo que contesta el escáner: no hay tablas de "falla → código".

Son 49 fallas y todas se aíslan. Los cortos se reparan revisando el mazo de una zona, porque medir no dice en qué punto están. El airbag no se mide, y desconectarlo exige sacar antes la batería.

Del manual: pines, colores, resistencias, rangos de tensión, códigos y recorridos del escáner. De práctica:

- Los empalmes: el auto real usa cuatro conectores de 12 vías, acá son tres puntos por cable.
- El promedio que marca el tester, con la red ocupada un 20 % del tiempo.
- Las tensiones de la red de carrocería (0 y 4 V) y la forma de los flancos.
- Que sin resistencia final, o con CAN-L a masa, la red ande al límite y falle de a ratos.
- Precios y tiempos.

No están modelados los cortos a batería, el reposo de la red de carrocería a los 40 segundos, ni la programación de un módulo nuevo.

## Auto: sistemas

Está en `simulador/sistemas` y junta las etapas 9.3 y 9.4: acelerador electrónico, ABS, dirección eléctrica y motor de cuatro cilindros. Archivos: `au-circuit.ts` (piezas, pines y cables), `au.ts` (cálculo), `au-layout.ts` (cinco tableros), `au-diagnosis.ts`, `au-cases.ts` y los componentes `sys-simulator`, `engine-tests` y `wheel-scope`. Reusa el tablero, el escáner y los paneles de las motos.

Cada sistema es un circuito aparte, que se resuelve solo cuando hace falta. Los códigos salen de las tensiones en los pines, con los límites del manual. Lo que no es eléctrico (chispa débil, inyector tapado, compresión, presión, vacío) se suma aparte y se encuentra como pide el manual: cruzando bobina, bujía e inyector con el cilindro de al lado, y después midiendo compresión.

Son 154 fallas y todas se aíslan en cinco pasos o menos. En práctica libre primero se sortea el sistema; si no, casi todo sería de cilindros.

Páginas de los PDF de `manual-fit/`: pines y tensiones de la central, 21 a 28 del capítulo 4; diagramas, 36 a 41; pedal y mariposa, 219 a 250; fallo de encendido, 110 a 119; mezcla, 106; sonda, 150 a 153, 165 y 171 a 173. ABS, capítulo 7, 45 a 66. Dirección, capítulo 8, 25 a 60. Compresión mínima, del manual en español.

Del manual: pines, colores, tensiones, límites de los códigos, resistencia del inyector, presión de nafta, compresión mínima y método. De práctica:

- La corriente y los niveles del sensor de rueda, y cuántos pulsos faltan con la corona dañada.
- Cuánto corrige la mezcla cada falla, y a qué vueltas queda en emergencia (1.500).
- Los valores internos de los sensores y las resistencias propias de cada central.
- El código exacto cuando se corta la alimentación o la referencia del sensor de par.
- La prueba de humo, que no está en el manual, y los precios y tiempos.

No están modelados el control de estabilidad, la distribución variable, el EGR ni los gases del tanque. Tampoco el aprendizaje de ralentí ni la programación al cambiar una central.

## Práctica libre

`random.ts` genera las fallas a partir de los cables y las piezas: corte, contacto sulfatado, lámpara quemada, interruptor que no cierra y fusible cortado. Con carga, faro y encendido son más de 140, con más de 30 quejas distintas. La queja sale de probar la moto fallada, así que siempre coincide con lo que se ve. La prueba automática comprueba que cada una se note y se arregle.

La lámpara de prueba (5 W) carga el circuito. Por eso delata un contacto sulfatado que el multímetro, sin consumo, muestra como sano.

## Pistas e informe

`diagnosis.ts` parte de las fallas que se comportan igual en todos los mandos (los sospechosos). Con cada medición simula qué habría leído cada una y descarta las que no coinciden. La pista es la medición a masa que, en promedio, deja menos lugares posibles; el camino corto repite ese paso hasta que queda uno. No es siempre el único camino ni el óptimo, por eso se presenta como "un camino corto".

## Riesgos

- **Dibujos:** es el punto débil. El modelo 3D ayuda con la moto por fuera, pero conectores y piezas eléctricas se dibujan. Fotos propias servirían de referencia.
- **Marca:** antes de vender, evitar nombre y logos de Honda, también en el modelo 3D.
- **Realismo técnico:** el diagrama y los valores tiene que validarlos alguien de taller, idealmente contra un manual de servicio.
- **Celular:** arrastrar puntas sobre conectores chicos es incómodo. Se diseña para computadora y tableta.
- **Alcance:** la mecánica (etapa 6) es casi otro simulador. Se decide al llegar.

## Ruta

`/motorvivo/simulador`, enlazado desde la portada. Las lecciones quedan como están y cada caso puede sugerir cuál repasar.
