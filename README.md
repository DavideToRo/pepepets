# PepePets (`pepepets.es`)

Sitio web estático en HTML, CSS y JavaScript mínimo para **PepePets**, taller artesanal de figuras personalizadas en recuerdo de mascotas (impresión 3D por `@crea_layer_`, pintado a mano y peanas escénicas por `@pepeoscuro`).

## Estructura del proyecto

- `index.html`: página principal (hero editorial, taller, galería real, proceso, formulario guiado validado con antispam y preguntas frecuentes).
- `aviso-legal.html`, `privacidad.html`, `terminos.html`, `cookies.html`: páginas legales adaptadas a España (RGPD, LOPDGDD y LSSI-CE).
- `404.html`: página de error personalizada.
- `assets/css/styles.css`: hoja de estilos completa (sin frameworks, contraste WCAG AA+).
- `assets/js/main.js`: menú móvil accesible, validación + antispam del formulario y aviso de cookies.
- `assets/img/`: fotografías reales del taller optimizadas en WebP, iconos PNG y tarjeta Open Graph (`og-pepepets.jpg`).
- `favicon.svg`, `site.webmanifest`, `robots.txt`, `sitemap.xml`: SEO técnico e iconos.
- `amplify.yml`: configuración lista para desplegar gratis en **AWS Amplify** con cabeceras de seguridad y caché.

## Antes de publicar en producción

1. **Rellenar datos del titular** en `aviso-legal.html`, `privacidad.html` y `terminos.html` (busca los recuadros `[...]`).
2. **Activar analítica sin cookies (opcional):** en `index.html`, descomenta la línea de Cloudflare Web Analytics con tu token público.
3. **Subir a GitHub y conectar en AWS Amplify:**
   - Crea un repositorio en GitHub y sube esta carpeta.
   - En AWS Amplify → *Create new app* → conecta el repositorio (Amplify detecta `amplify.yml` automáticamente).
   - En Amplify → *Hosting → Rewrites and redirects*, añade la regla de 404 personalizada:
     - Source: `/<*>` · Target: `/404.html` · Type: `404 (Rewrite)`.
4. **Conectar el dominio `pepepets.es` desde IONOS:**
   - En AWS Amplify → *Hosting → Custom domains* → añade `pepepets.es`.
   - Copia el registro `CNAME` de verificación SSL y los registros `ANAME`/`CNAME` (o `A`) que te muestre Amplify y pégalos en el panel DNS de IONOS.
   - Amplify emitirá el certificado SSL gratuito y activará la redirección automática a `https://pepepets.es`.
