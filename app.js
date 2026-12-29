const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3dq0F-46XtlG4NBU9trxGEKGVcwPBxkwdLbV0T8BSn8uEq1lTkjmPySl-W5W8rcDDPQ/exec";

// Nomor WhatsApp Admin Atelier Fita (ubah ke nomor kalian jika perlu, awali 62)
const ADMIN_WA = "6281234567890";

// Daftar harga paket bundling MUA & Event Styling
const HARGA_PAKET = {
  "Graduation Glam MUA & Mini Photo Corner": 450000,
  "Engagement / Lamaran MUA + Backdrop Décor": 1250000,
  "Bridal Akad / Resepsi Glam + Pelaminan Intimate": 2850000,
  "Bridesmaid Glam & Group Styling": 650000,
};

// Foto pratinjau dinamis dari folder lokal img/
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

const HARGA_PER_EKSTRA = 125000; // per tambahan rias keluarga / sesi retouch / bunga segar ekstra

// Daftar Kode Voucher Promo
const KODE_PROMO = {
  ATELIER10: 0.1, // Diskon 10%
  BRIDAL15: 0.15, // Diskon 15%
  GLAM20: 0.2, // Diskon 20%
};

function formatRupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function parseRupiah(teks) {
  if (!teks) return 0;
  return parseInt(String(teks).replace(/[^0-9]/g, ""), 10) || 0;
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

  // Cek diskon voucher
  const persenDiskon = KODE_PROMO[kodeInput] || 0;
  const nominalDiskon = subtotal * persenDiskon;
  const totalAkhir = subtotal - nominalDiskon;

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

  updateLivePreview();
  return totalAkhir;
}

document.addEventListener("DOMContentLoaded", () => {
  // Set tanggal minimal acara = besok (H+1)
  const inputTanggal = document.getElementById("tanggal_ambil");
  if (inputTanggal) {
    const besok = new Date();
    besok.setDate(besok.getDate() + 1);
    const minDateStr = besok.toISOString().split("T")[0];
    inputTanggal.min = minDateStr;
    inputTanggal.value = minDateStr;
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
          `• *Total Estimasi:* ${payload.total_harga}\n\n` +
          `Mohon konfirmasi ketersediaan tim MUA & dekorasinya ya. Terima kasih!`,
      );
      const waLink = `https://wa.me/${ADMIN_WA}?text=${pesanWA}`;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Mengunci Jadwal Tim Studio...`;

      try {
        await fetch(SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        alertBox.className = "alert alert-success mt-3 rounded-4";
        alertBox.innerHTML = `
          <strong>✨ Reservasi Jadwal Berhasil Dicatat!</strong><br>
          Terima kasih <b>${payload.nama}</b>, booking paket <b>${payload.jenis_buket}</b> senilai <b>${payload.total_harga}</b> telah masuk ke jadwal Google Spreadsheet Atelier Fita.
          <div class="d-flex flex-wrap gap-2 mt-3">
            <a href="${waLink}" target="_blank" class="btn btn-sm btn-success rounded-pill px-3">💬 Konfirmasi ke WhatsApp Studio</a>
            <a href="antrean.html" class="btn btn-sm btn-atelier">Lihat Jadwal Booking &rarr;</a>
          </div>
        `;
        alertBox.classList.remove("d-none");
        formBooking.reset();
        if (inputTanggal) {
          const besok = new Date();
          besok.setDate(besok.getDate() + 1);
          inputTanggal.value = besok.toISOString().split("T")[0];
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
  }
});

async function muatAntrean() {
  const tbody = document.getElementById("tabel-antrean-body");
  const loadingEl = document.getElementById("loading-antrean");

  try {
    const res = await fetch(SCRIPT_URL);
    const data = await res.json();

    loadingEl.classList.add("d-none");
    tbody.innerHTML = "";

    let totalOmzet = 0;
    const hitungPaket = {};

    if (data && data.length > 0) {
      data.forEach((item) => {
        totalOmzet += parseRupiah(item.total_harga);
        const paket = item.jenis_buket || "Lainnya";
        hitungPaket[paket] = (hitungPaket[paket] || 0) + 1;
      });
    }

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
    if (kpiTotalEl) kpiTotalEl.textContent = `${data ? data.length : 0} Klien`;
    if (kpiOmzetEl) kpiOmzetEl.textContent = formatRupiah(totalOmzet);
    if (kpiMenuEl) kpiMenuEl.textContent = paketTerlaris;

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada jadwal booking di Spreadsheet.</td></tr>`;
      return;
    }

    data.reverse().forEach((item, idx) => {
      const tglAcara = item.tanggal_ambil ? new Date(item.tanggal_ambil).toLocaleDateString("id-ID") : "-";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><span class="badge bg-secondary">#${data.length - idx}</span></td>
        <td class="fw-bold">${item.nama || "-"}</td>
        <td>${item.jenis_buket || "-"}</td>
        <td>${item.ukuran || "-"}</td>
        <td>${item.wrapping || "-"} (+${item.tambahan || 0} ekstra)</td>
        <td>${tglAcara}</td>
        <td class="fw-bold" style="color: #8f5c64;">${item.total_harga || "-"}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    loadingEl.classList.add("d-none");
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat data dari Spreadsheet. Pastikan Web App Apps Script sudah aktif.</td></tr>`;
  }
}
