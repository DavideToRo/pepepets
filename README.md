# PepePets (`https://pepepets.es/`)

Sitio web estático en HTML, CSS y JavaScript puro para **PepePets**, taller artesanal en Alicante de figuras conmemorativas personalizadas en 3D y pintadas a mano para mascotas (`@crea_layer_` y `@pepeoscuro`).

Coste total de infraestructura: **0 €/mes** (sin servidores de pago, sin tarjetas asociadas y sin planes temporales).

---

## Flujo completo de principio a fin

1. **Web pública (`https://pepepets.es/`):**
   - Alojada gratis en **GitHub Pages** desde este repositorio (`DavideToRo/pepepets`, rama `main`).
   - Dominio **`pepepets.es`** registrado en **IONOS** con 4 registros `A` (`185.199.108.153` – `185.199.111.153`) y `CNAME www -> davidetoro.github.io`, más certificado SSL gratuito y **HTTPS forzado**.
2. **Cuando un cliente rellena el formulario y sube sus fotos (`#pedido`):**
   - El navegador **comprime automáticamente** las imágenes (máx. `1400 px`, JPEG `0.82`) para que suban en 1–2 segundos desde cualquier móvil.
   - Envía los datos y las fotos en base64 al **Google Apps Script** privado (`PepePets Pedidos`).
3. **Qué hace automáticamente el Google Apps Script:**
   - **Guarda las fotos en Google Drive:** crea una subcarpeta con fecha y nombre de la mascota dentro de `PepePets / Pedidos web` y almacena ahí las fotografías originales optimizadas.
   - **Envía el correo a `hola@pepepets.es`** con la ficha completa del encargo, el enlace directo a la carpeta de Drive y **las fotos adjuntas**.
4. **Reparto automático del correo en IONOS (`hola@pepepets.es`):**
   - Reenvío gratuito incluido en IONOS (solo entrantes, hasta 10 destinos) hacia:
     - `xavigarcia1986@gmail.com` → le entra directamente en **Recibidos**.
     - `davidtorresrobles@gmail.com` → como el Apps Script envía desde su propia cuenta, Gmail lo guarda en **Enviados** (con un filtro `to:hola@pepepets.es` → etiqueta `PepePets`, queda también agrupado en su etiqueta lateral).

---

## Estructura del proyecto

- `index.html`: portada editorial **Taller Contemporáneo** (marfil, salvia, bosque profundo y terracota), galería horizontal de piezas reales (`Mía`, `Homenaje en bronce`, `Zeus y Eydá`, `Taller`), mesa de inspección interactiva (comparador + lupa óptica 2×), formatos a medida, FAQ y formulario con subida de fotos.
- `assets/css/styles.css`: hoja de estilos completa (sin frameworks ni `backdrop-filter`).
- `assets/js/main.js`: menú móvil accesible, galería horizontal, mesa de inspección con lupa 2×, compresión de fotos y envío al Apps Script.
- `assets/img/`: fotografías reales del taller optimizadas en WebP, iconos PNG y tarjeta Open Graph (`og-pepepets.jpg`).
- `aviso-legal.html`, `privacidad.html`, `terminos.html`, `cookies.html`: páginas legales adaptadas a España (RGPD, LOPDGDD y LSSI-CE).
- `404.html`: página de error personalizada.
- `favicon.svg`, `site.webmanifest`, `robots.txt`, `sitemap.xml`, `CNAME`: SEO técnico, dominio e iconos.

---

## Cómo actualizar la web desde casa (GitHub)

Cualquier cambio en la rama `main` se publica automáticamente en **`https://pepepets.es/`** en ~30 segundos:

```powershell
git clone https://github.com/DavideToRo/pepepets.git
cd pepepets
# Edita los archivos o fotos que quieras y luego:
git add .
git commit -m "Descripción del cambio"
git push
```

---

## Checklist pendiente antes de difusión masiva

- [ ] Revisar los textos en el Google Doc compartido (`Revision-textos-pepepets`).
- [ ] Sustituir los 3 testimonios de ejemplo por opiniones reales (o cambiar el bloque a pilares del taller).
- [ ] Rellenar los datos reales del titular (`[Nombre / NIF / Dirección / Zonas de envío]`) en `aviso-legal.html`, `privacidad.html` y `terminos.html`.
- [ ] *(Opcional)* En Gmail (`davidtorresrobles@gmail.com`), crear un filtro para `Para: hola@pepepets.es` → **Aplicar la etiqueta `PepePets`** para tener todos los pedidos agrupados automáticamente.
- [ ] *(Opcional)* Valorar dominio/marca definitiva tras comprobar registros mercantiles y OEPM.
