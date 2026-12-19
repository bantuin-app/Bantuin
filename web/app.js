const screens = {
  home: `
    <div class="mock-header">
      <div>
        <div class="mock-sub">Lokasi Pelanggan</div>
        <div class="mock-title">Klojen, Kota Malang</div>
      </div>
      <span class="mock-badge">Mode Pelanggan</span>
    </div>
    <div class="mock-card">
      <div class="mock-title">Butuh bantuan apa hari ini?</div>
      <div class="mock-sub">Pilih kategori untuk cari teknisi terdekat dalam radius 10 km.</div>
    </div>
    <div class="mock-grid">
      <div class="mock-chip">Listrik</div>
      <div class="mock-chip">AC &amp; Elektronik</div>
      <div class="mock-chip">Bangunan</div>
      <div class="mock-chip">Kebersihan</div>
      <div class="mock-chip">Angkut Barang</div>
      <div class="mock-chip">Pipa &amp; Pompa</div>
    </div>
  `,
  match: `
    <div class="mock-header">
      <div>
        <div class="mock-title">Teknisi AC &amp; Elektronik</div>
        <div class="mock-sub">Radius 10 km • 4 mitra siap</div>
      </div>
      <span class="mock-badge">Terurut</span>
    </div>
    <div class="mock-card">
      <span class="mock-badge">✓ Mitra Terpercaya</span>
      <div class="mock-row"><strong>Budi Santoso Teknik</strong><span>⭐ 4.9</span></div>
      <div class="mock-sub">1.4 km • Rasio selesai 98%</div>
      <div class="mock-row" style="margin-top:6px;">
        <span class="mock-sub">Mulai dari</span>
        <span class="mock-price">Rp50.000</span>
      </div>
    </div>
    <div class="mock-card">
      <span class="mock-badge">✓ Mitra Terpercaya</span>
      <div class="mock-row"><strong>Dingin Jaya Service</strong><span>⭐ 4.8</span></div>
      <div class="mock-sub">2.6 km • Rasio selesai 95%</div>
      <div class="mock-row" style="margin-top:6px;">
        <span class="mock-sub">Mulai dari</span>
        <span class="mock-price">Rp55.000</span>
      </div>
    </div>
  `,
  estimate: `
    <div class="mock-header">
      <div>
        <div class="mock-title">Rincian Biaya Transparan</div>
        <div class="mock-sub">Cuci AC 1 PK • Jadwal 14:30 WIB</div>
      </div>
    </div>
    <div class="mock-card">
      <div class="mock-row"><span>Tarif Dasar Jasa</span><span>Rp50.000</span></div>
      <div class="mock-row"><span>Biaya Jarak (2.0 km)</span><span>Rp4.000</span></div>
      <div class="mock-row"><span>Kompleksitas (Sedang 1.25x)</span><span>+ Rp13.500</span></div>
      <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;" />
      <div class="mock-row"><strong>Total Pembayaran</strong><span class="mock-price">Rp67.500</span></div>
    </div>
    <div class="mock-card">
      <div class="mock-title">Metode Pembayaran</div>
      <div class="mock-sub">QRIS (Non-tunai aman) atau Tunai di Tempat</div>
    </div>
  `,
  provider: `
    <div class="mock-header">
      <div>
        <div class="mock-title">Dashboard Mitra</div>
        <div class="mock-sub">Trust Score 92.5 • Mitra Terpercaya</div>
      </div>
      <span class="mock-badge">Siap Order</span>
    </div>
    <div class="mock-card">
      <div class="mock-row"><span>Pesanan Aktif</span><strong>2 Order</strong></div>
      <div class="mock-row"><span>Saldo QRIS Siap Tarik</span><span class="mock-price">Rp340.000</span></div>
    </div>
    <div class="mock-card">
      <div class="mock-title">Kelola Layanan &amp; Pangkalan</div>
      <div class="mock-sub">Atur tarif layanan, jam operasional, titik lokasi GPS, dan chat pelanggan langsung dari satu tempat.</div>
    </div>
  `
};

const screenContainer = document.getElementById("phoneScreenContent");
const tabs = document.querySelectorAll(".preview-tab");

function renderScreen(key) {
  if (!screenContainer || !screens[key]) return;
  screenContainer.innerHTML = screens[key];
  tabs.forEach((tab) => {
    const active = tab.dataset.screen === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => renderScreen(tab.dataset.screen));
});

renderScreen("home");

// Theme Toggle
const themeBtn = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("bantuin-web-theme");
if (savedTheme === "dark" || savedTheme === "light") {
  document.documentElement.setAttribute("data-theme", savedTheme);
}

themeBtn?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("bantuin-web-theme", next);
});

// Toast notification when clicking Download APK
const toast = document.getElementById("downloadToast");
let toastTimer;
document.querySelectorAll(".apk-download-trigger").forEach((el) => {
  el.addEventListener("click", () => {
    if (!toast) return;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 5000);
  });
});
