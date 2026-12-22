# Publicar Nova Academy en Render

## Enlaces del despliegue

- Sitio: https://nova-academy-3kns.onrender.com/
- Acceso: https://nova-academy-3kns.onrender.com/ingresar
- API: https://nova-academy-api.onrender.com/api
- Estado de la API: https://nova-academy-api.onrender.com/api/health

Los servicios se crearon con el repositorio público. Para publicar cambios futuros,
sube los commits a GitHub y usa **Manual Deploy > Deploy latest commit** en Render.
Las credenciales están en las variables privadas del backend; las copias locales
de migración se encuentran en `.deployment/`, excluido de Git.

El proyecto actual usa React/Vite, una API Express y MySQL. El README original
describe la primera versión; publicar solo el frontend no publica la base de datos.

## 1. Preparar MySQL

Se necesita una instancia MySQL accesible desde el backend de Render. MySQL en tu
computadora no estará disponible mediante `localhost` desde Render.

Puedes usar un proveedor MySQL externo o alojarlo en Render mediante un servicio
privado Docker con disco persistente de pago. No se puede sustituir MySQL por
Render Postgres sin adaptar el código y las consultas.

Exporta tu base actual con DBeaver o mysqldump e impórtala en la instancia remota
para conservar usuarios, matrículas y pagos. No ejecutes los scripts de seed sobre
datos reales: incluyen cuentas de demostración y pueden insertar o modificar datos.
Si empiezas sin datos, `backend/config/schema.sql` contiene el esquema; adapta
`CREATE DATABASE` y `USE` al nombre y permisos que entregue el proveedor.

Para una presentación gratuita, TiDB Cloud Starter ofrece una cuota gratuita
para instancias compatibles con MySQL. Selecciona Starter y compatibilidad MySQL;
no selecciones un plan de pago. Antes de publicar, importaremos y verificaremos
el esquema y los datos en la instancia remota.

El backend admite `DB_SSL=true` para activar TLS con verificación de certificado.
Úsalo con TiDB Cloud. Otros proveedores pueden requerir un certificado CA propio;
en ese caso hay que añadirlo a la configuración sin desactivar la validación.

## 2. Publicar el backend

Sube los cambios a tu repositorio y, en Render, selecciona **New > Web Service**.
Conecta el repositorio y configura:

| Campo | Valor |
| --- | --- |
| Root Directory | `backend` |
| Language | Node |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Configura en **Environment** las variables `DB_HOST`, `DB_PORT`, `DB_USER`,
`DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `JWT_SECRET` y `JWT_EXPIRES_IN`. El archivo
`backend/.env.example` sirve como referencia. Render asigna `PORT` automáticamente.
Usa un secreto JWT aleatorio nuevo; los secretos y credenciales van solamente en
el backend, nunca en variables que empiecen por `VITE_`.

Espera el despliegue y copia la URL pública del backend. Comprueba los logs de
conexión a MySQL: `/api/health` comprueba el servidor, pero actualmente no realiza
una consulta a la base de datos.

## 3. Publicar el frontend

Selecciona **New > Static Site** y conecta el mismo repositorio:

| Campo | Valor |
| --- | --- |
| Root Directory | Dejar vacío (raíz del repositorio) |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| Environment: `VITE_API_URL` | `https://TU-BACKEND.onrender.com/api` |

En **Redirects/Rewrites**, añade:

| Source | Destination | Action |
| --- | --- | --- |
| `/*` | `/index.html` | Rewrite |

Esto permite abrir y recargar las rutas de React Router directamente. Si cambias
`VITE_API_URL`, vuelve a desplegar el frontend: Vite incorpora su valor al compilar.

## 4. Verificar

Abre el sitio, inicia sesión con una cuenta de la base importada y comprueba que
puedes consultar ciclos y matrículas. Recarga una ruta interna para verificar la
regla de Rewrite. Revisa cualquier error del backend en los logs de Render.

Parte de la aplicación todavía guarda cuotas y comprobantes en localStorage;
esos datos pertenecen a cada navegador y no se comparten por publicar el sitio.

El backend gratuito puede suspenderse tras un periodo sin actividad y tardar en
atender la primera solicitud. El frontend puede mostrar temporalmente datos de
demostración mientras la API no está disponible; confirma la conexión antes de
usar los datos para una demostración o registrar operaciones.

Referencias oficiales:
- https://render.com/docs/static-sites
- https://render.com/docs/web-services
- https://render.com/docs/free
- https://render.com/docs/deploy-mysql
