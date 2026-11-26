document.addEventListener("DOMContentLoaded", () => {
  const GUEST_STORAGE_KEY = "undangan_nikahan_tamu_v1";

  const sampleGuests = [
    { id: "W-01", nama_tamu: "Bos Dandi& Keluarga", relasi: "Keluarga Besar", no_whatsapp: "081234567801" },
    { id: "W-02", nama_tamu: "Bilal Shaki", relasi: "Sahabat SMP", no_whatsapp: "089501295726" },
    { id: "W-03", nama_tamu: "Rizky Pratama", relasi: "Rekan Kerja", no_whatsapp: "081234567803" },
    { id: "W-04", nama_tamu: "Nadia Kusuma", relasi: "Keluarga Mempelai", no_whatsapp: "081234567804" },
    { id: "W-05", nama_tamu: "Dimas Anggara", relasi: "Sahabat SMA", no_whatsapp: "081234567805" },
  ];

  const tableBody = document.getElementById("guest-table-body");
  const totalPill = document.getElementById("guest-total-pill");
  const csvInput = document.getElementById("csv-file-input");
  const loadSampleBtn = document.getElementById("load-sample-csv-btn");
  const resetBtn = document.getElementById("reset-guests-btn");
  const csvStatus = document.getElementById("csv-status");
  const addGuestForm = document.getElementById("add-guest-form");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function formatWaPhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) {
      return `62${digits.slice(1)}`;
    }
    return digits;
  }

  function buildInvitationUrl(guest) {
    const url = new URL("index.html", window.location.href);
    url.searchParams.set("to", guest.nama_tamu);
    if (guest.relasi) {
      url.searchParams.set("relasi", guest.relasi);
    }
    return url.toString();
  }

  function buildWaMessage(guest, inviteUrl) {
    return [
      `Halo *${guest.nama_tamu}* (${guest.relasi || "Tamu Undangan"}),`,
      ``,
      `Kami mengundang Anda untuk hadir pada hari bahagia pernikahan kami:`,
      `*Floryn Senju & Robin Oops*`,
      `Sabtu, 19 Desember 2026`,
      `Living World, Alam Sutera, Tangsel`,
      ``,
      `Buka undangan digital di sini:`,
      inviteUrl,
      ``,
      `Kehadiran serta doa restu Anda sangat berarti bagi kami. Terima kasih!`,
    ].join("\n");
  }

  function loadGuests() {
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(sampleGuests));
        return [...sampleGuests];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : [...sampleGuests];
    } catch {
      return [...sampleGuests];
    }
  }

  function saveGuests(list) {
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Abaikan jika gagal menyimpan
    }
  }

  let guests = loadGuests();

  function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = "";

    if (totalPill) {
      totalPill.textContent = `${guests.length} Tamu`;
    }

    guests.forEach((guest, index) => {
      const tr = document.createElement("tr");
      const inviteUrl = buildInvitationUrl(guest);
      const waDigits = formatWaPhone(guest.no_whatsapp);
      const waText = encodeURIComponent(buildWaMessage(guest, inviteUrl));
      const waHref = waDigits
        ? `https://wa.me/${waDigits}?text=${waText}`
        : `https://wa.me/?text=${waText}`;

      const tdId = document.createElement("td");
      tdId.textContent = guest.id || `W-${String(index + 1).padStart(2, "0")}`;

      const tdName = document.createElement("td");
      tdName.textContent = guest.nama_tamu;

      const tdRole = document.createElement("td");
      tdRole.textContent = guest.relasi || "-";

      const tdWa = document.createElement("td");
      tdWa.textContent = guest.no_whatsapp || "-";

      const tdLink = document.createElement("td");
      const linkAnchor = document.createElement("a");
      linkAnchor.href = inviteUrl;
      linkAnchor.target = "_blank";
      linkAnchor.rel = "noopener noreferrer";
      linkAnchor.className = "link-chip";
      linkAnchor.textContent = inviteUrl;
      tdLink.appendChild(linkAnchor);

      const tdAction = document.createElement("td");
      const waBtn = document.createElement("a");
      waBtn.href = waHref;
      waBtn.target = "_blank";
      waBtn.rel = "noopener noreferrer";
      waBtn.className = "btn-wa";
      waBtn.textContent = "Kirim Undangan WhatsApp";
      tdAction.appendChild(waBtn);

      tr.appendChild(tdId);
      tr.appendChild(tdName);
      tr.appendChild(tdRole);
      tr.appendChild(tdWa);
      tr.appendChild(tdLink);
      tr.appendChild(tdAction);

      tableBody.appendChild(tr);
    });
  }

  function parseCsvText(csvText) {
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const idxId = headers.indexOf("id");
    const idxName = headers.indexOf("nama_tamu");
    const idxRole = headers.indexOf("relasi") !== -1 ? headers.indexOf("relasi") : headers.indexOf("kategori");
    const idxWa = headers.indexOf("no_whatsapp");

    const parsedRows = [];
    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const nama = idxName >= 0 ? cols[idxName] : cols[1];
      if (!nama) continue;

      parsedRows.push({
        id: (idxId >= 0 && cols[idxId]) || `W-${String(i).padStart(2, "0")}`,
        nama_tamu: nama,
        relasi: (idxRole >= 0 && cols[idxRole]) || "Tamu Undangan",
        no_whatsapp: (idxWa >= 0 && cols[idxWa]) || "",
      });
    }

    return parsedRows;
  }

  if (csvInput) {
    csvInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = String(event.target?.result || "");
        const imported = parseCsvText(content);
        if (!imported.length) {
          showToast("Format CSV tidak valid atau kosong");
          return;
        }
        guests = imported;
        saveGuests(guests);
        renderTable();
        if (csvStatus) csvStatus.textContent = `Dimuat dari: ${file.name}`;
        showToast(`${imported.length} data tamu berhasil diimpor`);
      };
      reader.readAsText(file);
    });
  }

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener("click", () => {
      const csvSample = [
        "id,nama_tamu,relasi,no_whatsapp",
        "W-01,Budi Santoso & Keluarga,Keluarga Besar,081234567801",
        "W-02,Siti Aminah,Sahabat SMP,081234567802",
        "W-03,Rizky Pratama,Rekan Kerja,081234567803",
        "W-04,Nadia Kusuma,Keluarga Mempelai,081234567804",
        "W-05,Dimas Anggara,Sahabat SMA,081234567805",
      ].join("\n");

      guests = parseCsvText(csvSample);
      saveGuests(guests);
      renderTable();
      if (csvStatus) csvStatus.textContent = "Contoh data CSV dimuat";
      showToast("Contoh data CSV berhasil dimuat");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      guests = [...sampleGuests];
      saveGuests(guests);
      renderTable();
      if (csvStatus) csvStatus.textContent = "Dikembalikan ke data bawaan";
      showToast("Data tamu direset");
    });
  }

  if (addGuestForm) {
    addGuestForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("new-guest-name");
      const roleInput = document.getElementById("new-guest-role");
      const waInput = document.getElementById("new-guest-wa");

      const nama = nameInput ? nameInput.value.trim() : "";
      const relasi = roleInput ? roleInput.value.trim() : "";
      const wa = waInput ? waInput.value.trim() : "";

      if (!nama || !relasi || !wa) return;

      const nextNum = guests.length + 1;
      guests.push({
        id: `W-${String(nextNum).padStart(2, "0")}`,
        nama_tamu: nama,
        relasi,
        no_whatsapp: wa,
      });

      saveGuests(guests);
      renderTable();

      if (nameInput) nameInput.value = "";
      if (roleInput) roleInput.value = "";
      if (waInput) waInput.value = "";
      if (csvStatus) csvStatus.textContent = "Data tamu diperbarui";
      showToast("Tamu baru berhasil ditambahkan");
    });
  }

  renderTable();
});