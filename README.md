# Muller Home · plataforma web (demostración navegable)

    node servidor.mjs            →  http://localhost:4327

Sin dependencias ni compilación. Todavía no se conecta al ERP: los datos son de ejemplo y los cambios quedan en el navegador.
La administración (propiedades, clientes, CRM, precios) se hace desde el ERP; el sitio no tiene panel propio.

| Sitio | `#/`, `#/propiedades`, `#/producciones`, `#/servicios`, `#/planes`, `#/agentes`, `#/contratar` |
|---|---|
| Portal de clientes | `#/portal` |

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
