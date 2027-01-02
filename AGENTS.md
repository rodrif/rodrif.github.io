# Pruebas de MotorVivo

- `pnpm test:sim`: modelo del simulador, sin navegador. Tarda más de un minuto.
- `pnpm test:sim:pantalla`: resuelve los casos en Chrome. Necesita `pnpm dev` corriendo; las capturas quedan en `scripts/motorvivo/capturas/`, fuera de git.
- `pnpm test:sim:firefox`: recarga los simuladores en Firefox y comprueba que no haya errores de hidratación. Necesita `geckodriver` y `pnpm dev`.
- `pnpm test:teoria`: glosario, preguntas, enlaces y que las lecciones cubran lo que piden los casos. `pnpm test:teoria:pantalla` las recorre en Chrome y necesita `pnpm dev`.
- `pnpm test:dibujos`: mecánica de los dibujos 3D (biela, pistón, válvulas, levas y mando), sin navegador.
- `pnpm test:dibujos:pantalla`: recorre los dibujos en Chrome a 1280, 820 y 375 px, con y sin WebGL; con `ciclo`, `levas`, `reglaje` o `piezas` al final recorre uno solo. Necesita `pnpm dev` corriendo; las capturas quedan en `scripts/motorvivo/capturas/`.
- `pnpm lint`, `pnpm exec tsc --noEmit` y `pnpm build` antes de entregar.
- Los scripts de prueba van en `scripts/motorvivo/`, no en `/tmp`.
- El commit y el push los hace el usuario.
