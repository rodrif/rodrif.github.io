# Roadmap de `/app`

Este documento ordena el trabajo para convertir el prototipo de `/app` en una aplicación genérica para organizaciones que ofrecen turnos, clases, cursos, eventos y membresías. Debe servir para rubros distintos —por ejemplo, consultorios odontológicos, gimnasios y escuelas de música— sin incluir reglas de un rubro dentro del núcleo.

## Estado actual

La pantalla actual es un prototipo interactivo:

- Tiene navegación, resumen, listas de reservas, personas, eventos y servicios.
- Permite crear reservas, personas y eventos, y cambiar el estado de una reserva.
- Los datos son de ejemplo. Los servicios están definidos en el código.
- Los cambios viven en el estado de React: se pierden al recargar y no se comparten entre usuarios.
- No hay inicio de sesión, organizaciones reales, permisos ni persistencia.
- La agenda, filtros avanzados, edición, eliminación, inscripciones y notificaciones todavía no están conectados a operaciones reales.
- No hay planes de membresía, cuotas, pagos ni conciliación de cobros.

## Meta del MVP

Una organización puede configurar qué ofrece y gestionar personas, reservas, clases/cursos, eventos, membresías y cobros. Sus usuarios acceden según su rol; los datos quedan guardados en Supabase y aislados de otras organizaciones.

El núcleo debe ser común a todos los rubros. Los nombres visibles y las opciones del alta pueden adaptarse (por ejemplo, “paciente”, “socio” o “alumno”) mediante configuración o plantillas. Para controlar el alcance, se puede validar primero con un negocio piloto, pero sin fijar el esquema de datos a ese rubro.

## Decisión de arquitectura: GitHub Pages y Supabase

El proyecto usa `output: 'export'` y se publica como archivos estáticos en GitHub Pages. Para el primer MVP se puede conservar ese despliegue y conectar el navegador directamente a Supabase usando el cliente público de Supabase y políticas estrictas de Row Level Security (RLS).

- Las claves `NEXT_PUBLIC_*` quedan visibles en el JavaScript público. El URL del proyecto y la clave publicable/anon son identificadores públicos; **RLS es la barrera de seguridad**.
- Nunca incluir la `service_role` key en el navegador, en variables `NEXT_PUBLIC_*` ni en artefactos de GitHub Pages.
- Con exportación estática no se pueden usar Route Handlers, Server Actions ni middleware de Next.js como backend. Si más adelante hacen falta operaciones privilegiadas en servidor, webhooks o integraciones privadas, habrá que mover la app a un hosting con servidor o agregar una API independiente.
- Supabase Edge Functions pueden cubrir operaciones privadas compatibles con el proyecto estático, por ejemplo crear una preferencia de pago y recibir/validar webhooks. Las credenciales del proveedor de pago viven solo como secretos de la función; nunca en el cliente.
- Las variables públicas de GitHub Pages se compilan dentro del bundle. Deben configurarse en el entorno del workflow antes de `pnpm build`, y la app debe mostrar un estado claro si faltan.
- Configurar en Supabase los orígenes y URLs de retorno de autenticación para desarrollo y producción.

## Etapas

### 0. Definir reglas del producto

- [ ] Confirmar si una cuenta puede pertenecer a varias organizaciones; diseñar desde el inicio para múltiples organizaciones.
- [ ] Definir roles iniciales: `owner`, `admin` y `member`, y qué acciones permite cada uno.
- [ ] Definir conceptos neutrales: organización, sede, persona, oferta, reserva, sesión, inscripción, plan, cuota y pago.
- [ ] Definir cómo personalizar etiquetas (“persona”, “alumno”, “socio”, “paciente”) sin duplicar tablas ni lógica por rubro.
- [ ] Definir plantillas iniciales por tipo de negocio que solo configuren etiquetas, campos opcionales y funciones visibles; evitar forks del producto para cada rubro.
- [ ] Acordar qué información personal se necesita guardar. Empezar con la mínima; no guardar historia clínica ni datos sensibles que no sean necesarios para reservar.
- [ ] Definir reglas de agenda: turnos individuales y grupales, sesiones recurrentes, duración, horarios laborales, sedes, profesionales/recursos, cancelaciones, tolerancia a solapamientos y zona horaria.
- [ ] Definir planes de membresía, beneficios, ciclos de cobro, vencimientos, período de gracia, pausa, cancelación y qué ocurre ante una cuota impaga.
- [ ] Definir si los cursos se cobran completos o en cuotas, cómo se mide la capacidad y qué pasa con devoluciones/cancelaciones.
- [ ] Elegir el proveedor de pagos para el primer mercado y confirmar qué medios, monedas y tipos de cobro soporta; mantener el dominio independiente del proveedor.
- [ ] Usar `America/Argentina/Buenos_Aires` como valor inicial de zona horaria de la organización, editable luego.

**Salida:** glosario y reglas comunes acordados; cualquier función exclusiva de un rubro queda como configuración o módulo opcional.

### 1. Crear la base de Supabase

