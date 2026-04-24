ALTER TABLE rutinas DROP CHECK <constraint_name>; ALTER TABLE rutinas ADD CONSTRAINT CHECK (nivel BETWEEN 1 AND 5)

🟡 MEDIOS (6 pendientes)
11. EntrenadorResponse — codigoAcceso visible en endpoints de admin
12. UsuarioRequest — @NotBlank en nombre ignorado por el nuevo update()
13. RutinaRequest — creadoPor y esPersonalizada como campos de entrada del cliente
14. MiDietaRequest — @NotBlank en usuarioId pero el service lo sobreescribe
15. RegistroEntrenamientoRequest — ídem al anterior
16. UsuarioService — altura asumida en cm sin validación de rango

🔵 BAJOS (4 pendientes)
17. "ROLE_ENTRENADOR" hardcodeado en 3 controladores
18. Mezcla .toList() / .collect(Collectors.toList()) en el proyecto
19. FirebaseAuthFilter no limpia SecurityContextHolder al fallar el token
20. AdminService lanza RuntimeException genérico no capturado por el GlobalExceptionHandler