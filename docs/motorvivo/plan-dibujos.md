# MotorVivo: plan de dibujos

Objetivo: que los dibujos de las lecciones y la teoría muestren piezas reconocibles, en 3D donde hay un mecanismo que entender y en 2D donde el 3D no suma. Referencia de calidad: [Spark to Wheels](https://spark-to-wheels.vercel.app). Se toma la idea; no se copian su código, sus modelos, su composición ni su identidad (fondo crema y rojo).

## Decisiones

- **Estilo:** lámina técnica. Colores planos en pocos tonos, contorno de tinta, piezas en corte con rayado y rótulos con línea.
- **Colores:** los del sitio. Admisión azul, combustión roja, escape gris, aceite ámbar, refrigerante verde. Fondo gris claro con cuadrícula.
- **Disposición:** el dibujo queda siempre a la vista, al lado del texto en pantalla ancha y arriba en el celular. Aprobada en el piloto: se usa en todas las lecciones con 3D.
- **Técnica:** Three.js, que ya está en el proyecto. Las piezas se modelan por código, sin archivos de modelos.
- **Corte:** las piezas fijas se construyen ya cortadas por la mitad. Las que se mueven van enteras.

## Etapas

| Etapa | Entregable | Estado |
|-------|------------|--------|
| D1. Piloto | "El ciclo de 4 tiempos": visor, estilo, disposición nueva y un esquema 2D en la teoría | Terminado |
| Decisión | Seguir, corregir el estilo o parar | Se sigue, con este estilo |
| D2. Motor | Piezas, levas, reglaje, cilindros, 2 tiempos y lumbreras. Levas, piezas y reglaje están hechas, en revisión. Sigue cilindros | En curso |
| D3. Transmisión y chasis | Embrague, cadena, arranque, frenos, horquilla y suspensión trasera | Pendiente |
| D4. Alimentación, fluidos y auto | Inyección, encendido, carga, refrigeración, engrase, acelerador electrónico, ABS, dirección y cuatro cilindros | Pendiente |
| D5. Los más difíciles | Carburador, caja y Wankel | Pendiente |
| D6. 2D | Los dibujos de teoría y del libro, con el mismo estilo. En paralelo desde D2 | Pendiente |

Electricidad, tester, circuitos, CAN, osciloscopio y diagnóstico quedan en 2D.

## Un dibujo está terminado cuando

1. El mecanismo es correcto: nada se atraviesa, cada pieza se mueve cuando corresponde y una prueba automática lo controla donde se pueda medir.
2. Dice qué está simplificado.
3. Se entiende en un celular de 375 px y no traba el desplazamiento de la página.
4. Se puede usar con teclado, y empieza en pausa si el equipo pide movimiento reducido.
5. Si no hay 3D, se ve el dibujo 2D.
6. El 3D se descarga aparte, sin demorar el texto.

Antes de promocionarlos, los tiene que revisar alguien de taller.

**Cómo está hecho:** el visor, en `_components/plate-stage.tsx`, sirve para cualquier dibujo; los materiales, el corte y el contorno, en `plate-kit.ts`; las medidas y el movimiento del motor, en `engine-model.ts`; sus piezas, en `engine-scene.tsx`, y el esquema 2D, en `figure-cycle.tsx`. Pruebas: `pnpm test:dibujos` y `pnpm test:dibujos:pantalla`. La lección de levas usa `valvetrain-model.ts` y `valvetrain-scene.ts` para las válvulas, y `drive-model.ts` y `drive-scene.tsx` para el mando. Lo que comparten los dibujos está en `engine-parts.ts`. La de piezas usa `piezas-scene.ts`, y la de reglaje, `reglaje-model.ts` y `reglaje-scene.ts`.