- [ ] Crear el proyecto Supabase de desarrollo y guardar URL y clave publicable en `.env.local` (archivo ignorado por Git).
- [ ] Crear migraciones SQL versionadas en `supabase/migrations/`; no depender de cambios manuales hechos solo desde el panel.
- [ ] Crear el esquema inicial:
  - `profiles`: perfil asociado a `auth.users`.
  - `organizations`: nombre, tipo de negocio, zona horaria y configuración/etiquetas.
  - `organization_memberships`: usuario, organización y rol.
  - `locations`: sedes/espacios, dirección y zona horaria si difiere de la organización.
  - `people`: contacto y etiquetas o roles de la persona dentro de la organización.
  - `offerings`: catálogo común con tipo (turno, clase, curso, evento o membresía), nombre, descripción, precio/moneda y estado.
  - `resources`: profesionales, instructores, salas, canchas o equipamiento reservable.
  - `availability_rules`: horarios semanales y excepciones por sede/recurso.
  - `sessions`: ocurrencias concretas de clases, cursos y eventos, con responsable, sede y capacidad.
  - `reservations`: persona, oferta, sede/recurso, inicio, fin y estado para turnos o cupos.
  - `enrollments`: inscripción de una persona a un curso, clase o evento.
  - `membership_plans`: precio, ciclo, beneficios y reglas del plan.
  - `memberships`: suscripción de una persona a un plan y su estado/ciclo actual.
  - `charges` y `payments`: cuotas/cargos esperados y pagos recibidos, con referencia externa del proveedor; no almacenar datos de tarjeta.
- [ ] Agregar `organization_id` a cada entidad de negocio, claves foráneas, restricciones, índices y marcas de creación/actualización.
- [ ] Mantener separados los conceptos que tienen ciclos distintos: una oferta puede tener sesiones, una persona puede reservar o inscribirse, y una membresía puede generar cargos periódicos.
- [ ] Habilitar RLS en todas las tablas de negocio. Cada lectura o escritura debe comprobar que `auth.uid()` pertenece a la organización de la fila; validar también el rol para las escrituras administrativas.
- [ ] Probar políticas con dos organizaciones y dos usuarios; comprobar que no se puedan leer ni modificar datos cruzados manipulando el cliente.
- [ ] Agregar datos de demostración mediante una semilla SQL de desarrollo, sin personas reales.
- [ ] Generar tipos TypeScript desde el esquema y usarlos en el cliente.

**Salida:** migraciones reproducibles, RLS habilitado y pruebas de aislamiento entre organizaciones aprobadas antes de conectar datos reales.

### 2. Conectar Supabase y agregar autenticación

- [ ] Instalar y configurar el cliente de Supabase para el navegador; centralizar la creación del cliente y los tipos.
- [ ] Agregar variables documentadas: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (o la clave publicable que indique Supabase).
- [ ] Implementar acceso y cierre de sesión, recuperación de acceso y manejo de sesión expirada.
- [ ] Crear el perfil al registrar/invitar a una cuenta y permitir aceptar una invitación a una organización.
- [ ] Agregar selector de organización cuando el usuario pertenezca a más de una.
- [ ] Proteger visualmente la app sin sesión y ocultar acciones no permitidas por rol. La autorización real sigue estando en RLS, no solo en la interfaz.
- [ ] Configurar URLs permitidas de Auth para localhost y el dominio de GitHub Pages.

**Salida:** un usuario no autenticado no ve datos; cada usuario autenticado ve solo organizaciones a las que pertenece.

### 3. Persistir personas, servicios y eventos

- [ ] Reemplazar los arreglos de ejemplo por consultas a Supabase para la organización activa.
- [ ] Implementar altas, edición, detalle y archivo/eliminación lógica de personas.
- [ ] Convertir “Servicios” en un catálogo de ofertas configurable: turno, clase, curso, evento o plan de membresía.
- [ ] Implementar altas, edición, activación/desactivación y detalle de ofertas, con campos comunes y opciones por tipo.
- [ ] Implementar eventos y sesiones de clases/cursos; permitir definir capacidad e instructores/recursos cuando corresponda.
- [ ] Agregar inscripciones con control atómico de capacidad para impedir sobreventa de lugares.
- [ ] Implementar búsqueda, filtros, orden y paginación en datos persistidos.
- [ ] Añadir validaciones de formulario y mensajes de error útiles; mantener estados de carga, lista vacía y error de conexión.

**Salida:** al recargar o iniciar sesión desde otro dispositivo, los datos siguen disponibles y las operaciones respetan la organización y el rol.

### 4. Reservas, clases y agenda confiables

