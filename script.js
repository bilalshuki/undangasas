document.addEventListener("DOMContentLoaded", () => {
  const EVENT_ISO = "2026-11-30T08:00:00+07:00";
  const STORAGE_KEY = "ucapan_floryn_robin_v1";

  // 0. Animasi Bunga & Kelopak Biru Jatuh
  const floralLayer = document.getElementById("floral-layer");
  const flowerSvgTemplates = [
    `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="24" cy="12" rx="6.5" ry="10" fill="#93c5fd"/>
      <ellipse cx="24" cy="36" rx="6.5" ry="10" fill="#93c5fd"/>
      <ellipse cx="12" cy="24" rx="10" ry="6.5" fill="#bfdbfe"/>
      <ellipse cx="36" cy="24" rx="10" ry="6.5" fill="#bfdbfe"/>
      <circle cx="24" cy="24" r="5.5" fill="#2563eb"/>
    </svg>`,
    `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 6C28.5 13 33 17 33 24C33 29.5 29 34 24 34C19 34 15 29.5 15 24C15 17 19.5 13 24 6Z" fill="#60a5fa"/>
      <path d="M24 14C26.5 18.5 29 21 29 25C29 28.2 26.8 30.8 24 30.8C21.2 30.8 19 28.2 19 25C19 21 21.5 18.5 24 14Z" fill="#dbeafe"/>
    </svg>`,
    `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="11" r="7.5" fill="#bfdbfe"/>
      <circle cx="36.3" cy="20" r="7.5" fill="#93c5fd"/>
      <circle cx="31.6" cy="34.5" r="7.5" fill="#bfdbfe"/>
      <circle cx="16.4" cy="34.5" r="7.5" fill="#93c5fd"/>
      <circle cx="11.7" cy="20" r="7.5" fill="#bfdbfe"/>
      <circle cx="24" cy="24" r="5" fill="#1d4ed8"/>
    </svg>`,
  ];

  function createFallingFlowers(count = 18) {
    if (!floralLayer) return;
    floralLayer.innerHTML = "";

    for (let i = 0; i < count; i += 1) {
      const item = document.createElement("span");
      item.className = "flower-item";

      const leftPct = ((i * 5.7) + (i % 3) * 2.1) % 96;
      const sizePx = 18 + (i % 4) * 5;
      const fallSec = 8.5 + (i % 5) * 2.1;
      const swaySec = 2.8 + (i % 4) * 0.7;
      const delaySec = -((i * 1.15) % 10);

      item.style.setProperty("--x", `${leftPct}%`);
      item.style.setProperty("--size", `${sizePx}px`);
      item.style.setProperty("--fall-duration", `${fallSec}s`);
      item.style.setProperty("--sway-duration", `${swaySec}s`);
      item.style.setProperty("--delay", `${delaySec}s`);
      item.innerHTML = flowerSvgTemplates[i % flowerSvgTemplates.length];

      floralLayer.appendChild(item);
    }
  }

  createFallingFlowers(18);

  // 1. Personalisasi Nama & Relasi Tamu dari Query Parameter (?to=Nama+Tamu&relasi=Keluarga)
  const params = new URLSearchParams(window.location.search);
  const rawTo = params.get("to");
  const rawRelasi = params.get("relasi") || params.get("kategori");

  const guestName = rawTo && rawTo.trim() !== "" ? rawTo.trim() : "Tamu Undangan";
  const guestRole = rawRelasi && rawRelasi.trim() !== "" ? rawRelasi.trim() : "Keluarga & Sahabat";

  const guestNameEl = document.getElementById("guest-name");
  const guestRoleEl = document.getElementById("guest-role");
  const guestInputEl = document.getElementById("guest-input");

  if (guestNameEl) guestNameEl.textContent = guestName;
  if (guestRoleEl) guestRoleEl.textContent = guestRole;
  if (guestInputEl && guestName !== "Tamu Undangan") {
    guestInputEl.value = guestName;
  }

  // 2. Kontrol Audio & Buka/Tutup Sampul Undangan
  const heroCover = document.getElementById("hero-cover");
  const mainInvitation = document.getElementById("main-invitation");
  const openBtn = document.getElementById("open-invitation-btn");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicText = document.getElementById("music-text");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function updateMusicUI(isPlaying) {
    if (!musicToggle || !musicText) return;
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicText.textContent = isPlaying ? "Musik: On" : "Musik: Off";
  }

  async function playMusic() {
    if (!bgMusic) return;
    try {
      await bgMusic.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  }

  function pauseMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    updateMusicUI(false);
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!bgMusic) return;
      if (bgMusic.paused) {
        playMusic();
      } else {
        pauseMusic();
      }
    });
  }

  function showInvitationView(shouldPlayMusic = true) {
    if (mainInvitation) {
      mainInvitation.classList.remove("hidden-content");
    }
    if (heroCover) {
      heroCover.classList.add("is-opening");
      heroCover.style.pointerEvents = "none";
      setTimeout(() => {
        heroCover.classList.add("is-hidden");
      }, 650);
    }
    if (shouldPlayMusic) {
      playMusic();
    }
    observeReveals();
  }

  function showCoverView() {
    if (heroCover) {
      heroCover.classList.remove("is-hidden");
      heroCover.style.pointerEvents = "";
      requestAnimationFrame(() => {
        heroCover.classList.remove("is-opening");
      });
    }
    if (mainInvitation) {
      mainInvitation.classList.add("hidden-content");
    }
  }

  try {
    const initialOpened = window.location.hash === "#undangan-terbuka";
    window.history.replaceState({ invitationOpen: initialOpened }, "", window.location.href);
    if (initialOpened) {
      showInvitationView(false);
    }
  } catch {
    // Abaikan jika history dibatasi
  }

  if (openBtn) {
    openBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showInvitationView(true);
      try {
        window.history.pushState({ invitationOpen: true }, "", "#undangan-terbuka");
      } catch {
        // Abaikan jika pushState dibatasi
      }
    });
  }

  window.addEventListener("popstate", (event) => {
    const isOpen =
      Boolean(event.state && event.state.invitationOpen) ||
      window.location.hash === "#undangan-terbuka";
    if (isOpen) {
      showInvitationView(false);
    } else {
      showCoverView();
    }
  });

  // 3. Navbar & Tombol Navigasi (Menu Mobile + Smooth Scroll + Tutup Saat Klik Luar)
  const navMenu = document.querySelector(
    ".nav-menu, .navbar-nav, .nav-links, .mobile-nav, [data-nav-menu]"
  );
  const menuToggle = document.querySelector(
    ".navbar-toggler, .nav-toggle, .menu-toggle, .hamburger, [data-nav-toggle]"
  );

  function setMenuState(isOpen) {
    if (navMenu) {
      navMenu.classList.toggle("is-open", isOpen);
      navMenu.classList.toggle("active", isOpen);
      navMenu.classList.toggle("open", isOpen);
      navMenu.classList.toggle("show", isOpen);
    }
    if (menuToggle) {
      menuToggle.classList.toggle("is-active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen =
        Boolean(
          navMenu &&
            (navMenu.classList.contains("is-open") ||
              navMenu.classList.contains("active") ||
              navMenu.classList.contains("open") ||
              navMenu.classList.contains("show"))
        ) || menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });
  }

  document.addEventListener("click", (e) => {
    if (
      navMenu &&
      menuToggle &&
      !navMenu.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      setMenuState(false);
    }

    const trigger = e.target.closest(
      "a[href^='#'], button[data-target], a[data-target], [data-scroll-to], [data-section]"
    );
    if (!trigger) return;

    const rawTarget =
      trigger.getAttribute("data-target") ||
      trigger.getAttribute("data-scroll-to") ||
      trigger.getAttribute("data-section") ||
      trigger.getAttribute("href");

    if (!rawTarget || rawTarget === "#") return;

    const cleanId = rawTarget.replace(/^#/, "");
    const targetEl = document.getElementById(cleanId) || document.querySelector(rawTarget);

    if (targetEl) {
      e.preventDefault();
      if (mainInvitation && mainInvitation.classList.contains("hidden-content")) {
        showInvitationView(false);
      }
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      setMenuState(false);
    }
  });

  // 4. Countdown Timer Real-Time
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minutesEl = document.getElementById("cd-minutes");
  const secondsEl = document.getElementById("cd-seconds");
  const targetTime = new Date(EVENT_ISO).getTime();

  function padZero(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minutesEl) minutesEl.textContent = "00";
      if (secondsEl) secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = padZero(days);
    if (hoursEl) hoursEl.textContent = padZero(hours);
    if (minutesEl) minutesEl.textContent = padZero(minutes);
    if (secondsEl) secondsEl.textContent = padZero(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 5. Simpan ke Google Kalender
  const gcalLink = document.getElementById("gcal-link");
  const eventTitle = "Pernikahan Floryn Senju & Robin Oops";
  const eventLocation = "Living World, Jl. Alam Sutera Boulevard Kav. 21, Alam Sutera, Tangsel";
  const eventDetails =
    "Pemberkatan/Akad Nikah & Resepsi Pernikahan Floryn Senju dan Robin Oops di Living World, Alam Sutera, Tangsel.";

  if (gcalLink) {
    const gcalUrl = new URL("https://calendar.google.com/calendar/render");
    gcalUrl.searchParams.set("action", "TEMPLATE");
    gcalUrl.searchParams.set("text", eventTitle);
    gcalUrl.searchParams.set("dates", "20261219T010000Z/20261219T080000Z");
    gcalUrl.searchParams.set("details", eventDetails);
    gcalUrl.searchParams.set("location", eventLocation);
    gcalLink.href = gcalUrl.toString();
  }

  // 6. Copy to Clipboard dengan Toast
  const copyButtons = document.querySelectorAll(".btn-copy, [data-copy-target]");
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute("data-copy-target");
      const label = btn.getAttribute("data-label") || "Informasi";
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;

      const textToCopy = targetEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`${label} berhasil disalin`);
      } catch {
        const tempArea = document.createElement("textarea");
        tempArea.value = textToCopy;
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand("copy");
        document.body.removeChild(tempArea);
        showToast(`${label} berhasil disalin`);
      }
    });
  });

  // 7. Scroll Animation (IntersectionObserver)
  function observeReveals() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });
  }

  observeReveals();

  // 8. Buku Tamu Lokal (Tanpa Database - Nama + Status Hadir + Ucapan)
  const rsvpForm = document.getElementById("rsvp-form");
  const guestbookList = document.getElementById("guestbook-list");
  const guestbookCount = document.getElementById("guestbook-count");

  function ambilUcapanLokal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function simpanUcapanLokal(listData) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listData));
    } catch {
      // Abaikan jika storage penuh atau dibatasi
    }
  }

  function renderDaftarLengkap(listData) {
    if (!guestbookList) return;
    guestbookList.innerHTML = "";

    if (guestbookCount) {
      guestbookCount.textContent = `${listData.length} Ucapan`;
    }

    listData.forEach((item) => {
      const data =
        typeof item === "string"
          ? { nama: guestName, status: "Hadir", ucapan: item }
          : item;

      const card = document.createElement("article");
      card.className = "guest-entry";

      const header = document.createElement("div");
      header.className = "guest-entry-header";

      const namaEl = document.createElement("strong");
      namaEl.className = "guest-entry-name";
      namaEl.textContent = data.nama || guestName;

      const badgeEl = document.createElement("span");
      badgeEl.className = "guest-entry-status";
      badgeEl.textContent = data.status || "Hadir";

      const msgEl = document.createElement("p");
      msgEl.className = "guest-entry-msg";
      msgEl.textContent = data.ucapan || "";

      header.appendChild(namaEl);
      header.appendChild(badgeEl);
      card.appendChild(header);
      card.appendChild(msgEl);
      guestbookList.appendChild(card);
    });
  }

  let daftarUcapan = ambilUcapanLokal();
  renderDaftarLengkap(daftarUcapan);

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const namaInput =
        document.getElementById("guest-input") ||
        rsvpForm.querySelector("input[type='text']");
      const statusInput =
        document.getElementById("status-input") ||
        document.getElementById("attendance-input") ||
        rsvpForm.querySelector("select");
      const messageInput =
        document.getElementById("message-input") ||
        rsvpForm.querySelector("textarea");

      const namaVal = namaInput && namaInput.value.trim() ? namaInput.value.trim() : guestName;
      const statusVal = statusInput && statusInput.value.trim() ? statusInput.value.trim() : "Hadir";
      const ucapanVal = messageInput ? messageInput.value.trim() : "";

      if (!ucapanVal) return;

      daftarUcapan = [
        { nama: namaVal, status: statusVal, ucapan: ucapanVal },
        ...daftarUcapan,
      ];

      simpanUcapanLokal(daftarUcapan);
      renderDaftarLengkap(daftarUcapan);

      if (messageInput) messageInput.value = "";
      showToast("Ucapan & konfirmasi kehadiran tersimpan");
    });
  }
});
