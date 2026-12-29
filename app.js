const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3dq0F-46XtlG4NBU9trxGEKGVcwPBxkwdLbV0T8BSn8uEq1lTkjmPySl-W5W8rcDDPQ/exec";
const ADMIN_WA_1 = "6285975251761"; // Fitri (Admin 1)
const ADMIN_WA_2 = "6283861050425"; // Mitha (Admin 2)

const HARGA_PAKET = {
  "Graduation Glam MUA & Mini Photo Corner": 450000,
  "Engagement / Lamaran MUA + Backdrop Décor": 1250000,
  "Bridal Akad / Resepsi Glam + Pelaminan Intimate": 2850000,
  "Bridesmaid Glam & Group Styling": 650000,
};

const FOTO_PAKET = {
  "Graduation Glam MUA & Mini Photo Corner": "img/wisuda.jpg",
  "Engagement / Lamaran MUA + Backdrop Décor": "img/lamaran.jpg",
  "Bridal Akad / Resepsi Glam + Pelaminan Intimate": "img/bridal.jpg",
  "Bridesmaid Glam & Group Styling": "img/bridesmaid.jpg",
};

const HARGA_SKALA = {
  "Personal / Home Service (1 Klien + Dekor 2x2m)": 0,
  "Couple / Intimate Event (Pasangan + Dekor 3x3m)": 350000,
  "Full Event / Family Package (Rombongan + Full Set Dekor)": 750000,
};

const HARGA_PER_EKSTRA = 125000;

const KODE_PROMO = {
  ATELIER10: 0.1,
  BRIDAL15: 0.15,
  GLAM20: 0.2,
};

let jadwalTerdaftar = [];
let semuaDataAntrean = [];

function formatRupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function parseRupiah(teks) {
  if (!teks) return 0;
  return parseInt(String(teks).replace(/[^0-9]/g, ""), 10) || 0;
}

// Inisialisasi Floating Pop-up WhatsApp (Admin 1 Fitri & Admin 2 Mitha)
function initWhatsAppPopup() {
  if (document.getElementById("wa-floating-widget")) return;

  const pesanTanyaFitri = encodeURIComponent(
    "Halo Kak Fitri, saya tertarik dengan layanan Atelier Fita. Saya ingin bertanya lebih lanjut mengenai paket Makeup Artist (MUA) dan Event Styling yang tersedia. Boleh minta informasi lengkapnya, Kak? Terima kasih 😊",
  );
  const pesanTanyaMitha = encodeURIComponent(
    "Halo Kak Mitha, saya tertarik dengan layanan Atelier Fita. Saya ingin bertanya lebih lanjut mengenai paket Makeup Artist (MUA) dan Event Styling yang tersedia. Boleh minta informasi lengkapnya, Kak? Terima kasih 😊",
  );

  const wrapper = document.createElement("div");
  wrapper.id = "wa-floating-widget";
  wrapper.className = "wa-floating-wrapper";
  wrapper.innerHTML = `
    <div id="wa-popup-box" class="wa-popup-card d-none">
      <div class="wa-popup-header d-flex justify-content-between align-items-start">
        <div>
          <div class="fw-bold font-serif-title fs-6">Konsultasi Atelier Fita ✨</div>
          <div class="small opacity-75" style="font-size: 0.78rem;">Pilih admin untuk tanya paket, jadwal & moodboard:</div>
        </div>
        <button type="button" id="wa-close-btn" class="btn-close btn-close-white btn-sm" aria-label="Tutup"></button>
      </div>
      <div class="p-3 d-flex flex-column gap-2">
        <a href="https://wa.me/${ADMIN_WA_1}?text=${pesanTanyaFitri}" target="_blank" class="wa-admin-item">
          <div class="wa-avatar-circle">F</div>
          <div class="flex-grow-1">
            <div class="fw-bold small">Fitri <span class="badge rounded-pill" style="background-color: #8f5c64; font-size: 0.68rem;">Admin 1</span></div>
            <div class="text-muted" style="font-size: 0.78rem;">0859-7525-1761 • Online</div>
          </div>
          <span class="text-success fw-bold">&rarr;</span>
        </a>
        <a href="https://wa.me/${ADMIN_WA_2}?text=${pesanTanyaMitha}" target="_blank" class="wa-admin-item">
          <div class="wa-avatar-circle" style="background-color: #1ebe5d;">M</div>
          <div class="flex-grow-1">
            <div class="fw-bold small">Mitha <span class="badge rounded-pill" style="background-color: #3a2628; font-size: 0.68rem;">Admin 2</span></div>
            <div class="text-muted" style="font-size: 0.78rem;">0838-6105-0425 • Online</div>
          </div>
          <span class="text-success fw-bold">&rarr;</span>
        </a>
      </div>
    </div>
    <button type="button" id="wa-toggle-btn" class="wa-float-btn">
      <span>💬</span>
      <span>Tanya Admin WA</span>
    </button>
  `;

  document.body.appendChild(wrapper);

  const toggleBtn = document.getElementById("wa-toggle-btn");
  const closeBtn = document.getElementById("wa-close-btn");
  const popupBox = document.getElementById("wa-popup-box");

  toggleBtn.addEventListener("click", () => {
    popupBox.classList.toggle("d-none");
  });

  closeBtn.addEventListener("click", () => {
    popupBox.classList.add("d-none");
  });
}

