🟠 ALTOS (bugs de lógica o datos incorrectos)
6. db.migration/gym_appDB.sql:79 — Constraint de nivel incorrecto
La BD define nivel INT CHECK (nivel BETWEEN 1 AND 3) pero el frontend permite seleccionar niveles 1–5. Cualquier rutina con nivel 4 o 5 fallará a nivel de base de datos con un error de constraint violation.

7. RutinaMapper.java:22 — creadoPor se lee del request (campo muerto/peligroso)
toDomain(RutinaRequest) mapea creadoPor(request.getCreadoPor()). El RutinaService.save() lo sobreescribe con authentication.getName(), pero la asignación en el mapper es engañosa y crea confusión sobre quién establece ese campo.

8. Todos los update() de persistence adapters — Upsert silencioso
ActividadDiariaPersistenceAdapter:36, EntrenadorPersistenceAdapter:52, RecetaPersistenceAdapter, EjercicioPersistenceAdapter, RutinaPersistenceAdapter — todos llaman a repository.save() directamente sin verificar que el registro existe. Si se pasa un id inexistente, JPA hace un INSERT silencioso en lugar de devolver 404.

9. UsuarioController.java — GET /api/usuarios/** bloqueado para entrenadores
SecurityConfig.java:61 restringe /api/usuarios/** a ROLE_USUARIO. Si desde la pantalla de detalle de cliente se intenta llamar a GET /api/usuarios/{clienteId} con el token del entrenador, la petición falla con 403. El entrenador no tiene ningún endpoint para obtener el perfil completo de un cliente individual.

10. SecurityConfig.java — GET /api/entrenadores/{id} sin regla explícita
El GET /api/entrenadores/{id} no tiene regla específica y cae en anyRequest().authenticated(). Cualquier rol (usuario, admin, entrenador) puede obtener el perfil de cualquier entrenador. Incluye codigoAcceso, estado, fechaAprobacion...

🟡 MEDIOS (inconsistencias y validaciones faltantes)
11. EntrenadorResponse.java — Expone codigoAcceso en todos los endpoints
El DTO de respuesta devuelve codigoAcceso incluso en endpoints de admin (GET /api/admin/entrenadores) donde ese campo no debería ser visible para el admin.

12. UsuarioRequest.java:21 — nombre es @NotBlank pero update() lo ignora
El nuevo UsuarioService.update() (modificado hoy) nunca usa request.getNombre(). La anotación @NotBlank hace que el frontend deba enviar siempre un nombre aunque no se use, lo que genera confusión en la API.

13. RutinaRequest.java — Incluye creadoPor y esPersonalizada como campos de entrada
El cliente puede enviar cualquier valor para creadoPor (aunque el service lo sobreescriba). esPersonalizada también viene del cliente cuando debería decidirlo el servidor. Campos que no deberían estar en un DTO de request.

14. MiDietaRequest.java — usuarioId con @NotBlank pero se sobreescribe en el service
MiDietaService.saveForUser() siempre ignora el usuarioId del request y usa el del token. La validación @NotBlank es redundante y confunde el contrato de la API.

15. RegistroEntrenamientoRequest.java — Mismo problema que #14
usuarioId tiene @NotBlank pero RegistroEntrenamientoController:70 sobreescribe con authentication.getName().

16. AuthController.java — Error en la condición de retorno para email vacío
Si email es blank, devuelve ResponseEntity.badRequest().build() dentro de un método con tipo de retorno ResponseEntity<Void>. Compila correctamente, pero conceptualmente el badRequest() se usa tanto para "email vacío" como podría usarse para "email inválido", sin distinguir el motivo en el response body.

🔵 BAJOS (calidad de código, inconsistencias menores)
17. RutinaController.java:40 — Comparación de rol con String literal hardcodeado
a.getAuthority().equals("ROLE_ENTRENADOR") — string duplicado. El mismo patrón aparece en EjercicioController y RecetaController. Si el nombre del rol cambia, hay que buscar todos los literales.

18. UsuarioService.java (nuevo código) — Fórmula Harris-Benedict usa getAltura() en cm
La implementación asume que la altura está en centímetros (fórmula correcta), pero el registro de usuario no tiene unidad definida ni validación del rango. Si alguien registra 1.75 (metros) en lugar de 175 (cm), el cálculo de calorías será incorrecto (~10× más bajo de lo esperado).

19. Inconsistencia en .collect(Collectors.toList()) vs .toList()
Algunos services usan la API de Java 16+ .toList() y otros usan .collect(Collectors.toList()). Ejemplo: UsuarioService:25 usa .toList(), MiDietaController:30 usa Collectors.toList().

20. FirebaseAuthFilter — No limpia el SecurityContextHolder si el token falla
Si falla la verificación del token, el método hace return sin llamar a SecurityContextHolder.clearContext(). En teoría podría quedar contexto de una petición anterior si el framework lo reutiliza.