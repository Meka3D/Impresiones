/* ══════════════════════════════════════════════════════════
   CONFIGURACIÓN — cambiá estos valores sin tocar nada más
   ══════════════════════════════════════════════════════════ */
const CONFIG = {
  waNumber:  '5491166246228',            // WhatsApp (sin + ni espacios)
  instagram: 'https://www.instagram.com/', // URL de tu perfil de Instagram
  maxPhotos: 6,
};

/* Límites de caracteres por campo */
const LIMITS = {
  nombre:    30,
  direccion: 50,
  titulo:    60,
  desc:      200,
};
/* ══════════════════════════════════════════════════════════ */

/* ── Inyectar links dinámicos ── */
document.getElementById('wa-footer').href = `https://wa.me/${CONFIG.waNumber}`;
document.getElementById('ig-link').href   = CONFIG.instagram;

/* ══════════════════════════════════
   CARGA DE PRODUCTOS DESDE JSON
══════════════════════════════════ */
async function cargarProductos() {
  try {
    const res  = await fetch('productos.json');
    const data = await res.json();
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    data.forEach(p => grid.appendChild(crearCard(p)));
  } catch (e) {
    console.warn('No se pudo cargar productos.json', e);
  }
}

function crearCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card';

  /* ── Sección de imagen / carrusel ── */
  const imgBox = document.createElement('div');
  imgBox.className = 'product-img';

  const tieneImagenes = p.imagenes && p.imagenes.length > 0;

  if (!tieneImagenes) {
    /* Fallback emoji */
    const emojiDiv = document.createElement('div');
    emojiDiv.className = 'product-emoji' + (p.id === 'personalizado' ? ' product-emoji-custom' : '');
    emojiDiv.setAttribute('aria-hidden', 'true');
    emojiDiv.textContent = p.emoji || '📦';
    imgBox.appendChild(emojiDiv);
  } else {
    /* Carrusel */
    p.imagenes.forEach((src, i) => {
      const slide = document.createElement('div');
      slide.className = 'carousel-slide' + (i === 0 ? ' active' : '');
      const img = document.createElement('img');
      img.src = src;
      img.alt = `${p.nombre} — foto ${i + 1}`;
      img.loading = 'lazy';
      slide.appendChild(img);
      imgBox.appendChild(slide);
    });

    if (p.imagenes.length > 1) {
      /* Flechas */
      const prev = document.createElement('button');
      prev.className = 'carousel-btn prev';
      prev.setAttribute('aria-label', 'Foto anterior');
      prev.textContent = '‹';

      const next = document.createElement('button');
      next.className = 'carousel-btn next';
      next.setAttribute('aria-label', 'Foto siguiente');
      next.textContent = '›';

      /* Dots */
      const dotsWrap = document.createElement('div');
      dotsWrap.className = 'carousel-dots';
      const dots = p.imagenes.map((_, i) => {
        const d = document.createElement('button');
        d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        d.setAttribute('aria-label', `Foto ${i + 1}`);
        dotsWrap.appendChild(d);
        return d;
      });

      let idx = 0;
      const slides = imgBox.querySelectorAll('.carousel-slide');

      function goTo(n) {
        slides[idx].classList.remove('active');
        dots[idx].classList.remove('active');
        idx = (n + slides.length) % slides.length;
        slides[idx].classList.add('active');
        dots[idx].classList.add('active');
      }

      prev.addEventListener('click', () => goTo(idx - 1));
      next.addEventListener('click', () => goTo(idx + 1));
      dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

      imgBox.appendChild(prev);
      imgBox.appendChild(next);
      imgBox.appendChild(dotsWrap);
    }
  }

  if (p.badge) {
    const badge = document.createElement('div');
    badge.className = 'product-badge';
    badge.textContent = p.badge;
    imgBox.appendChild(badge);
  }

  /* ── Cuerpo ── */
  const body = document.createElement('div');
  body.className = 'product-body';
  body.innerHTML = `
    <div class="product-name">${p.nombre}</div>
    <div class="product-desc">${p.descripcion}</div>
  `;

  /* ── Footer con CTA ── */
  const footer = document.createElement('div');
  footer.className = 'product-footer';

  const a = document.createElement('a');
  a.className = `btn btn-${p.cta.estilo} product-cta`;
  a.textContent = p.cta.label;
  a.href = p.cta.href;
  if (p.cta.externo) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  footer.appendChild(a);

  card.appendChild(imgBox);
  card.appendChild(body);
  card.appendChild(footer);
  return card;
}

