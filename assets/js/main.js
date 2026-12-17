/* ==========================================================================
   PepePets — JS ligero de producción:
   1. Menú móvil accesible
   2. Galería horizontal vinculada al scroll en escritorio + táctil en móvil
   3. Aviso discreto sin cookies de rastreo
   4. Formulario de pedido con subida de fotos, validación y antispam
   ========================================================================== */

(() => {
  'use strict';

  /* 1. Menú móvil accesible */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
        navToggle.focus();
      }
    });
  }

  /* 2. Galería horizontal en escritorio (sticky) + progreso táctil en móvil */
  const track = document.getElementById('galeria');
  const rail = document.getElementById('hscroll-rail');
  const viewport = document.getElementById('hscroll-viewport');
  const fill = document.getElementById('hscroll-fill');
  const counter = document.getElementById('hscroll-counter');

  if (track && rail && viewport) {
    const totalSlides = rail.children.length;
    let ticking = false;

    const setProgress = (p) => {
      const clamped = Math.max(0, Math.min(1, p));
      if (fill) fill.style.width = `${25 + clamped * 75}%`;
      if (counter) {
        const idx = Math.min(totalSlides, Math.floor(clamped * totalSlides) + 1);
        counter.textContent = `0${idx} / 0${totalSlides}`;
      }
    };

    const updateDesktop = () => {
      ticking = false;
      if (window.innerWidth < 900) {
        rail.style.transform = '';
        return;
      }
      const rect = track.getBoundingClientRect();
      const scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.max(0, Math.min(1, (-rect.top + 70) / scrollable));
      const maxShift = Math.max(0, rail.scrollWidth - window.innerWidth + 80);
      rail.style.transform = `translate3d(${-(progress * maxShift).toFixed(1)}px, 0, 0)`;
      setProgress(progress);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateDesktop);
      }
    };

    viewport.addEventListener(
      'scroll',
      () => {
        if (window.innerWidth >= 900) return;
        const max = viewport.scrollWidth - viewport.clientWidth;
        if (max > 0) setProgress(viewport.scrollLeft / max);
      },
      { passive: true }
    );

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateDesktop();
  }

  /* 3. Aviso de ausencia de cookies de rastreo */
  const cookieNotice = document.getElementById('cookie-notice');
  const cookieDismiss = document.getElementById('cookie-dismiss');
  const STORAGE_KEY = 'pepepets_notice_seen_v1';

  if (cookieNotice && cookieDismiss) {
    let seen = false;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }
    if (!seen) cookieNotice.hidden = false;

    cookieDismiss.addEventListener('click', () => {
      cookieNotice.hidden = true;
      try {
        window.localStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Sin almacenamiento disponible en modo privado
      }
    });
  }

  /* 4. Preselección rápida de tamaño desde las tarjetas */
  document.querySelectorAll('[data-select-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-select-size');
      const select = document.getElementById('tamano');
      if (select && val) select.value = val;
    });
  });

  /* 5. Formulario de pedido: compresión cliente de fotos + envío directo vía Google Apps Script */
  const form = document.getElementById('pedido-form');
  if (!form) return;

  const loadedAt = Date.now();
  const fileInput = form.querySelector('#fotos');
  const uploadZone = form.querySelector('[data-upload-zone]');
  const previewsWrap = form.querySelector('[data-upload-previews]');
  const uploadCount = form.querySelector('[data-upload-count]');
  const statusEl = form.querySelector('[data-form-status]');
  const resultBox = form.querySelector('[data-form-result]');
  const resultText = form.querySelector('[data-form-result-text]');
  const submitBtn = form.querySelector('#submit-btn');

  let selectedFiles = [];

  const setError = (id, msg) => {
    const input = form.querySelector(`#${id}`);
    const err = form.querySelector(`[data-error="${id}"]`);
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (err) err.textContent = msg || '';
  };

  // Comprime cada foto en el navegador (máx. 1400px, JPEG 0.82) para garantizar envíos rápidos sin superar el límite de adjuntos
  const compressImageFile = (file) =>
    new Promise((resolve) => {
      if (!file.type.startsWith('image/') || file.size < 450 * 1024) {
        resolve(file);
        return;
      }
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const MAX_DIM = 1400;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const cleanName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
            resolve(new File([blob], cleanName, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });

  // Convierte un File/Blob a base64 puro (sin cabecera data:) para enviarlo en JSON a Google Apps Script
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const comma = res.indexOf(',');
        resolve(comma >= 0 ? res.slice(comma + 1) : res);
      };
      reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
      reader.readAsDataURL(file);
    });

  const renderPreviews = () => {
    if (!previewsWrap) return;
    previewsWrap.innerHTML = '';

    selectedFiles.forEach((file, index) => {
      const item = document.createElement('div');
      item.className = 'upload-thumb';

      const img = document.createElement('img');
      img.alt = `Foto seleccionada: ${file.name}`;
      const url = URL.createObjectURL(file);
      img.src = url;
      img.onload = () => URL.revokeObjectURL(url);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.setAttribute('aria-label', `Quitar ${file.name}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => {
        selectedFiles.splice(index, 1);
        renderPreviews();
      });

      item.appendChild(img);
      item.appendChild(removeBtn);
      previewsWrap.appendChild(item);
    });

    if (uploadCount) {
      uploadCount.textContent =
        selectedFiles.length === 0
          ? 'JPG, PNG o WebP (hasta 5 fotos; se optimizan automáticamente al enviar).'
          : `${selectedFiles.length} ${selectedFiles.length === 1 ? 'foto adjunta' : 'fotos adjuntas'} listas para enviar.`;
    }
  };

  const addFiles = (fileList) => {
    setError('fotos', '');
    for (const file of Array.from(fileList || [])) {
      if (!file.type.startsWith('image/')) {
        setError('fotos', 'Solo se admiten imágenes (JPG, PNG o WebP).');
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        setError('fotos', `«${file.name}» supera los 15 MB.`);
        continue;
      }
      if (selectedFiles.length >= 5) {
        setError('fotos', 'Puedes adjuntar un máximo de 5 fotos de referencia.');
        break;
      }
      selectedFiles.push(file);
    }
    renderPreviews();
  };

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      addFiles(e.target.files);
      fileInput.value = '';
    });
  }

  if (uploadZone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      uploadZone.addEventListener(evt, (e) => {
        e.preventDefault();
        uploadZone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      uploadZone.addEventListener(evt, (e) => {
        e.preventDefault();
        uploadZone.classList.remove('is-dragover');
      });
    });
    uploadZone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (statusEl) {
      statusEl.textContent = '';
      statusEl.className = 'status-msg';
      statusEl.hidden = true;
    }
    if (resultBox) resultBox.hidden = true;

    const hp = form.querySelector('#empresa_web');
    if (hp && hp.value.trim() !== '') {
      if (statusEl) {
        statusEl.className = 'status-msg is-error';
        statusEl.textContent = 'No se ha podido validar el envío.';
        statusEl.hidden = false;
      }
      return;
    }

    if (Date.now() - loadedAt < 2000) {
      if (statusEl) {
        statusEl.className = 'status-msg is-error';
        statusEl.textContent = 'Espera un par de segundos antes de enviar la solicitud.';
        statusEl.hidden = false;
      }
      return;
    }

    const mascota = (form.querySelector('#mascota')?.value || '').trim();
    const contacto = (form.querySelector('#contacto')?.value || '').trim();
    const tamanoSel = form.querySelector('#tamano');
    const tamanoTexto = tamanoSel ? tamanoSel.options[tamanoSel.selectedIndex].text : '';
    const acabadoSel = form.querySelector('#acabado');
    const acabadoTexto = acabadoSel ? acabadoSel.options[acabadoSel.selectedIndex].text : 'Pintado realista a color';
    const notas = (form.querySelector('#notas')?.value || '').trim();
    const privacidad = form.querySelector('#privacidad')?.checked;

    let ok = true;

    if (mascota.length < 1 || mascota.length > 40) {
      setError('mascota', 'Escribe el nombre de tu mascota (máximo 40 caracteres).');
      ok = false;
    } else {
      setError('mascota', '');
    }

    const contactValid =
      /^@?[a-zA-Z0-9._]{2,30}$/.test(contacto) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contacto);
    if (!contactValid) {
      setError('contacto', 'Indica tu @usuario de Instagram o un correo válido.');
      ok = false;
    } else {
      setError('contacto', '');
    }

    if (notas.length < 10) {
      setError('notas', 'Cuéntanos algún detalle (raza, pelaje, collar o idea para la peana).');
      ok = false;
    } else {
      setError('notas', '');
    }

    if (!privacidad) {
      setError('privacidad', 'Debes aceptar la política de privacidad para continuar.');
      ok = false;
    } else {
      setError('privacidad', '');
    }

    if (!ok) {
      const firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      if (statusEl) {
        statusEl.className = 'status-msg is-error';
        statusEl.textContent = 'Revisa los campos marcados en rojo antes de continuar.';
        statusEl.hidden = false;
      }
      return;
    }

    const originalLabel = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = selectedFiles.length > 0 ? 'Optimizando y enviando fotos…' : 'Enviando solicitud…';
    }

    try {
      const fotosPayload = [];
      if (selectedFiles.length > 0) {
        const compressed = await Promise.all(selectedFiles.map(compressImageFile));
        for (const f of compressed) {
          const base64 = await fileToBase64(f);
          fotosPayload.push({
            name: f.name,
            type: f.type || 'image/jpeg',
            base64,
          });
        }
      }

      const payload = {
        _honey: '',
        mascota,
        formato: tamanoTexto,
        acabado: acabadoTexto,
        contacto,
        notas,
        fotos: fotosPayload,
      };

      // Enviamos como text/plain (sin cabecera custom) para evitar preflight CORS en Google Apps Script
      const response = await fetch(form.action, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok === false) {
        throw new Error(data.error || 'No se pudo completar el envío.');
      }

      const photoNames =
        selectedFiles.length > 0
          ? selectedFiles.map((f) => f.name).join(', ')
          : 'Sin fotos adjuntas (puedes mandarlas por Instagram cuando quieras)';

      if (resultText) {
        resultText.textContent = [
          `Resumen enviado al taller:`,
          `• Mascota: ${mascota}`,
          `• Formato: ${tamanoTexto} · ${acabadoTexto}`,
          `• Contacto: ${contacto}`,
          `• Fotos adjuntas (${selectedFiles.length}): ${photoNames}`,
        ].join('\n');
      }
      if (resultBox) resultBox.hidden = false;

      if (statusEl) {
        statusEl.className = 'status-msg';
        statusEl.textContent =
          '¡Solicitud enviada! Hemos recibido tus datos y tus fotos correctamente. Te responderemos muy pronto.';
        statusEl.hidden = false;
      }

      form.reset();
      selectedFiles = [];
      renderPreviews();
    } catch (err) {
      if (statusEl) {
        statusEl.className = 'status-msg is-error';
        statusEl.textContent =
          'No se ha podido enviar el formulario ahora mismo. Puedes escribirnos directamente al chat de @crea_layer_ en Instagram o a hola@pepepets.es.';
        statusEl.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel || 'Enviar solicitud y fotos';
      }
    }
  });
  /* 6. Mesa de inspección interactiva (Cortina Antes/Después + Lupa óptica 2.2×) */
  const modal = document.getElementById('atelier-lightbox');
  if (modal) {
    const cases = [
      {
        counter: 'PIEZA 01 / 04 · TRABAJO REAL',
        title: 'Mía',
        desc: 'Figura individual pintada a mano a todo color capturando su expresión sonriente, los matices negro y fuego del pelaje, su collar y una peana de césped con placa envejecida «Mia».',
        beforeSrc: 'assets/img/mia-frontal.webp',
        beforeAlt: 'Vista frontal de la figura real pintada a mano de Mía',
        beforeTag: 'Vista frontal',
        afterSrc: 'assets/img/mia-detalle.webp',
        afterAlt: 'Vista tres cuartos de Mía sobre peana de césped con placa dorada',
        afterTag: 'Vista 3/4 y peana',
        loupeSrc: 'assets/img/mia-frontal.webp',
        specs: [
          ['Taller', '@crea_layer_ · @pepeoscuro'],
          ['Acabado', 'Pintado realista a color'],
          ['Peana', 'Césped, musgo y placa envejecida'],
        ],
      },
      {
        counter: 'PIEZA 02 / 04 · TRABAJO REAL',
        title: 'Homenaje en bronce envejecido',
        desc: 'Escultura conmemorativa conjunta de persona abrazando a sus dos perros, terminada a mano con pátina metálica en bronce envejecido sobre peana ovalada con huella en relieve.',
        beforeSrc: 'assets/img/bronce-familia.webp',
        beforeAlt: 'Escultura conmemorativa en acabado bronce envejecido abrazando a dos perros',
        beforeTag: 'Escultura completa',
        afterSrc: 'assets/img/bronce-detalle.webp',
        afterAlt: 'Primer plano de la pátina manual en bronce y huella en la base',
        afterTag: 'Detalle de pátina',
        loupeSrc: 'assets/img/bronce-familia.webp',
        specs: [
          ['Taller', '@crea_layer_ · @pepeoscuro'],
          ['Acabado', 'Bronce envejecido a pincel'],
          ['Peana', 'Base ovalada con huella en relieve'],
        ],
      },
      {
        counter: 'PIEZA 03 / 04 · TRABAJO REAL',
        title: 'Zeus y Eydá',
        desc: 'Figura personalizada de persona y perro pintada a pincel con degradados acrílicos en el pelaje, collar de cuero con anilla metálica y peana de piedra con musgo y nombre en relieve.',
        beforeSrc: 'assets/img/zeus-eyda-hero.webp',
        beforeAlt: 'Vista completa de la figura real Zeus y Eydá',
        beforeTag: 'Vista completa',
        afterSrc: 'assets/img/zeus-eyda-peana.webp',
        afterAlt: 'Detalle del pelaje, collar y letras Zeus y Eydá en relieve',
        afterTag: 'Detalle pelaje y placa',
        loupeSrc: 'assets/img/zeus-eyda-hero.webp',
        specs: [
          ['Taller', '@crea_layer_ · @pepeoscuro'],
          ['Acabado', 'Acrílico mate pintado a mano'],
          ['Peana', 'Piedra, musgo y nombre en relieve'],
        ],
      },
      {
        counter: 'PIEZA 04 / 04 · TALLER REAL',
        title: 'Del archivo 3D al pincel',
        desc: 'Vista real de nuestra mesa de trabajo en Alicante: software de preparación 3D, botes de acrílico, pinceles finos y peanas naturales trabajadas una a una.',
        beforeSrc: 'assets/img/taller-pintado.webp',
        beforeAlt: 'Mesa real de pintado a mano en el taller de Alicante',
        beforeTag: 'Mesa de pintura',
        afterSrc: 'assets/img/peana-musgo.webp',
        afterAlt: 'Peana real artesanal de tierra y musgo',
        afterTag: 'Peana artesanal',
        loupeSrc: 'assets/img/taller-pintado.webp',
        specs: [
          ['Ubicación', 'Alicante, España'],
          ['Proceso', 'Impresión 3D + pintado manual'],
          ['Envíos', 'Caja rígida a toda España'],
        ],
      },
    ];

    const imgBefore = document.getElementById('lb-img-before');
    const imgAfter = document.getElementById('lb-img-after');
    const imgLoupe = document.getElementById('lb-img-loupe');
    const beforeClip = document.getElementById('lb-before-clip');
    const divider = document.getElementById('lb-divider');
    const slider = document.getElementById('lb-slider');
    const tagBefore = document.getElementById('lb-tag-before');
    const tagAfter = document.getElementById('lb-tag-after');
    const compareBox = document.getElementById('lb-compare');
    const loupeStage = document.getElementById('lb-loupe-stage');
    const lens = document.getElementById('lb-lens');
    const loupeTip = document.getElementById('lb-loupe-tip');
    const counterEl = document.getElementById('lb-counter');
    const titleEl = document.getElementById('lb-title');
    const descEl = document.getElementById('lb-desc');
    const specsEl = document.getElementById('lb-specs');
    const modeCompareBtn = document.getElementById('lb-mode-compare');
    const modeLoupeBtn = document.getElementById('lb-mode-loupe');
    const prevBtn = document.getElementById('lb-prev');
    const nextBtn = document.getElementById('lb-next');

    let currentIdx = 0;
    let currentMode = 'compare';
    let lastTrigger = null;
    let introTimer = null;

    const setSplit = (pct) => {
      const clamped = Math.max(4, Math.min(96, pct));
      beforeClip.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      divider.style.left = `${clamped}%`;
      slider.value = String(Math.round(clamped));
      tagBefore.style.opacity = clamped < 18 ? '0' : '1';
      tagAfter.style.opacity = clamped > 82 ? '0' : '1';
    };

    const setMode = (mode) => {
      currentMode = mode;
      const isCompare = mode === 'compare';
      compareBox.hidden = !isCompare;
      loupeStage.hidden = isCompare;
      modeCompareBtn.classList.toggle('is-active', isCompare);
      modeCompareBtn.setAttribute('aria-selected', String(isCompare));
      modeLoupeBtn.classList.toggle('is-active', !isCompare);
      modeLoupeBtn.setAttribute('aria-selected', String(!isCompare));
      if (!isCompare && lens) {
        lens.classList.remove('is-active');
        if (loupeTip) loupeTip.style.opacity = '1';
      }
    };

    const renderCase = (idx, animateSweep = false) => {
      currentIdx = (idx + cases.length) % cases.length;
      const c = cases[currentIdx];
      imgBefore.src = c.beforeSrc;
      imgBefore.alt = c.beforeAlt;
      imgAfter.src = c.afterSrc;
      imgAfter.alt = c.afterAlt;
      imgLoupe.src = c.loupeSrc;
      imgLoupe.alt = c.afterAlt;
      tagBefore.textContent = c.beforeTag;
      tagAfter.textContent = c.afterTag;
      counterEl.textContent = c.counter;
      titleEl.textContent = c.title;
      descEl.textContent = c.desc;
      specsEl.innerHTML = c.specs
        .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
        .join('');

      lens.style.backgroundImage = `url("${c.loupeSrc}")`;

      if (animateSweep && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        clearTimeout(introTimer);
        setSplit(30);
        let step = 0;
        const sweep = () => {
          step += 1;
          const t = Math.min(1, step / 22);
          const eased = 1 - Math.pow(1 - t, 3);
          setSplit(30 + eased * 22);
          if (t < 1) introTimer = requestAnimationFrame(sweep);
        };
        introTimer = setTimeout(() => requestAnimationFrame(sweep), 180);
      } else {
        setSplit(50);
      }
    };

    const openLightbox = (idx, mode, triggerEl) => {
      lastTrigger = triggerEl || document.activeElement;
      renderCase(idx, mode === 'compare');
      setMode(mode || 'compare');
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      const closeBtn = modal.querySelector('.lb-close-btn');
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
      clearTimeout(introTimer);
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    };

    document.querySelectorAll('[data-lightbox-open]').forEach((el) => {
      const launch = () => {
        const idx = Number(el.getAttribute('data-lightbox-open') || '0');
        const mode = el.getAttribute('data-lightbox-mode') || 'compare';
        openLightbox(idx, mode, el);
      };
      el.addEventListener('click', launch);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          launch();
        }
      });
    });

    modal.querySelectorAll('[data-lb-close]').forEach((btn) => {
      btn.addEventListener('click', closeLightbox);
    });

    const ctaLink = modal.querySelector('[data-lb-cta]');
    if (ctaLink) {
      ctaLink.addEventListener('click', () => {
        closeLightbox();
      });
    }

    modeCompareBtn.addEventListener('click', () => setMode('compare'));
    modeLoupeBtn.addEventListener('click', () => setMode('loupe'));
    prevBtn.addEventListener('click', () => renderCase(currentIdx - 1, currentMode === 'compare'));
    nextBtn.addEventListener('click', () => renderCase(currentIdx + 1, currentMode === 'compare'));
    slider.addEventListener('input', () => {
      clearTimeout(introTimer);
      setSplit(Number(slider.value));
    });

    // Lupa óptica 2.2× fluida para ratón y dedo (Pointer Events)
    const ZOOM = 2.2;
    const moveLoupe = (clientX, clientY) => {
      const rect = loupeStage.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      const lensSize = lens.offsetWidth || 185;
      lens.style.left = `${x}px`;
      lens.style.top = `${y}px`;
      lens.style.backgroundSize = `${rect.width * ZOOM}px ${rect.height * ZOOM}px`;
      lens.style.backgroundPosition = `${-(x * ZOOM - lensSize / 2)}px ${-(y * ZOOM - lensSize / 2)}px`;
      lens.classList.add('is-active');
      if (loupeTip) loupeTip.style.opacity = '0';
    };

    loupeStage.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'mouse' || ev.buttons > 0) {
        moveLoupe(ev.clientX, ev.clientY);
      }
    });
    loupeStage.addEventListener('pointerdown', (ev) => {
      loupeStage.setPointerCapture(ev.pointerId);
      moveLoupe(ev.clientX, ev.clientY);
    });
    loupeStage.addEventListener('pointerleave', () => {
      lens.classList.remove('is-active');
      if (loupeTip) loupeTip.style.opacity = '1';
    });
    loupeStage.addEventListener('pointerup', () => {
      if (window.matchMedia('(hover: none)').matches) {
        lens.classList.remove('is-active');
        if (loupeTip) loupeTip.style.opacity = '1';
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (modal.hidden) return;
      if (ev.key === 'Escape') closeLightbox();
      if (ev.key === 'ArrowLeft') renderCase(currentIdx - 1, currentMode === 'compare');
      if (ev.key === 'ArrowRight') renderCase(currentIdx + 1, currentMode === 'compare');
    });
  }
})();
