los documetnos por ahora se suben mediante url hay que cambiarlo a que se puedan
subir desde el dispositivo propio.
Lo que falta o tiene huecos importantes
DROP TABLE IF EXISTS actividad_diaria;



Supabase es PostgreSQL gestionado, así que el script que ya tienes es 100% compatible. Hay 4 detalles propios de Supabase que importan: tipo de conexión (pooler vs directa), SSL obligatorio, gestión de secretos, y un par de cosas de Hibernate dependiendo del pooler. Te lo doy paso a paso.

1. Crear proyecto en Supabase
Crea cuenta en https://supabase.com → New Project.
Pon nombre, región cercana (Frankfurt / West Europe si estás en España), y una contraseña fuerte para el usuario postgres — esta es la que usa la app, guárdala.
Espera ~2 min a que se aprovisione.
En Supabase la BD ya está creada (postgres), no creas otra. El usuario por defecto es postgres. No hay que ejecutar CREATE DATABASE ni CREATE USER.

2. Elegir tipo de conexión (importante)
Supabase ofrece 3 formas de conectar. Para Spring Boot la correcta es el Session Pooler. Razones:

Tipo	Puerto	Cuándo usar	Compatible con tu app
Direct	5432	Migraciones puntuales	No recomendado (IPv6 en plan free)
Session pooler	5432 (host con pooler.supabase.com)	Apps con HikariCP + JPA	Sí — recomendado
Transaction pooler	6543	Serverless / Lambda	Requiere desactivar prepared statements en Hibernate
En el panel: Project Settings → Database → Connection string → "Session pooler" y copia el string JDBC. Tendrá esta forma:


jdbc:postgresql://aws-0-eu-west-1.pooler.supabase.com:5432/postgres?user=postgres.PROJECT_REF&password=...
3. Configurar credenciales fuera del código
Ya tienes application.yaml preparado para leer un .env.properties (línea optional:file:./.env.properties). Aprovéchalo.

Crea gymapp/.env.properties en la raíz del módulo:


spring.datasource.url=jdbc:postgresql://aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require
spring.datasource.username=postgres.TU_PROJECT_REF
spring.datasource.password=LA_PASSWORD_QUE_GUARDASTE
Sustituye aws-0-eu-west-1 por la región que te muestre Supabase, y TU_PROJECT_REF por la cadena tipo abcdefghijklmnop del usuario.

Importante: añade .env.properties al .gitignore para no subir credenciales. Y quita las credenciales hardcodeadas del application.yaml. Lo dejo en el siguiente paso.

4. Ajustar application.yaml
Cambiamos el yaml para que en local lea de .env.properties y en producción/Supabase lea variables de entorno. Te paso el diff.

Read c:\Users\javier.herrera\Desktop\TFG.FITTRACKER\gymapp\src\main\resources\application.yaml
Te dejo cómo debería quedar el yaml: sin credenciales hardcodeadas, con defaults sanos para localhost y configuración recomendada de HikariCP para Supabase pooler.

Edit c:\Users\javier.herrera\Desktop\TFG.FITTRACKER\gymapp\src\main\resources\application.yaml
Added 6 lines
Globpattern: ".gitignore"
Found 2 files
Read c:\Users\javier.herrera\Desktop\TFG.FITTRACKER\gymapp\.gitignore
.env.properties ya está en .gitignore. Sigo con el plan.

5. Ejecutar el script SQL en Supabase
Tienes 2 opciones, elige la que prefieras:

Opción A — SQL Editor web (más sencillo, recomendado primera vez)
Supabase dashboard → SQL Editor (icono </> en la barra lateral).
New query.
Copia el contenido completo de gym_appDB.sql y pégalo.
Pulsa Run.
Verifica en Table Editor que aparecen las 13 tablas.
Opción B — psql desde tu PC
Coge el comando que aparece en Supabase: Project Settings → Database → Connection string → "PSQL". Será algo así:


& "C:\Program Files\PostgreSQL\17\bin\psql.exe" "postgresql://postgres.TU_PROJECT_REF:PASSWORD@aws-0-eu-west-1.pooler.supabase.com:5432/postgres" -f "gymapp\src\main\resources\db.migration\gym_appDB.sql"
6. Arrancar la app contra Supabase
Como ya tienes .env.properties configurado (paso 3), simplemente arranca la app. Spring Boot leerá las credenciales del archivo y se conectará a Supabase en lugar de a localhost.

Si quieres alternar entre local y Supabase sin tocar archivos, deja localhost en el yaml y solo añade el archivo .env.properties cuando quieras usar Supabase. Si renombras el archivo a .env.properties.supabase, Spring Boot lo ignorará.

7. Verificaciones críticas (lo que más suele fallar)
Problema	Síntoma	Solución
SSL	SSLException al conectar	Asegúrate de que la URL termina en ?sslmode=require
Username mal puesto	password authentication failed	El usuario con pooler es postgres.PROJECT_REF, no solo postgres
Hibernate validate falla	Schema-validation: missing table/column	El script SQL se ejecutó contra el proyecto incorrecto o algún CHECK chocó — revisar SQL Editor logs
Pool saturado	HikariPool — connection is not available	Tu plan free de Supabase tiene un máximo. El maximum-pool-size: 10 que dejé es seguro para plan free
Cold start lento	Primera conexión tarda 5-10s	Normal en Supabase con tier free, no es bug
8. Endurecer producción (opcional pero recomendado)
No subir firebase-service-account.json: ya está en .gitignore. Para producción real, cárgalo desde una variable de entorno o secret manager en lugar de resources/.
Backups: Supabase hace backup diario automático en plan free (retención 7 días).
Row Level Security (RLS): Supabase la habilita por defecto en tablas creadas vía Dashboard, pero no la añade automáticamente a tablas creadas con tu script SQL. Como tu autenticación va por Firebase + Spring Security (no por auth.users de Supabase), no necesitas RLS — la app es el único cliente que toca la BD con credenciales de servicio. Si en algún momento expones la API REST de Supabase directamente desde el frontend, ahí sí harían falta políticas RLS.
Connection pooler timeout: Supabase mata conexiones inactivas pasados unos minutos. El max-lifetime: 1800000 (30 min) que dejé previene que HikariCP reuse una conexión muerta.
Resumen del orden
Crear proyecto en Supabase + guardar password del usuario postgres.
Copiar Session pooler connection string desde Settings → Database.
Crear gymapp/.env.properties con URL + user + password (ya en gitignore).
Ejecutar gym_appDB.sql en el SQL Editor de Supabase.
Arrancar la app — Hibernate validará el esquema y confirmará que todo cuadra.
¿Quieres que continuemos primero con el PostgreSQL local (terminar lo que estábamos haciendo) y dejamos Supabase como paso siguiente, o saltas directamente a Supabase?