function updateLivePreview() {
  const jenisEl = document.getElementById("jenis_buket");
  const ucapanEl = document.getElementById("ucapan");
  const imgPreview = document.getElementById("preview-img");
  const teksPreview = document.getElementById("preview-ucapan-text");

  if (jenisEl && imgPreview) {
    imgPreview.src = FOTO_PAKET[jenisEl.value] || "img/wisuda.jpg";
  }
  if (ucapanEl && teksPreview) {
    const isiCatatan = ucapanEl.value.trim();
    teksPreview.textContent = isiCatatan ? `"${isiCatatan}"` : `"Venue rumah di Sleman, request soft-glam look dengan bunga putih-sage."`;
  }
}

function hitungTotal() {
  const jenisEl = document.getElementById("jenis_buket");
  const ukuranEl = document.getElementById("ukuran");
  const tambahanEl = document.getElementById("tambahan");
  const wrappingEl = document.getElementById("wrapping");
  const promoEl = document.getElementById("kode_promo");

  if (!jenisEl) return 0;

  const paket = jenisEl.value;
  const skala = ukuranEl.value;
  const tambahan = parseInt(tambahanEl.value) || 0;
  const tema = wrappingEl.value;
  const kodeInput = promoEl ? promoEl.value.trim().toUpperCase() : "";

  const hargaDasar = HARGA_PAKET[paket] || 0;
  const biayaSkala = HARGA_SKALA[skala] || 0;
  const biayaTambahan = tambahan * HARGA_PER_EKSTRA;
  const subtotal = hargaDasar + biayaSkala + biayaTambahan;

  const persenDiskon = KODE_PROMO[kodeInput] || 0;
  const nominalDiskon = subtotal * persenDiskon;
  const totalAkhir = subtotal - nominalDiskon;

  // Hitung skema DP 30% & Sisa Pelunasan 70%
  const nominalDP = totalAkhir * 0.3;
  const sisaPelunasan = totalAkhir - nominalDP;

  const statusPromoEl = document.getElementById("status-promo");
  const barisDiskonEl = document.getElementById("baris-diskon");
  const sumDiskonEl = document.getElementById("sum-diskon");

  if (statusPromoEl && barisDiskonEl && sumDiskonEl) {
    if (persenDiskon > 0) {
      statusPromoEl.innerHTML = `<span class="text-success fw-semibold">✅ Voucher <b>${kodeInput}</b> aktif! Potongan ${persenDiskon * 100}%</span>`;
      barisDiskonEl.classList.remove("d-none");
      sumDiskonEl.textContent = `- ${formatRupiah(nominalDiskon)}`;
    } else if (kodeInput !== "") {
      statusPromoEl.innerHTML = `<span class="text-danger">❌ Kode promo tidak valid (Coba: ATELIER10 / BRIDAL15)</span>`;
      barisDiskonEl.classList.add("d-none");
    } else {
      statusPromoEl.textContent = "Gunakan kode ATELIER10 untuk potongan 10%";
      barisDiskonEl.classList.add("d-none");
    }
  }

  document.getElementById("sum-jenis").textContent = paket;
  document.getElementById("sum-ukuran").textContent = skala;
  document.getElementById("sum-wrapping").textContent = tema;
  document.getElementById("sum-tambahan").textContent = `${tambahan} sesi/item (${formatRupiah(biayaTambahan)})`;
  document.getElementById("sum-dasar").textContent = formatRupiah(hargaDasar + biayaSkala);
  document.getElementById("sum-total").textContent = formatRupiah(totalAkhir);

  const dpEl = document.getElementById("sum-dp");
  const pelunasanEl = document.getElementById("sum-pelunasan");
  if (dpEl) dpEl.textContent = formatRupiah(nominalDP);
  if (pelunasanEl) pelunasanEl.textContent = formatRupiah(sisaPelunasan);

  updateLivePreview();
  return totalAkhir;
}

