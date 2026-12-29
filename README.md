# Dany Editor

Sitio web y descargas de Dany Editor, un editor de código educativo para Java, Python, SQL, HTML, CSS y JavaScript.

## Sitio

Es una página estática, sin compilación. Para verla en tu equipo, abre `index.html` o usa un servidor local:

```sh
python3 -m http.server 8090
```

Abre `http://localhost:8090`. Para publicarla en GitHub Pages, elige la rama `main` y la carpeta raíz.

El tema claro u oscuro sigue al sistema de quien visita la página hasta que lo cambia con el interruptor del encabezado; su elección se guarda en el navegador. Los colores de ambos temas están al inicio de `assets/css/styles.css`.

## Descargas

La página consulta los lanzamientos de este repositorio y muestra, para cada sistema, la versión más alta que incluya su instalador. Mientras no exista, indica «Próximamente».

| Sistema | Archivo esperado |
| --- | --- |
| Windows | `DanyEditor_<versión>_x64_Setup.exe` |
| Mac con procesador Apple | `DanyEditor_<versión>_arm64.pkg` |

También reconoce `DanyEditor_<versión>_arm64_Setup.exe` y `DanyEditor_<versión>_x64.pkg` si algún día se publican. Los borradores y las versiones preliminares no se muestran. Los nombres se definen en `assets/js/releases.js`; Linux se agrega ahí y en `index.html`.

```sh
node --test tests/*.test.mjs
```

## Imágenes

Las capturas de `assets/img` son de la aplicación real (versión 0.1.0) con datos de ejemplo. Los archivos `-movil` son recortes para pantallas pequeñas. Las tipografías son Cabinet Grotesk y General Sans, de Fontshare.
