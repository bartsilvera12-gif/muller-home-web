# Muller Home · página web de la agencia de fotografía

    node servidor.mjs            →  http://localhost:4327

Sin dependencias ni compilación. El panel de administración es el ERP (`mullerhome.neura.com.py`):

- **Propiedades, fotos y destacadas:** Inmobiliaria › Propiedades, en la ficha de cada una. Las fotos se comprimen solas al subirlas.
- **Planes, portada, WhatsApp, producciones y agentes:** Fotografía › Planes y página web.
- **Visitas y contrataciones** que se piden en el sitio: entran al CRM.

La conexión está en `js/erp.js`. Los datos de `js/datos.js` son de ejemplo y se muestran hasta que en Planes y página web se prende "Mostrar los datos del ERP en la página". En localhost no se conecta, salvo con `?erp=http://localhost:3000`.
El portal de clientes usa accesos reales: la gente crea su cuenta gratis en `#/cuenta` según lo que es (busca, dueño, agente o inmobiliaria). Dueños, agentes e inmobiliarias ven los planes y piden uno, que se acepta en Fotografía › Clientes y entregas (ahí también se crean a mano), y ahí se suben los archivos que descargan. Con un plan activo, o si el equipo lo habilita en su ficha, cargan propiedades, que salen cuando el equipo las aprueba en Fotografía › Clientes y entregas › Propiedades. En localhost hace falta `?erp=`.

| Propiedad | `/propiedad/<código>/<título>`. `api/sitio.mjs` (función de Vercel) le agrega a `index.html` la foto, el precio y los datos para WhatsApp y Google, y arma `/sitemap.xml` y `/robots.txt`. La foto en JPG la entrega el ERP. Los enlaces de antes (`#/propiedad/<código>`) siguen andando. |
| Sitio | `#/`, `#/propiedades`, `#/inmobiliarias`, `#/inmobiliaria/<id>`, `#/noticias` |
|---|---|
| Cuentas | `#/acceso`, `#/olvide` (el pedido llega al ERP, a Fotografía › Clientes y entregas, y el equipo da la contraseña), `#/cuenta`, `#/cuenta/<tipo>`, `#/portal` y, con sesión, `#/portal/guardadas`, `/propiedades`, `/cargar` y, para una inmobiliaria, `/equipo` (perfil y agentes). En Inmobiliarias asociadas figuran las que el equipo marca en su ficha del ERP. Todos menos quien busca y los agentes de una inmobiliaria: `/entregas`, `/planes`, `/servicios`, `/producciones`, `/contratar`. Los precios no están en este repositorio: los trae el ERP con la sesión iniciada. |

## Marca (BRAND Muller Home 2027.pdf)
- `marca/`: vectores extraídos del PDF, sin redibujar, con los HEX que indica el manual. El logotipo va siempre sobre blanco: el manual no define versión en negativo.
- Colores: `#3C3D7B`, `#FFCC29`, `#FEFEFE`, `#4B4B4D` y sus mezclas con blanco. Nada más.
- **Tipografía provisoria.** Oficiales: Lemon/Milk y Leelawadee. Mientras no estén los archivos con licencia web se usan League Spartan y Leelawadee UI (Windows) o Noto Sans. Se cambian en los dos `@font-face` de `estilo.css`.

## Fotografías reales
Las fotos son de banco (Pexels, ver `fotos/CREDITOS.md`) y temporales. Para reemplazar una: guardar la nueva con el mismo nombre en `fotos/` (JPG, 1600 px de ancho) y correr `python fotos/generar.py ID`, que arma las versiones livianas de `fotos/web/`. Para agregar una: sumarla también a `FOTOS` y `NOMBRES`, en `js/escenas.js`.

## Animaciones de entrada

Están en `js/entrada.js`: `TIPOS` define cada movimiento y su duración; `SITIO`, a qué elementos se aplica. Se respetan los sistemas con movimiento reducido.

## Mapa

Calles y lugares de OpenStreetMap, servidos por [OpenFreeMap](https://openfreemap.org) (sin clave) y dibujados con MapLibre, incluido en `lib/`. Los colores están en `ESTILO`, en `js/mapa.js`; las coordenadas de cada propiedad, en `UBICACION`, en `js/datos.js`. Los créditos de OpenStreetMap que aparecen en el mapa son obligatorios. Sin conexión se muestra un mapa esquemático.
