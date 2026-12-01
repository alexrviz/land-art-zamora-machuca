# Zamora Machuca

Portafolio estático con las galerías de Land Art y Cerámica y el relato Terromontera Colorá. Funciona con HTML, CSS y JavaScript, sin instalar dependencias.

## Vista previa local

Desde esta carpeta, ejecuta `python3 -m http.server 8000` y abre <http://localhost:8000/>. También puedes abrir `index.html` directamente.

## Publicación en GitHub Pages

1. Crea un repositorio público en GitHub para usar GitHub Pages con el plan gratuito.
2. Sube el contenido de esta carpeta, incluidos `.nojekyll` y `.gitignore`. El archivo `index.html` debe quedar en la raíz.
3. En **Settings → Pages**, elige **Deploy from a branch**. Selecciona la rama donde subiste los archivos (por ejemplo `main`), selecciona **/ (root)** y guarda.

[Guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Edición

- `landart.html` y `ceramica.html` definen la selección y el orden de las obras. Las imágenes para web están en `static/`.
- `historia.html` contiene el relato y el retrato. La dirección anterior `about.html` lleva a esta página.
- `static/main.css` contiene los estilos y `static/main.js` controla las galerías.
