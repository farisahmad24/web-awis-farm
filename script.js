/**
 * AWIS FARM — script.js
 * Vanilla JavaScript | Interaktif & Responsif
 */

/* ============================================
   CONSTANTS
   ============================================ */
const HARGA = {
  standar: 2000,
  besar:   2200,
};

const BUTIR_PER_KARPET = 30;

// Nomor WhatsApp peternak (format internasional tanpa '+')
const WA_NUMBER = '6282375295446'; // ← Ganti dengan nomor aktif

/* ============================================
   DOM SELECTORS
   ============================================ */
const dom = {
  header:       document.getElementById('header'),
  navToggle:    document.getElementById('navToggle'),
  mainNav:      document.getElementById('mainNav'),
  navLinks:     document.querySelectorAll('.nav__link'),
  allNavLinks:  document.querySelectorAll('.nav-link'),
  sections:     document.querySelectorAll('section[id]'),

  // Form
  orderForm:    document.getElementById('orderForm'),
  namaField:    document.getElementById('namaField'),
  ukuranGroup:  document.getElementById('ukuranGroup'),
  tipeGroup:    document.getElementById('tipeGroup'),
  jumlahField:  document.getElementById('jumlahField'),
  jumlahUnit:   document.getElementById('jumlahUnit'),
  catatanField: document.getElementById('catatanField'),
  breakdownText: document.getElementById('breakdownText'),
  totalAmount:  document.getElementById('totalAmount'),
  qtyMinus:     document.getElementById('qtyMinus'),
  qtyPlus:      document.getElementById('qtyPlus'),
  submitBtn:    document.getElementById('submitBtn'),

  // Modal
  successModal: document.getElementById('successModal'),
  modalBody:    document.getElementById('modalBody'),
  modalClose:   document.getElementById('modalClose'),
};

/* ============================================
   STATE
   ============================================ */
const state = {
  ukuran:  'standar',  // 'standar' | 'besar'
  tipe:    'bijian',   // 'bijian' | 'karpetan'
  jumlah:  1,
};

/* ============================================
   HEADER — Scroll Effect
   ============================================ */
function handleScroll() {
  const scrolled = window.scrollY > 20;
  dom.header.classList.toggle('scrolled', scrolled);
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll(); // run once on load

/* ============================================
   MOBILE NAV — Toggle
   ============================================ */
dom.navToggle.addEventListener('click', () => {
  const isOpen = dom.mainNav.classList.toggle('open');
  dom.navToggle.classList.toggle('open', isOpen);
  dom.navToggle.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

function closeNav() {
  dom.mainNav.classList.remove('open');
  dom.navToggle.classList.remove('open');
  dom.navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* ============================================
   SMOOTH SCROLL & NAV ACTIVE STATE
   ============================================ */
dom.allNavLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const targetId = link.dataset.section || link.getAttribute('href')?.replace('#', '');
    if (!targetId) return;

    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    e.preventDefault();
    closeNav();

    const navHeight = dom.header.offsetHeight;
    const top = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// Intersection Observer for active nav highlight
const observerOptions = {
  root: null,
  rootMargin: `-${dom.header.offsetHeight + 10}px 0px -60% 0px`,
  threshold: 0,
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      dom.navLinks.forEach(link => {
        const match = link.dataset.section === id || link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', match);
      });
    }
  });
}, observerOptions);

dom.sections.forEach(section => sectionObserver.observe(section));

/* ============================================
   ORDER FORM — Toggle Buttons
   ============================================ */
function setupToggleGroup(groupEl, stateKey, onChange) {
  groupEl.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      groupEl.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state[stateKey] = btn.dataset.value;
      onChange?.();
      updateTotal();
    });
  });
}

setupToggleGroup(dom.ukuranGroup, 'ukuran');
setupToggleGroup(dom.tipeGroup, 'tipe', () => {
  // Update unit label
  if (state.tipe === 'karpetan') {
    dom.jumlahUnit.textContent = '(Karpet)';
    dom.jumlahField.min = 1;
    if (parseInt(dom.jumlahField.value) < 1) dom.jumlahField.value = 1;
  } else {
    dom.jumlahUnit.textContent = '(Butir)';
    dom.jumlahField.min = 1;
  }
  state.jumlah = parseInt(dom.jumlahField.value) || 1;
});

/* ============================================
   ORDER FORM — Quantity Control
   ============================================ */
dom.qtyMinus.addEventListener('click', () => {
  const current = parseInt(dom.jumlahField.value) || 1;
  if (current > 1) {
    dom.jumlahField.value = current - 1;
    state.jumlah = current - 1;
    updateTotal();
  }
});

dom.qtyPlus.addEventListener('click', () => {
  const current = parseInt(dom.jumlahField.value) || 1;
  dom.jumlahField.value = current + 1;
  state.jumlah = current + 1;
  updateTotal();
});

dom.jumlahField.addEventListener('input', () => {
  let val = parseInt(dom.jumlahField.value);
  if (isNaN(val) || val < 1) val = 1;
  dom.jumlahField.value = val;
  state.jumlah = val;
  updateTotal();
});

