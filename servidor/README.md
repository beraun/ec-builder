# El servidor de acciones

La herramienta es una aplicación de página única que habla con UN solo endpoint: recibe peticiones POST con `{ action, args }` y devuelve JSON. Las 25 acciones (proyectos, criterios, palomitas, adjuntos, perfiles, ajustes), más 2 reservadas a la instalación original, viven en `index.mjs`, en un solo archivo de Node sin dependencias de framework.

## Modo local (el de `local.mjs`)

```
node local.mjs
```

Un solo proceso escucha en `http://127.0.0.1:8787`, sirve el cliente compilado (si existe `../app/client/dist`) y atiende el endpoint de acciones en la ruta dedicada **`/api`**. La API está cerrada al propio sitio: solo acepta POST con cuerpo JSON llegados del mismo origen local (se validan Host y Origin); no hay CORS abierto, así que una página de otro origen abierta en el mismo navegador no puede tocar el expediente. Los datos se guardan así:

- **Base de datos:** un archivo SQLite, `constructor.db`, en esta misma carpeta. SQLite viene dentro de Node (`node:sqlite`): no se instala ni se administra ningún motor.
- **Adjuntos:** archivos en la carpeta `adjuntos/`, servidos por el mismo proceso en `/adjuntos/…`.
- **Identidad:** ninguna. Sin autenticación, todos los datos son del operador local (`U#local`).

No hace falta `npm install` para este modo. La única función que usa paquetes externos es el corrector ortográfico (`nspell` + `dictionary-es`, declarados como dependencias opcionales): instálalos solo si lo quieres.

Variables de este modo: `PORT` (8787), `SQLITE_PATH` (`./constructor.db`), `ADJUNTOS_DIR` (`./adjuntos`), `CLIENT_DIST` (`../app/client/dist`).

## Modo nube (multiusuario)

El mismo `index.mjs` corre como función tras una API HTTP. Necesita:

1. **Un ejecutor de funciones HTTP** que reciba el POST y devuelva la respuesta (una función serverless, un contenedor o un proceso Node con un adaptador mínimo).
2. **Una tabla llave-valor** para los datos de cada usuario (clave de partición `pk`, clave de ordenación `sk`; el mapa completo de claves está comentado en `index.mjs`).
3. **Almacén de objetos** para los adjuntos (los binarios no van en la tabla; la tabla guarda la referencia y las descargas se firman por 1 h).
4. **Un proveedor de identidad OIDC**: si tu API valida un JWT antes de invocar la función, la identidad llega en los claims ya validados y los datos se aíslan por usuario (`pk = "U#<sub>"`). En este modo la identidad es **obligatoria por defecto**: una petición sin claims se rechaza, para que un despliegue público nunca trate a todos como el mismo operador. Solo se desactiva con `AUTH_REQUERIDA=0` explícito (no lo hagas en un despliegue público).

Variables de este modo: `TABLE_NAME` (la tabla) y `BUCKET_NAME` (el almacén). Para probar contra servicios compatibles en tu máquina: `DDB_ENDPOINT` y `S3_ENDPOINT`. Las dependencias de este modo (el SDK de la nube y el corrector) están declaradas como opcionales en `package.json`: `npm install` las trae todas.

Ojo con los adjuntos si tu API HTTP tiene límite de carga (una invocación síncrona típica admite ~6 MB): el cliente acepta imágenes de hasta 9 MB antes de codificarlas; baja ese límite en el cliente si tu puerta de enlace es más estricta.

## Acceso por invitación (opcional, solo modo nube con identidad)

`trigger.mjs` es un disparador de registro para un proveedor de identidad con interfaz hospedada: antes de crear una cuenta, comprueba el correo contra una lista de invitados guardada en la misma tabla (`pk = "ALLOWLIST"`, `sk = <correo en minúsculas>`). Sin fila en la lista, el registro se rechaza con un mensaje en español. Estar en la lista no sustituye la verificación del correo: en el alta propia, la cuenta se confirma con el código del servicio; en el alta con proveedor externo, el disparador exige que el proveedor haya verificado el correo. Si prefieres registro abierto, simplemente no conectes el disparador.

## Implementación de referencia

La implementación de referencia del autor corre en su nube: la función como serverless, la tabla como llave-valor administrada, los adjuntos en su almacén de objetos y la identidad en su servicio OIDC. Llevarlo a otro proveedor es traducir esas piezas (ejecutor, tabla, objetos e —si la quieres— identidad); la lógica de las acciones no cambia.

## El cliente

El cliente se compila desde `app/` (ver el README principal) y se sirve como sitio estático desde cualquier hospedaje. Antes de compilar, ajusta `app/client/src/config.ts`: `API_URL` siempre; el dominio y el ID de tu proveedor de identidad solo si pones `LOGIN_REQUERIDO = true`.
