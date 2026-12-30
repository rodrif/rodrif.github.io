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
| 3 | Lección 2.3 "Cilindrada y compresión" | En revisión |
| 4 | Lecciones 2.4 "Par y potencia" y 2.5 "Cuántos cilindros" | Pendiente |
| 5 | Caso final de la sección 2 y prueba con 3 a 5 personas (MVP) | Pendiente |
| 6 en adelante | Una sección por sprint: 1, 3, 4, 5, 6, 7, 8, 9, 10, 11 y 12 | Pendiente |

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
| Como alumno, resuelvo retos | Tres objetivos que se marcan al cumplirse |
| Como alumno, compruebo y diagnostico | 5 preguntas y el caso de detonación en tres pasos |
| Como equipo, no releemos el libro | Las páginas usadas quedan anotadas en docs/libro |

## Ideas para más adelante

- Sonido del motor sincronizado.
- Cuentas, grupos y panel docente.
- Modo presentación para clase.