// Cek ketersediaan tanggal acara dari database Spreadsheet
async function muatJadwalUntukCekTanggal() {
  try {
    const res = await fetch(SCRIPT_URL);
    const data = await res.json();
    if (Array.isArray(data)) {
      jadwalTerdaftar = data
        .map((item) => {
          if (!item.tanggal_ambil) return "";
          return new Date(item.tanggal_ambil).toISOString().split("T")[0];
        })
        .filter(Boolean);
      cekKetersediaanTanggal();
    }
  } catch (e) {
    console.warn("Tidak dapat memuat jadwal tanggal:", e);
  }
}

function cekKetersediaanTanggal() {
  const inputTanggal = document.getElementById("tanggal_ambil");
  const statusEl = document.getElementById("status-tanggal");
  if (!inputTanggal || !statusEl || !inputTanggal.value) return;

  const tglDipilih = inputTanggal.value;
  const jumlahBookingPadaTanggal = jadwalTerdaftar.filter((tgl) => tgl === tglDipilih).length;

  if (jumlahBookingPadaTanggal >= 2) {
    statusEl.innerHTML = `<span class="text-danger fw-semibold">❌ Slot tim studio pada tanggal ini sudah PENUH (2/2 tim terjadwal). Pilih tanggal lain.</span>`;
  } else if (jumlahBookingPadaTanggal === 1) {
    statusEl.innerHTML = `<span class="text-warning fw-semibold" style="color: #b45309 !important;">⚠️ Tersisa 1 slot tim terakhir pada tanggal ini (1/2 terisi).</span>`;
  } else {
    statusEl.innerHTML = `<span class="text-success fw-semibold">✅ Tanggal tersedia (2/2 slot tim studio kosong).</span>`;
  }
}