- [ ] Guardar inicio y fin como timestamps con zona horaria; conservar en la organización su zona horaria para presentar fechas correctamente.
- [ ] Relacionar cada reserva con una persona y un servicio; permitir asignar profesional/recurso si aplica.
- [ ] Soportar tanto turnos individuales (dentista, consulta) como cupos de grupo (gimnasio, clase de música).
- [ ] Implementar agenda diaria, semanal y mensual, filtros por persona, oferta, sede, estado y responsable.
- [ ] Implementar series de sesiones para clases/cursos recurrentes, con edición o cancelación de una sesión individual o de toda la serie.
- [ ] Agregar disponibilidad laboral y excepciones (feriados, licencias, bloqueos).
- [ ] Definir y validar estados: pendiente, confirmada, cancelada y completada; registrar quién y cuándo los cambió.
- [ ] Evitar reservas solapadas en la base, además de comprobarlo en la UI. Evaluar una restricción Postgres de rangos/exclusión por profesional o recurso para que dos solicitudes simultáneas tampoco ocupen el mismo horario.
- [ ] Definir reglas para cancelaciones, reprogramaciones, reservas pasadas y capacidad de actividades grupales.

**Salida:** dos personas no pueden reservar el mismo recurso y horario al mismo tiempo; los cambios se ven reflejados correctamente en la agenda.

### 5. Membresías, cuotas y pagos

- [ ] Crear planes de membresía con vigencia, ciclo mensual/anual, beneficios y límites (por ejemplo, clases incluidas o acceso a una sede).
- [ ] Asociar una membresía activa a una persona y mostrar estado, vencimiento, próxima cuota y deuda.
- [ ] Generar cargos/cuotas de forma idempotente para que los reintentos no dupliquen cobros.
- [ ] Integrar un proveedor de pagos mediante Supabase Edge Functions; implementar creación de checkout/preferencia y recepción/verificación de webhooks.
- [ ] Registrar pagos conciliados con cargos, monto, moneda, fecha, estado y referencia del proveedor; nunca tomar la respuesta del navegador como comprobante de pago.
- [ ] Definir flujos de pago único, cuotas de curso y cobro recurrente de membresía según lo que permita el proveedor elegido.
- [ ] Implementar fallos, reintentos, reembolsos, cancelación y cambio de medio de pago con estados visibles.
- [ ] Permitir registrar pagos manuales (por ejemplo, efectivo o transferencia) con permisos y auditoría.
- [ ] No guardar números de tarjeta ni CVV; el proveedor de pagos procesa los datos sensibles.

**Salida:** cada cargo tiene un estado verificable; el estado de membresía se deriva de reglas explícitas y eventos de pago confirmados.

### 6. Hacer que el dashboard refleje datos reales

- [ ] Calcular métricas desde las reservas, personas, eventos e inscripciones de la organización activa; eliminar contadores inventados.
- [ ] Definir períodos del gráfico y filtros de fecha que cambien los datos mostrados.
- [ ] Agregar indicadores de carga, error, ausencia de actividad y acceso denegado.
- [ ] Revisar zona horaria y límites de día/semana para que “hoy” y los períodos coincidan con la organización.

**Salida:** cada número del dashboard se puede explicar a partir de datos reales y cambia al filtrar el período.

### 7. Operación, privacidad y calidad

- [ ] Decidir política de retención, exportación y eliminación de datos personales; documentarla antes del uso con pacientes.
- [ ] Mantener secretos fuera del repositorio y del bundle público; revisar los logs para no imprimir datos personales.
- [ ] Agregar registro de auditoría para cambios relevantes (permisos, reservas, cancelaciones y membresías).
- [ ] Configurar backups y un procedimiento de restauración del proyecto Supabase.
- [ ] Agregar pruebas de RLS, validaciones de formularios, reglas de agenda y flujos de usuario.
- [ ] Probar en móvil, teclado, lector de pantalla y navegadores objetivo.
- [ ] Configurar entornos separados de desarrollo y producción, migraciones y variables de GitHub Actions.
- [ ] Confirmar los requisitos legales y de privacidad aplicables antes de guardar datos de salud o usar la app en producción.

**Salida:** no se publica con datos reales hasta verificar permisos, aislamiento, respaldo y recuperación.

### 8. Después del MVP

- [ ] Formulario público de reserva, con disponibilidad segura, protección contra abuso y confirmación al usuario.
- [ ] Recordatorios por email/WhatsApp y preferencias de notificación.
- [ ] Lista de espera, recurrencias, pagos y comprobantes, si el uso real los necesita.
- [ ] Adjuntos con Supabase Storage y políticas propias, solo si hay un caso de uso claro.
- [ ] Importación/exportación CSV y reportes.
- [ ] Integraciones con calendarios externos.

## Orden sugerido

1. Acordar glosario, permisos y reglas comunes para los rubros iniciales.
2. Crear Supabase, migraciones, esquema multi-organización y RLS.
3. Implementar autenticación, organizaciones, sedes y roles.
4. Persistir personas y catálogo genérico de ofertas.
5. Completar turnos, sesiones recurrentes e inscripciones.
6. Implementar membresías, cuotas y pagos con el proveedor elegido.
7. Conectar dashboard y mejorar estados de error/carga.
8. Verificar privacidad, pagos, aislamiento, pruebas y despliegue con usuarios de prueba.

## Criterio general para considerar terminada una función

La función tiene datos persistidos, validaciones, permisos verificados en la base, estados de carga/error/vacío, comportamiento usable en móvil y pruebas del caso normal y de acceso no autorizado. La interfaz por sí sola no cuenta como implementación completa.
