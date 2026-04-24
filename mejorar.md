los documetnos por ahora se suben mediante url hay que cambiarlo a que se puedan
subir desde el dispositivo propio.
Lo que falta o tiene huecos importantes
1. Panel del usuario — vacío por completo
Es la parte más crítica. Un usuario que se registra no puede hacer absolutamente nada. Debería poder ver al menos:

Su dieta semanal asignada por el entrenador
Sus rutinas asignadas
Registrar sus entrenamientos (que el entrenador ya puede ver en "Progreso")


3. Perfil editable — ni entrenador ni usuario pueden modificar sus datos
Una vez registrados no hay forma de cambiar nombre, foto, peso, objetivo, etc.

4. Actividad diaria del usuario
El backend tiene un endpoint /api/actividad-diaria ya securizado para ROLE_USUARIO, pero no hay ninguna pantalla para registrar o ver esa actividad.