/* ============================================
   CALCULATE & DISPLAY TOTAL (Real-time)
   ============================================ */
function calculateTotal() {
  const hargaPerButir = HARGA[state.ukuran];

  if (state.tipe === 'karpetan') {
    const hargaPerKarpet = hargaPerButir * BUTIR_PER_KARPET;
    const totalHarga     = hargaPerKarpet * state.jumlah;
    const totalButir     = state.jumlah * BUTIR_PER_KARPET;
    return { totalHarga, hargaPerUnit: hargaPerKarpet, totalButir };
  } else {
    const totalHarga = hargaPerButir * state.jumlah;
    return { totalHarga, hargaPerUnit: hargaPerButir, totalButir: state.jumlah };
  }
}

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka);
}

function updateTotal() {
  const { totalHarga, hargaPerUnit, totalButir } = calculateTotal();
  const hargaPerButir = HARGA[state.ukuran];
  const namaUkuran = state.ukuran.charAt(0).toUpperCase() + state.ukuran.slice(1);

  // Breakdown text
  let breakdownStr;
  if (state.tipe === 'karpetan') {
    breakdownStr = `${state.jumlah} karpet × ${formatRupiah(hargaPerUnit)} (${state.jumlah * BUTIR_PER_KARPET} butir × ${formatRupiah(hargaPerButir)})`;
  } else {
    breakdownStr = `${state.jumlah} butir × ${formatRupiah(hargaPerUnit)}`;
  }

  dom.breakdownText.textContent = breakdownStr;

  // Animate total amount change
  dom.totalAmount.style.transform = 'scale(1.08)';
  dom.totalAmount.style.color     = 'var(--clr-gold-light)';
  dom.totalAmount.textContent     = formatRupiah(totalHarga);

  setTimeout(() => {
    dom.totalAmount.style.transform = 'scale(1)';
  }, 150);
}

// Init on load
updateTotal();

/* ============================================
   FORM SUBMISSION — WhatsApp Redirect
   ============================================ */
dom.orderForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const nama     = dom.namaField.value.trim() || 'Pelanggan';
  const catatan  = dom.catatanField.value.trim();
  const { totalHarga, totalButir } = calculateTotal();
  const namaUkuran = state.ukuran.charAt(0).toUpperCase() + state.ukuran.slice(1);
  const namaTipe   = state.tipe === 'karpetan'
    ? `${state.jumlah} Karpet (${totalButir} Butir)`
    : `${state.jumlah} Butir`;

  // Compose WhatsApp message
  const pesan = [
    `🦆 *Pemesanan Telur Bebek - Awis Farm*`,
    ``,
    `👤 *Nama Pemesan:* ${nama}`,
    `🥚 *Ukuran Telur:* ${namaUkuran}`,
    `📦 *Tipe Pembelian:* ${state.tipe.charAt(0).toUpperCase() + state.tipe.slice(1)}`,
    `🔢 *Jumlah:* ${namaTipe}`,
    `💰 *Total Harga:* ${formatRupiah(totalHarga)}`,
``,
getAlamatString(),
``,
catatan ? `📝 *Catatan:* ${catatan}` : ``,
    ``,
    `Mohon konfirmasi ketersediaan dan pengiriman. Terima kasih! 🙏`,
  ].filter(line => line !== undefined).join('\n');

  const pesanEncoded = encodeURIComponent(pesan);
  const waURL = `https://wa.me/${WA_NUMBER}?text=${pesanEncoded}`;

  // Show modal
  dom.modalBody.textContent = `Pesanan ${nama}: ${namaTipe} Telur ${namaUkuran} — ${formatRupiah(totalHarga)}`;
  dom.successModal.classList.add('active');

  // Open WhatsApp after a short delay
  setTimeout(() => {
    window.open(waURL, '_blank', 'noopener,noreferrer');
  }, 1200);
});

/* ============================================
   MODAL — Close
   ============================================ */
dom.modalClose.addEventListener('click', () => {
  dom.successModal.classList.remove('active');
});

dom.successModal.addEventListener('click', (e) => {
  if (e.target === dom.successModal) {
    dom.successModal.classList.remove('active');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dom.successModal.classList.remove('active');
});

/* ============================================
   SCROLL REVEAL — Cards & Elements
   ============================================ */
function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    '.manfaat__card, .keunggulan__item, .timeline__item, .price-row, .quality-badge'
  );

  if (!('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.style.opacity = '1');
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        entry.target.style.opacity = '1';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.animationPlayState = 'paused';
    el.style.animationDelay = `${i * 0.07}s`;
    revealObserver.observe(el);
  });
}

/* ============================================
   DUCK EASTER EGG — click logo to quack
   ============================================ */
