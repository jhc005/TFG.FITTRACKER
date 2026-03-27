Lo que Firebase ya protege
El login no es atacable por fuerza bruta desde tu app. Firebase bloquea cuentas automáticamente tras intentos fallidos y gestiona rate limiting de autenticación. Eso está cubierto sin que hagas nada.

Vulnerabilidades reales ahora mismo
2. Falta control de propiedad en DELETE/PUT por ID
Cualquier usuario autenticado puede borrar registros que no son suyos si adivina el ID:

DELETE /api/registros/{id} — no verifica que el registro sea tuyo
DELETE /api/mi-dieta/{id} — igual
DELETE /api/vinculacion/{id} — cualquier usuario puede desvincular a otro
PUT/DELETE /api/ejercicios/{id} — un entrenador puede modificar ejercicios de otro entrenador
PUT/DELETE /api/rutinas/{id} — mismo problema
PUT/DELETE /api/recetas/{id} — mismo problema
3. usuarioId en el body de registros
POST /api/registros acepta el usuarioId en el cuerpo de la petición. Un usuario puede crear registros de entrenamiento a nombre de otro usuario simplemente poniendo su UID en el body.

4. Sin configuración CORS
Cualquier origen web puede hacer peticiones a tu API. Un sitio malicioso podría hacer peticiones en nombre de un usuario autenticado desde el navegador.

5. Sin límite de tamaño en peticiones
Se pueden enviar payloads enormes para intentar agotar memoria.

Prioridad de corrección
Vulnerabilidad	Dificultad de explotar	Impacto
Sin rate limiting	Fácil	Alto
DELETE/PUT sin ownership	Fácil (solo hay que iterar IDs)	Medio-alto
usuarioId en body de registros	Fácil	Medio
Sin CORS	Medio	Medio
Sin límite de payload	Fácil	Medio
¿Quieres que corrija alguno de estos ahora?

6.
1. Cabecera X-Forwarded-For es manipulable
Tu filtro confía en esa cabecera para obtener la IP. Un atacante puede poner cualquier IP falsa ahí:


X-Forwarded-For: 1.2.3.4   → límite fresco
X-Forwarded-For: 1.2.3.5   → otro límite fresco
Esto se soluciona si despliegas la app detrás de un reverse proxy (Nginx, etc.) que sobrescriba esa cabecera. Para un TFG sin proxy es un riesgo real.

2. Múltiples IPs (ataque distribuido)
Si el atacante usa distintas IPs reales (VPN, proxies, botnet) el límite por IP no sirve de nada. Esto ya requeriría soluciones más avanzadas como Cloudflare o similares.

3. Memoria no compartida
Los contadores están en memoria del proceso. Si el servidor se reinicia los límites se resetean. Y si en el futuro escalas a varias instancias, cada una tendría su propio contador independiente.