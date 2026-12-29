# Foto es cultura

## Publicar en GitHub Pages

Descomprime y sube el contenido a la raíz de la rama `main`, incluida la carpeta oculta `.github`. En Mac, pulsa Cmd + Mayús + punto para verla. Si ya tienes fotos en el repositorio, conserva esos originales. En Settings → Pages → Build and deployment, elige GitHub Actions. Si hay otro flujo de despliegue de Pages, evita ejecutar ambos a la vez.

El flujo se ejecuta con cada push a main o desde Actions → Generar vistas WebP y publicar portafolio → Run workflow. Genera vistas de hasta 864 px con calidad 85 para JPG, JPEG, PNG y TIFF de la carpeta fotos. No repitas el nombre base con distintas extensiones. Las vistas nuevas existen en la publicación, sin commits automáticos en el repositorio.

Las fichas de ABHIR ya están en el catálogo. Al subir `fotos/abhir_2.jpg` y `fotos/abhir_3.jpg`, GitHub las activa en las posiciones 1 y 14. Para verlas también en local después de añadir los archivos, quita sus nombres de `pendientesLocales` en `fotos.js`. La publicación ignora esa lista local.

## Abrir el sitio

Descomprime el ZIP y abre `index.html` en tu navegador. Mantén las carpetas `assets` y `fotos` junto a los archivos HTML. El sitio funciona sin servidor y sin instalar dependencias.

| Archivo | Función |
| --- | --- |
| `index.html` | Portada con la tira de película y las fotografías destacadas |
| `portafolio.html` | Galería en cuadrícula o lista, filtros por categoría y visor |
| `sobre-mi.html` | Redirección de los enlaces antiguos hacia Contacto |
| `contacto.html` | Biografía y datos de contacto |
| `styles.css` | Escala modular, composición y reglas adaptables |
| `main.js` | Menú, diafragma, carrusel, filtros, visor, teclado, gestos y portapapeles |
| `fotos.js` | Catálogo compartido por la portada y el portafolio |

## Cambiar las fotos

1. Guarda la foto en `fotos/`. El flujo prepara la miniatura al publicar.
2. Añade una ficha en `fotos.js` con `archivo`, `titulo`, `categoria` y `alt`. Las categorías de los filtros son «Conciertos» y «Foto fija».
3. Omite `vista` para calcular la ruta WebP automáticamente.
4. Indica la posición con `portada` si quieres incluirla en el carrusel. La galería sigue el orden del catálogo.
5. Si cambias la primera imagen, actualiza también los tres fotogramas iniciales de `index.html` para que coincidan antes de la carga del script. La lista de `<noscript>` en `portafolio.html` permite abrir las fotos sin JavaScript.

## Tipografía y película

Las dos escalas de `styles.css` parten de `--base: 1rem`, normalmente 16 px. Los tamaños de texto crecen con `--type-ratio: 1.25`, que da pasos de 16, 20, 25 y 31.25 px. El botón de menú y sus enlaces comparten `--menu-size: 1.125rem`, equivalente a 18 px con la configuración predeterminada. Para las distancias y los controles se usa `--ratio: calc(4 / 3)`. Los límites de `clamp()` ajustan cada elemento al ancho disponible.

La marca Foto es cultura y los títulos de Portafolio, los fotogramas y Contacto usan Open Sans Condensed Bold. La fuente original está en `assets/editorial.ttf` y se distribuye con `assets/font-license.txt` y `assets/Apache-2.0.txt`. Las etiquetas de categoría usan la pila `--mono`. La pila de fuentes `--sans` elige la primera disponible entre Helvetica Neue, Helvetica, Arial y la sans serif del navegador. La interfaz es blanca y negra. La foto central y las dos laterales se muestran en positivo, con sus colores y tonos originales. La marca de la cabecera se controla con `.wordmark` en `styles.css`. El archivo `assets/iris.svg` es el icono de la pestaña. El visor abre los JPG originales y la portada usa una versión web para los archivos de mayor tamaño.

Las perforaciones se dibujan sobre cada imagen sin alterar los archivos. La foto central lleva nueve perforaciones negras con un contorno blanco semitransparente en cada borde horizontal. Cada perforación reproduce la proporción de la imagen de Foyone, unos 33 × 47 por cada 680 píxeles de ancho. En `.film`, `--holes` controla la cantidad, `--hole` la altura y `--inset` la distancia al borde. El paso `--pitch` se calcula a partir del ancho de la foto y el número de perforaciones. La categoría y el título aparecen sobre la esquina inferior izquierda del fotograma central. Ajusta su posición con `.photo-label`. Para cambiar el título de una imagen, edita su campo `titulo` en `fotos.js`. La duración de la transición se controla en `changeFrame()` dentro de `main.js`.

En la tira, `borde: true` en `fotos.js` encuadra el interior de la toma de Foyone para evitar perforaciones duplicadas. La propiedad `aireSuperior: true` ajusta la primera toma de Alizzz en escritorio para dejar el rostro entre las perforaciones. Estas opciones solo afectan al carrusel. En el visor se conserva la foto completa.

## Menú

Abre **Menú** para acceder a «Inicio», «Portafolio» y «Contacto». Usa el botón **Cerrar**, pulsa Escape o toca el fondo para volver. La selección de fotos y el filtro se conservan al cerrar el menú.

El diafragma central se dibuja con ocho láminas en CSS. Pulsa sobre él para pausar o reanudar la animación. El puntero es el del sistema. Si activas la opción de reducir movimiento de tu dispositivo, el diafragma se mantiene quieto.

La función `setupMenu()` controla la navegación en `main.js`. Para modificar el movimiento, busca `aperture` y `rotate-lens` en `styles.css`. Los enlaces del menú están en la cabecera de las tres páginas.

## Biografía y correo

Edita los textos y el enlace del botón «Contáctame» en `contacto.html`. Para cambiar la dirección, actualiza el atributo `href` que empieza por `mailto:` y el contenido de `#email`. El botón abre el programa de correo. Al pulsar la dirección se copia en el portapapeles o queda seleccionada si el navegador no permite copiarla.

## Fotografías

En el portafolio, alterna entre la cuadrícula y la lista con los botones junto al título. Ambos modos respetan la categoría seleccionada. En la portada, pulsa un lateral para retroceder o avanzar. Los laterales muestran las fotos anterior y siguiente. El contador se sitúa entre las dos flechas en la portada y en el visor. Pulsa el fotograma central o una imagen de la galería para ampliarla. Las teclas de dirección izquierda y derecha y los gestos horizontales cambian de fotografía. Escape cierra el visor.
