# Red CAN del Honda Fit GE8 (2009 a 2012)

Notas propias para la etapa 9. Son datos, no textos del manual.

## Fuentes

En `manual-fit/`, fuera de git:

| Archivo | Para qué | Páginas del PDF |
|---|---|---|
| `fit-ge8-12-body-electrical.pdf` | Las dos redes, códigos de comunicación, tablero e inmovilizador | 89-113 redes, 91 tabla de códigos, 94 esquema, 278 autodiagnóstico del tablero, 280 tablero, 286-291 códigos B, 322 inmovilizador |
| `fit-ge8-04-engine-control.pdf` | Diagrama completo de la F-CAN y su diagnóstico | 47 diagrama, 177-183 códigos U, 184-193 diagnóstico de la F-CAN, 194-200 conector |
| `fit-ge8-07-brakes-vsa.pdf` | ABS y VSA | 47-56 ABS, 77-81 comunicación |
| `fit-ge8-08-steering-tpms.pdf` | Dirección eléctrica (EPS) y presión de neumáticos, para la 9.3 | |
| `[TM]_honda_manual…pdf` | Traducción automática, casi todo mecánica. De la red solo trae los códigos del cambio i-SHIFT | 531-542 |

Son del modelo de Estados Unidos. [Esta otra versión](https://hondafitjazz.com/manual3/en/html_en/000000000001816.html) del Fit reparte distinto las resistencias y usa otro conector en la EPS: se sigue el PDF.

## Las dos redes

| | F-CAN | B-CAN |
|---|---|---|
| Velocidad | 500 kbps | 33,33 kbps |
| Cables | Dos: CAN-H blanco y CAN-L rojo | Uno, verde claro |
| Módulos | ECM/PCM, tablero, ABS o VSA, EPS, SRS y, según versión, presión de neumáticos y navegación | Tablero, MICU, inmovilizador |

El tablero está en las dos y pasa los datos de una a otra. Los módulos se unen en conectores de empalme de 12 vías.

## Terminales

| Módulo | CAN-H | CAN-L | B-CAN |
|---|---|---|---|
| ECM/PCM, conector A de 49 vías | A3 | A4 | |
| Tablero, 32 vías | 30 | 29 | 18 |
| ABS, 25 vías | 1 | 17 | |
| VSA, 36 vías | 14 | 1 | |
| EPS, conector A de 11 vías | 5 | 3 | |
| SRS, conector A de 39 vías | 17 | 16 | |
| Conector de diagnóstico, 16 vías | 6 | 14 | |
| MICU, caja bajo el tablero, conector Q | | | 3 |
| Inmovilizador, 7 vías | | | 4 |

En el conector de diagnóstico: 7 línea K, 16 batería, 4 masa de chasis, 5 masa de la central. En el SRS, el texto del capítulo 12 y el diagrama del 4 parecen cruzar H y L: se sigue el diagrama.

## Valores

- Resistencias finales de unos 120 Ω (108 a 132): una en el ECM y otra en el **ABS o VSA**.
- Tablero, EPS, SRS y los demás: 2,6 kΩ cada uno (2,34 a 2,86).
- Con todo conectado quedan entre 55 y 60 Ω (calculado).
- Tensiones de la señal, en la EPS (capítulo 8, página 28 del PDF): CAN-H de 2,5 a 3,5 V y CAN-L de 1,5 a 2,5 V. En el medio, el reposo.
- Red de carrocería: el manual no da tensiones. Con todo desconectado y la llave puesta no tiene que haber tensión.

## Códigos de comunicación

| El que falta | Lo avisa el ECM | Lo avisa el tablero |
|---|---|---|
| ECM/PCM | | B1168, B1169 |
| ABS | U0121 | B1170 |
| VSA | U0122 | B1170 |
| EPS | U0131 | B1183 |
| SRS | | B1187 |
| Tablero | U0155 | |
| MICU | | B1155, B1156, B1157, B1159, B1188 |

Sin tablero, la MICU guarda B1011 y el inmovilizador, B1906. Sin MICU, el inmovilizador guarda B1905. Red anulada: U0029 en el ECM, B1150 en el tablero, B1000 en la MICU, B1900 en el inmovilizador.

Lo que guardan los demás: ABS 86-01 (red anulada) y 86-24 (sin la central), EPS 23-04 (red anulada) y 23-03 (sin vueltas del motor), airbag 86-31 (sin el tablero; sale del índice de la versión web).

**Cómo llega el escáner a cada módulo** (capítulo 12, página 96 del PDF): ABS, EPS, airbag y MICU por la línea K; el tablero y el inmovilizador a través de la MICU y la red de carrocería; la central del motor, por la red del motor. Por eso un módulo puede contestar aunque los demás no lo escuchen.

La traba automática usa la velocidad que manda la central: pasa por el tablero y llega a la MICU. El fusible Nº 11 alimenta al ABS y a la EPS; el Nº 22, al tablero.

Autodiagnóstico del tablero: Err 1 es la F-CAN, Err 2 la B-CAN y Err 12 las dos.

## Orden del diagnóstico

1. Ver con el escáner qué módulos contestan. Los códigos B se cruzan en la tabla para saber cuál falta.
2. Sin llave, medir entre CAN-H y CAN-L.
3. Buscar un corto entre los dos cables, o de cada uno a masa.
4. Desconectar módulos de a uno: si el corto se va, es ese. Si no se va, es el cableado.
5. Con todo desconectado, reconectar de a uno y ver que cada módulo dé su resistencia.

Con la llave cortada y las puertas cerradas, la red de carrocería se duerme a los 40 segundos y el consumo baja de 200 mA a menos de 35 mA.