/* ══════════════════════════════════
   CONTADOR DE CARACTERES
══════════════════════════════════ */
function initCharCount(inputId, counterId, max) {
  const input   = document.getElementById(inputId);
  const counter = document.getElementById(counterId);
  if (!input || !counter) return;

  input.maxLength = max;

  function update() {
    const len = input.value.length;
    counter.textContent = `${len}/${max}`;
    counter.classList.toggle('warn',  len >= max * 0.8 && len < max);
    counter.classList.toggle('limit', len >= max);
  }

  input.addEventListener('input', update);
  update();
}

initCharCount('f-name',    'cc-name',    LIMITS.nombre);
initCharCount('f-address', 'cc-address', LIMITS.direccion);
initCharCount('f-title',   'cc-title',   LIMITS.titulo);
initCharCount('f-desc',    'cc-desc',    LIMITS.desc);

/* ══════════════════════════════════
   BOTÓN VER EN MAPA
══════════════════════════════════ */
const addressInput = document.getElementById('f-address');
const mapBtn       = document.getElementById('btn-map');

addressInput.addEventListener('input', () => {
  mapBtn.disabled = addressInput.value.trim().length === 0;
});

mapBtn.addEventListener('click', () => {
  const q = addressInput.value.trim();
  if (!q) return;
  window.open(`https://maps.google.com/?q=${encodeURIComponent(q + ', Buenos Aires, Argentina')}`, '_blank');
});

/* ══════════════════════════════════
   UPLOAD DE FOTOS
══════════════════════════════════ */
const photosInput  = document.getElementById('f-photos');
const photoPreview = document.getElementById('photoPreview');
const photoCount   = document.getElementById('photoCount');
const photoDrop    = document.getElementById('photoDrop');

photosInput.addEventListener('change', updatePhotoPreview);

function updatePhotoPreview() {
  const files = Array.from(photosInput.files).slice(0, CONFIG.maxPhotos);

  const dt = new DataTransfer();
  files.forEach(f => dt.items.add(f));
  photosInput.files = dt.files;

  photoPreview.innerHTML = '';
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.createElement('img');
      img.src       = e.target.result;
      img.className = 'photo-thumb';
      img.alt       = file.name;
      photoPreview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });

  if (files.length > 0) {
    photoCount.style.display = 'block';
    photoCount.textContent   = `${files.length} foto${files.length > 1 ? 's' : ''} seleccionada${files.length > 1 ? 's' : ''}`;
  } else {
    photoCount.style.display = 'none';
  }
}

photoDrop.addEventListener('dragover',  e => { e.preventDefault(); photoDrop.classList.add('drag-over'); });
photoDrop.addEventListener('dragleave', ()  => photoDrop.classList.remove('drag-over'));
photoDrop.addEventListener('drop',      ()  => photoDrop.classList.remove('drag-over'));

/* ══════════════════════════════════
   ENVÍO DEL FORMULARIO → WHATSAPP
══════════════════════════════════ */
document.getElementById('orderForm').addEventListener('submit', submitOrder);

function submitOrder(e) {
  e.preventDefault();

  const name    = document.getElementById('f-name').value.trim();
  const address = document.getElementById('f-address').value.trim();
  const title   = document.getElementById('f-title').value.trim();
  const desc    = document.getElementById('f-desc').value.trim();
  const photos  = Array.from(photosInput.files);

  if (!name || !title || !desc) {
    alert('Completá los campos obligatorios: nombre, qué querés imprimir y descripción.');
    return;
  }

  let msg = `¡Hola Meka! Quiero hacer un pedido personalizado.\n\n`;
  msg += `*Nombre:* ${name}\n`;
  if (address) msg += `*Dirección:* ${address}\n`;
  msg += `*Pedido:* ${title}\n`;
  msg += `*Descripción:*\n${desc}`;

  /* Las fotos no se pueden adjuntar por URL (limitación de WhatsApp).
     Se listan los nombres para que el usuario las adjunte en el chat. */
  if (photos.length > 0) {
    const nombres = photos.map(f => `  • ${f.name}`).join('\n');
    msg += `\n\n_Te adjunto ${photos.length} foto${photos.length > 1 ? 's' : ''} de referencia en el chat:_\n${nombres}`;
  }

  window.open(`https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(msg)}`, '_blank');
}

/* ── Inicializar ── */
cargarProductos();