const logoEl = document.querySelector('.logo');
if (logoEl) {
  logoEl.addEventListener('click', (e) => {
    if (!e.currentTarget.dataset.quacked) {
      e.currentTarget.dataset.quacked = '1';
    }

    // Create floating quack text
    const quack = document.createElement('span');
    quack.textContent = '🦆 Kwak!';
    quack.style.cssText = `
      position: fixed;
      top: 80px; left: 50%;
      transform: translateX(-50%);
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--clr-gold);
      pointer-events: none;
      z-index: 300;
      animation: quackFloat 1.2s ease forwards;
    `;

    if (!document.getElementById('quackStyle')) {
      const style = document.createElement('style');
      style.id = 'quackStyle';
      style.textContent = `
        @keyframes quackFloat {
          0%   { opacity:1; transform: translateX(-50%) translateY(0); }
          100% { opacity:0; transform: translateX(-50%) translateY(-60px); }
        }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(quack);
    setTimeout(() => quack.remove(), 1200);
  });
}

/* ============================================
   INIT
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  updateTotal();
});

// Also handle if DOM already loaded
if (document.readyState !== 'loading') {
  initScrollReveal();
}
/* ============================================
   FITUR TAMBAHAN: ANTAR / AMBIL + ALAMAT
   ============================================ */
const metodePengirimanGroup = document.getElementById('metodePengirimanGroup');
const deliveryBlocks  = document.querySelectorAll('.delivery-block');
const pickupBlock     = document.getElementById('pickupBlock');
const provinsiField   = document.getElementById('provinsiField');
const kotaField       = document.getElementById('kotaField');
const kecamatanField  = document.getElementById('kecamatanField');
const waktuAmbilField = document.getElementById('waktuAmbilField');

let metodePengiriman = 'antar';

// ── API Wilayah Indonesia (publik, gratis, tanpa API key) ──
const API_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';

async function fetchWilayah(url) {
  try {
    const res = await fetch(url);
    return await res.json();
  } catch { return []; }
}

function populateSelect(el, items, valKey, labelKey, placeholder) {
  el.innerHTML = `<option value="">${placeholder}</option>`;
  items.forEach(item => {
    const opt = document.createElement('option');
    opt.value = item[valKey];
    opt.textContent = item[labelKey];
    el.appendChild(opt);
  });
  el.disabled = items.length === 0;
}

// Load semua provinsi saat halaman dibuka
async function loadProvinsi() {
  provinsiField.innerHTML = '<option value="">⏳ Memuat provinsi...</option>';
  provinsiField.disabled = true;
  const data = await fetchWilayah(`${API_BASE}/provinces.json`);
  if (data.length) {
    populateSelect(provinsiField, data, 'id', 'name', '-- Pilih Provinsi --');
  } else {
    provinsiField.innerHTML = '<option value="">❌ Gagal memuat, refresh halaman</option>';
  }
}

// Provinsi → Kab/Kota
provinsiField.addEventListener('change', async () => {
  kotaField.innerHTML = '<option value="">⏳ Memuat...</option>';
  kotaField.disabled = true;
  kecamatanField.innerHTML = '<option value="">-- Pilih Kecamatan --</option>';
  kecamatanField.disabled = true;
  if (!provinsiField.value) return;
  const data = await fetchWilayah(`${API_BASE}/regencies/${provinsiField.value}.json`);
  populateSelect(kotaField, data, 'id', 'name', '-- Pilih Kab/Kota --');
});

// Kab/Kota → Kecamatan
kotaField.addEventListener('change', async () => {
  kecamatanField.innerHTML = '<option value="">⏳ Memuat...</option>';
  kecamatanField.disabled = true;
  if (!kotaField.value) return;
  const data = await fetchWilayah(`${API_BASE}/districts/${kotaField.value}.json`);
  populateSelect(kecamatanField, data, 'id', 'name', '-- Pilih Kecamatan --');
});

// Toggle Diantar / Ambil Sendiri
metodePengirimanGroup.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    metodePengirimanGroup.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    metodePengiriman = btn.dataset.value;

    if (metodePengiriman === 'antar') {
      deliveryBlocks.forEach(el => el.classList.remove('hidden'));
      pickupBlock.classList.add('hidden');
    } else {
      deliveryBlocks.forEach(el => el.classList.add('hidden'));
      pickupBlock.classList.remove('hidden');
    }
  });
});

// Fungsi bantu: susun teks alamat untuk pesan WA
function getAlamatString() {
  if (metodePengiriman === 'ambil') {
    const waktu = waktuAmbilField?.value || '-';
    return `🏪 *Ambil Sendiri* di peternakan\n⏰ *Estimasi Waktu:* ${waktu}`;
  }
  const provinsi  = provinsiField.options[provinsiField.selectedIndex]?.text || '-';
  const kota      = kotaField.options[kotaField.selectedIndex]?.text || '-';
  const kecamatan = kecamatanField.options[kecamatanField.selectedIndex]?.text || '-';
  const detail    = document.getElementById('alamatDetailField')?.value?.trim() || '-';
  return `🚚 *Diantar ke:*\n   Provinsi  : ${provinsi}\n   Kab/Kota  : ${kota}\n   Kecamatan : ${kecamatan}\n   Alamat    : ${detail}`;
}

// Jalankan load provinsi
loadProvinsi();