// Filter kategori di halaman galeri.html
function filterGaleri(kategori, btnEl) {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("btn-atelier", "active");
    btn.classList.add("btn-outline-atelier");
  });
  if (btnEl) {
    btnEl.classList.remove("btn-outline-atelier");
    btnEl.classList.add("btn-atelier", "active");
  }

  document.querySelectorAll(".galeri-item").forEach((card) => {
    if (kategori === "all" || card.getAttribute("data-kategori") === kategori) {
      card.classList.remove("d-none");
    } else {
      card.classList.add("d-none");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Tampilkan pop-up WhatsApp Admin 1 (Fitri) & Admin 2 (Mitha) di semua halaman
  initWhatsAppPopup();

  const params = new URLSearchParams(window.location.search);

  // Tangkap parameter ?paket=... dari kartu Beranda (index.html)
  const paketDariBeranda = params.get("paket");
  const paketSelect = document.getElementById("jenis_buket");
  if (paketDariBeranda && paketSelect) {
    for (let i = 0; i < paketSelect.options.length; i++) {
      if (paketSelect.options[i].value === paketDariBeranda) {
        paketSelect.selectedIndex = i;
        break;
      }
    }
  }

  // Tangkap parameter ?tema=... dari halaman galeri.html
  const temaDariGaleri = params.get("tema");
  const wrappingSelect = document.getElementById("wrapping");
  if (temaDariGaleri && wrappingSelect) {
    for (let i = 0; i < wrappingSelect.options.length; i++) {
      if (wrappingSelect.options[i].value === temaDariGaleri) {
        wrappingSelect.selectedIndex = i;
        break;
      }
    }
  }

  const inputTanggal = document.getElementById("tanggal_ambil");
  if (inputTanggal) {
    const besok = new Date();
    besok.setDate(besok.getDate() + 1);
    const minDateStr = besok.toISOString().split("T")[0];
    inputTanggal.min = minDateStr;
    inputTanggal.value = minDateStr;
    inputTanggal.addEventListener("change", cekKetersediaanTanggal);
    muatJadwalUntukCekTanggal();
  }

  const formBooking = document.getElementById("form-pesanan");
  if (formBooking) {
    ["jenis_buket", "ukuran", "tambahan", "wrapping", "kode_promo", "ucapan"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", hitungTotal);
        el.addEventListener("input", hitungTotal);
      }
    });
    hitungTotal();

    formBooking.addEventListener("submit", async (e) => {
      e.preventDefault();

      const btnSubmit = document.getElementById("btn-submit");
      const alertBox = document.getElementById("alert-status");
      const totalBiaya = hitungTotal();
      const nominalDP = formatRupiah(totalBiaya * 0.3);
      const kodePromo = (document.getElementById("kode_promo")?.value || "").trim().toUpperCase();
      const catatanKlien = document.getElementById("ucapan").value.trim() || "-";

      const payload = {
        nama: document.getElementById("nama").value.trim(),
        whatsapp: document.getElementById("whatsapp").value.trim(),
        jenis_buket: document.getElementById("jenis_buket").value,
        ukuran: document.getElementById("ukuran").value,
        tambahan: parseInt(document.getElementById("tambahan").value) || 0,
        wrapping: document.getElementById("wrapping").value,
        tanggal_ambil: document.getElementById("tanggal_ambil").value,
        ucapan: KODE_PROMO[kodePromo] ? `${catatanKlien} [Promo: ${kodePromo}]` : catatanKlien,
        total_harga: formatRupiah(totalBiaya),
      };

      const pesanWA = encodeURIComponent(
        `Halo Atelier Fita — MUA & Event Styling! ✨\nSaya baru saja melakukan reservasi jadwal melalui website:\n\n` +
          `• *Nama Klien:* ${payload.nama}\n` +
          `• *Paket Layanan:* ${payload.jenis_buket}\n` +
          `• *Skala Acara:* ${payload.ukuran}\n` +
          `• *Tema Rias & Dekor:* ${payload.wrapping}\n` +
          `• *Tambahan Ekstra:* ${payload.tambahan} sesi/item\n` +
          `• *Tanggal Acara:* ${payload.tanggal_ambil}\n` +
          `• *Alamat & Request:* ${payload.ucapan}\n` +
          `• *Total Estimasi:* ${payload.total_harga}\n` +
          `• *Rencana DP Kunci Jadwal (30%):* ${nominalDP}\n\n` +
          `Mohon konfirmasi nomor rekening studio untuk pembayaran DP ya. Terima kasih!`,
      );
      const waLinkAdmin1 = `https://wa.me/${ADMIN_WA_1}?text=${pesanWA}`;
      const waLinkAdmin2 = `https://wa.me/${ADMIN_WA_2}?text=${pesanWA}`;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Mengunci Jadwal Tim Studio...`;

      try {
        await fetch(SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        jadwalTerdaftar.push(payload.tanggal_ambil);

        alertBox.className = "alert alert-success mt-3 rounded-4";
        alertBox.innerHTML = `
          <strong>✨ Reservasi Jadwal Berhasil Dicatat!</strong><br>
          Terima kasih <b>${payload.nama}</b>, booking paket <b>${payload.jenis_buket}</b> senilai <b>${payload.total_harga}</b> (DP 30%: <b>${nominalDP}</b>) telah masuk ke Google Spreadsheet.
          <div class="d-flex flex-wrap gap-2 mt-3">
            <a href="${waLinkAdmin1}" target="_blank" class="btn btn-sm btn-success rounded-pill px-3">💬 Konfirmasi ke Admin 1 (Fitri)</a>
            <a href="${waLinkAdmin2}" target="_blank" class="btn btn-sm btn-outline-success rounded-pill px-3">💬 Konfirmasi ke Admin 2 (Mitha)</a>
            <a href="antrean.html" class="btn btn-sm btn-atelier">Lihat Jadwal Studio &rarr;</a>
          </div>
        `;
        alertBox.classList.remove("d-none");
        formBooking.reset();
        if (inputTanggal) {
          const besok = new Date();
          besok.setDate(besok.getDate() + 1);
          inputTanggal.value = besok.toISOString().split("T")[0];
          cekKetersediaanTanggal();
        }
        hitungTotal();
      } catch (error) {
        alertBox.className = "alert alert-danger mt-3 rounded-4";
        alertBox.textContent = "Terjadi kendala koneksi. Silakan coba lagi.";
        alertBox.classList.remove("d-none");
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = `Kunci Jadwal & Kirim Booking`;
      }
    });
  }

  const tabelAntrean = document.getElementById("tabel-antrean-body");
  if (tabelAntrean) {
    muatAntrean();
    const searchInput = document.getElementById("search-klien");
    const filterPaketSelect = document.getElementById("filter-paket");
    if (searchInput) searchInput.addEventListener("input", renderTabelAntrean);
    if (filterPaketSelect) filterPaketSelect.addEventListener("change", renderTabelAntrean);
  }
});

async function muatAntrean() {
  const tbody = document.getElementById("tabel-antrean-body");
  const loadingEl = document.getElementById("loading-antrean");

  try {
    const res = await fetch(SCRIPT_URL);
    const data = await res.json();

    loadingEl.classList.add("d-none");
    semuaDataAntrean = Array.isArray(data) ? data : [];

    let totalOmzet = 0;
    const hitungPaket = {};

    semuaDataAntrean.forEach((item) => {
      totalOmzet += parseRupiah(item.total_harga);
      const paket = item.jenis_buket || "Lainnya";
      hitungPaket[paket] = (hitungPaket[paket] || 0) + 1;
    });

    let paketTerlaris = "-";
    let maxCount = 0;
    for (const [namaPaket, jumlah] of Object.entries(hitungPaket)) {
      if (jumlah > maxCount) {
        maxCount = jumlah;
        paketTerlaris = `${namaPaket.split(" +")[0].split(" &")[0]} (${jumlah}x)`;
      }
    }

    const kpiTotalEl = document.getElementById("kpi-total-pesanan");
    const kpiOmzetEl = document.getElementById("kpi-total-omzet");
    const kpiMenuEl = document.getElementById("kpi-menu-terlaris");
    if (kpiTotalEl) kpiTotalEl.textContent = `${semuaDataAntrean.length} Klien`;
    if (kpiOmzetEl) kpiOmzetEl.textContent = formatRupiah(totalOmzet);
    if (kpiMenuEl) kpiMenuEl.textContent = paketTerlaris;

    renderTabelAntrean();
  } catch (err) {
    loadingEl.classList.add("d-none");
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat data dari Spreadsheet. Pastikan Web App Apps Script sudah aktif.</td></tr>`;
  }
}

function renderTabelAntrean() {
  const tbody = document.getElementById("tabel-antrean-body");
  if (!tbody) return;

  const kataKunci = (document.getElementById("search-klien")?.value || "").toLowerCase().trim();
  const filterPaket = document.getElementById("filter-paket")?.value || "";

  const hasilFilter = semuaDataAntrean.filter((item) => {
    const cocokNama = (item.nama || "").toLowerCase().includes(kataKunci) || (item.wrapping || "").toLowerCase().includes(kataKunci);
    const cocokPaket = filterPaket === "" || item.jenis_buket === filterPaket;
    return cocokNama && cocokPaket;
  });

  tbody.innerHTML = "";
  if (hasilFilter.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Tidak ada jadwal booking yang sesuai pencarian.</td></tr>`;
    return;
  }

  [...hasilFilter].reverse().forEach((item, idx) => {
    const tglAcara = item.tanggal_ambil ? new Date(item.tanggal_ambil).toLocaleDateString("id-ID") : "-";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><span class="badge bg-secondary">#${hasilFilter.length - idx}</span></td>
      <td class="fw-bold">${item.nama || "-"}</td>
      <td>${item.jenis_buket || "-"}</td>
      <td>${item.ukuran || "-"}</td>
      <td>${item.wrapping || "-"} (+${item.tambahan || 0} ekstra)</td>
      <td>${tglAcara}</td>
      <td class="fw-bold" style="color: #8f5c64;">${item.total_harga || "-"}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Ekspor laporan jadwal studio ke file CSV (bisa dibuka langsung di Excel)
function unduhLaporanCSV() {
  if (!semuaDataAntrean || semuaDataAntrean.length === 0) {
    alert("Belum ada data jadwal booking untuk diunduh.");
    return;
  }

  const header = ["No", "Nama Klien", "No WhatsApp", "Paket Layanan", "Skala Acara", "Tambahan Ekstra", "Tema Rias & Dekor", "Tanggal Acara", "Catatan", "Total Biaya"];
  const rows = semuaDataAntrean.map((item, idx) => [
    idx + 1,
    `"${(item.nama || "").replace(/"/g, '""')}"`,
    `"${item.whatsapp || ""}"`,
    `"${(item.jenis_buket || "").replace(/"/g, '""')}"`,
    `"${(item.ukuran || "").replace(/"/g, '""')}"`,
    item.tambahan || 0,
    `"${(item.wrapping || "").replace(/"/g, '""')}"`,
    item.tanggal_ambil ? new Date(item.tanggal_ambil).toLocaleDateString("id-ID") : "-",
    `"${(item.ucapan || "").replace(/"/g, '""')}"`,
    `"${item.total_harga || ""}"`,
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [header.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Laporan_Jadwal_Atelier_Fita_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
