window.SafePulse = (function () {
  const ICON_PATHS = {
    alert: '<path d="M8 2v3M4.5 3.5 6.6 5.6M2.8 7H6" /><path d="M8 7a4.8 4.8 0 1 0 4.8 4.8A4.8 4.8 0 0 0 8 7Zm0 2.2v3l2 1.2" />',
    arrow: '<path d="M4 8h8m-3-3 3 3-3 3" />',
    bell: '<path d="M4.2 11h7.6l-1-1.7V6.8A2.8 2.8 0 0 0 8 4a2.8 2.8 0 0 0-2.8 2.8v2.5Z" /><path d="M6.8 13a1.3 1.3 0 0 0 2.4 0" />',
    calendar: '<rect x="2.5" y="3.5" width="11" height="10" rx="1.3" /><path d="M5 2v3m6-3v3M2.5 6.5h11M5 9h2v2H5z" />',
    chart: '<path d="M2.5 13.5h11M4 11V8.5m3 2.5V6.5m3 4.5V4m3 7V2.5" /><path d="m3 7 3-3 2 1.6L13 1" />',
    check: '<path d="m3 8 3 3 7-7" />',
    chevron: '<path d="m6 3 5 5-5 5" />',
    cloud: '<path d="M5 12h6a3 3 0 0 0 .2-6A4 4 0 0 0 3.6 7.2 2.4 2.4 0 0 0 5 12Zm1-2 1.3 1.3L10 8.5" />',
    dashboard: '<path d="M2.5 2.5h4.3v4.3H2.5zm6.7 0h4.3v6.2H9.2zM2.5 9.2h4.3v4.3H2.5zm6.7 1.9h4.3v2.4H9.2z" />',
    download: '<path d="M8 2v8m-3-3 3 3 3-3" /><path d="M3 11v2h10v-2" />',
    eyeOff: '<path d="M2 2l12 12M6.4 6.4A2.3 2.3 0 0 0 9.6 9.6M5 3.5A7.8 7.8 0 0 1 8 3c3.8 0 6 5 6 5a10.8 10.8 0 0 1-1.8 2.5M3.6 5.1A11 11 0 0 0 2 8s2.2 5 6 5a7.6 7.6 0 0 0 2.1-.3" />',
    folder: '<path d="M2 4.5h4l1.2 1.4H14l-1.4 6.6H2.8Zm0 0V3h4l1 1.2h5.5v1.7" />',
    heart: '<path d="M8 13S2.5 9.8 2.5 5.8A2.8 2.8 0 0 1 8 4.9a2.8 2.8 0 0 1 5.5.9C13.5 9.8 8 13 8 13Z" />',
    inbox: '<path d="M2.5 3h11v10h-11z" /><path d="M2.5 9h3l1 1.5h3L10.5 9h3" />',
    lock: '<rect x="3.5" y="7" width="9" height="7" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2M8 10v1.5" />',
    mail: '<rect x="2" y="3.5" width="12" height="9" rx="1" /><path d="m2.5 4.5 5.5 4 5.5-4M11 11l2-2 2 2" />',
    menu: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11" />',
    search: '<circle cx="7" cy="7" r="4" /><path d="m10 10 3.5 3.5" />',
    send: '<path d="m2 2 12 6-12 6 2-6Zm2 6h6" />',
    settings: '<circle cx="8" cy="8" r="2.2" /><path d="M6.2 2.5 6.7 1h2.6l.5 1.5 1.3.8 1.6-.3L14 5.2l-1.1 1.2v1.5l1.1 1.2-1.3 2.2-1.6-.3-1.3.8-.5 1.5H6.7l-.5-1.5-1.3-.8-1.6.3L2 9.1l1.1-1.2V6.4L2 5.2 3.3 3l1.6.3Z" />',
    shield: '<path d="M8 1.8 13 3.7v3.6c0 3-2 5.5-5 6.9-3-1.4-5-3.9-5-6.9V3.7Zm-2 5.7 1.4 1.4L10.3 6" />',
    sync: '<path d="M13 5A5.5 5.5 0 0 0 3.2 4L2 5m0 0V2m0 3h3m-2 6a5.5 5.5 0 0 0 9.8 1L14 11m0 0v3m0-3h-3" />',
    ticket: '<path d="M2.5 3h11v3a2 2 0 0 0 0 4v3h-11v-3a2 2 0 0 0 0-4Zm5.5.5v1m0 2v1m0 2v1m0 2v.5" />'
  };

  const memoryFallback = new Map();

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.has(key) ? memoryFallback.get(key) : null;
    }
  }

  function writeStorage(key, value) {
    memoryFallback.set(key, String(value));
    try {
      window.localStorage.setItem(key, String(value));
    } catch {}
  }

  function removeStorage(key) {
    memoryFallback.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {}
  }

  function escapeHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svg(name, size = 20, className = "", filled = false) {
    const path = ICON_PATHS[name] || "";
    return `<svg aria-hidden="true" class="${className}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  }

  function hydrateIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      const size = Number(el.getAttribute("data-size") || 20);
      const filled = el.getAttribute("data-filled") === "true";
      const cls = el.getAttribute("data-icon-class") || "";
      el.innerHTML = svg(name, size, cls, filled);
    });
  }

  const STORAGE_KEY = "safepulse_db_v1";
  const SESSIONS_KEY = "safepulse_sessions_v1";

  function getSessionsMap() {
    try {
      const raw = readStorage(SESSIONS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function getSession(role) {
    const map = getSessionsMap();
    return map[role] || null;
  }

  function setSession(role, data) {
    const map = getSessionsMap();
    map[role] = { ...data, loggedInAt: Date.now() };
    writeStorage(SESSIONS_KEY, JSON.stringify(map));
    if (role === "student" && data && data.alias) {
      const db = getDB();
      db.studentAlias = data.alias;
      saveDB(db, { silent: true });
    }
    return map[role];
  }

  function clearSession(role) {
    const map = getSessionsMap();
    delete map[role];
    writeStorage(SESSIONS_KEY, JSON.stringify(map));
  }

  function resetDemo() {
    stopLofiNodes();
    removeStorage(STORAGE_KEY);
    removeStorage(SESSIONS_KEY);
    removeStorage("student-privacy-accepted");
    removeStorage("safepulse-dark-mode");
    removeStorage("safepulse_dark");
    removeStorage("safepulse-large-text");
    saveDB(getDefaultData(), { silent: true });
    showToast("Demo reiniciada al estado inicial");
    setTimeout(() => {
      window.location.reload();
    }, 450);
  }

  function getDefaultData() {
    const now = Date.now();
    return {
      studentAlias: "Colibrí Azul",
      sosActive: false,
      sosTimestamp: now - 60000,
      sosLocation: "Av. La Marina 1420, San Miguel",
      linkCode: "482 - 915",
      linkAccepted: false,
      nightBlockEnabled: true,
      studentContacts: [
        { name: "Tía Rosa", phone: "+51 984 321 765" },
        { name: "Hermano mayor", phone: "+51 912 345 678" }
      ],
      signedAgreements: ["AC-018"],
      guardianMeeting: null,
      guardianCitation: null,
      teacherTasks: null,
      guardianMessages: [
        {
          id: 1,
          author: "school",
          text: "Hola, Carolina. Soy Diego Morales, docente tutor de Martina. Quedo atento a cualquier consulta.",
          date: "20 nov 2026",
          time: "10:14 a. m."
        },
        {
          id: 2,
          author: "guardian",
          text: "Gracias, profesor. ¿Cómo la vio hoy después de la tutoría grupal?",
          date: "20 nov 2026",
          time: "11:36 a. m.",
          read: true
        },
        {
          id: 3,
          author: "school",
          text: "Estuvo mucho más tranquila y participó con su equipo. Le comparto el acta de seguimiento para su revisión.",
          date: "20 nov 2026",
          time: "12:05 p. m."
        }
      ],
      moodHistory: [
        { day: "Lun", emoji: "🙂", label: "Tranquilo", height: 56 },
        { day: "Mar", emoji: "😐", label: "Neutro", height: 45 },
        { day: "Mié", emoji: "😔", label: "Triste", height: 66 },
        { day: "Jue", emoji: "😢", label: "Muy triste", height: 78 },
        { day: "Vie", emoji: "😔", label: "Triste", height: 63 },
        { day: "Sáb", emoji: "🙂", label: "Tranquilo", height: 50 },
        { day: "Dom", emoji: "😐", label: "Neutro", height: 44 }
      ],
      reports: [
        {
          id: "SP-2041",
          type: "Ciberacoso por mensajería",
          description: "Desde hace dos semanas recibo mensajes en un grupo del aula donde se burlan de mí y comparten capturas de mis chats. Ya no quiero ir a clases y me siento muy mal.",
          severity: "Alta",
          status: "En revisión",
          featured: "Atención Emocional",
          anonymous: true,
          fileName: "captura_grupo_aula.png",
          createdAt: now - 2 * 60 * 1000,
          notes: "Estudiante refiere aislamiento y malestar. Se programa entrevista individual y se coordina con el docente tutor de aula.",
          messages: [
            { text: "Hola, recibimos tu reporte de forma anónima. ¿Puedes contarnos más detalles cuando te sientas listo/a?", fromStaff: true, time: "10:15" },
            { text: "Sí, pasó ayer por la noche en el grupo del salón...", fromStaff: false, time: "10:18" }
          ],
          audit: [
            { time: "10:30", text: "Severidad confirmada: Alta" },
            { time: "10:12", text: "Reporte anónimo recibido" }
          ]
        },
        {
          id: "SP-2040",
          type: "Difusión de imágenes",
          description: "Están reenviando fotos editadas de un compañero sin su permiso por mensajería.",
          severity: "Alta",
          status: "Pendiente",
          featured: "Posible reincidente",
          anonymous: true,
          fileName: "",
          createdAt: now - 18 * 60 * 1000,
          notes: "Pendiente de evaluación inicial.",
          messages: [],
          audit: [{ time: "09:54", text: "Reporte anónimo recibido" }]
        },
        {
          id: "SP-2039",
          type: "Exclusión en grupos",
          description: "Me sacan constantemente del grupo de trabajo del curso y no me pasan las tareas.",
          severity: "Media",
          status: "Pendiente",
          featured: "",
          anonymous: true,
          fileName: "",
          createdAt: now - 65 * 60 * 1000,
          notes: "",
          messages: [],
          audit: [{ time: "09:05", text: "Reporte anónimo recibido" }]
        },
        {
          id: "SP-2038",
          type: "Insultos en redes",
          description: "Comentarios ofensivos en publicaciones sociales desde cuentas falsas.",
          severity: "Baja",
          status: "En revisión",
          featured: "",
          anonymous: true,
          fileName: "",
          createdAt: now - 3 * 3600 * 1000,
          notes: "Monitoreando situación con tutoría.",
          messages: [],
          audit: [{ time: "07:20", text: "Reporte anónimo recibido" }]
        }
      ]
    };
  }

  function getDB() {
    const def = getDefaultData();
    try {
      const raw = readStorage(STORAGE_KEY);
      if (!raw) {
        saveDB(def, { silent: true });
        return def;
      }
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        studentContacts: Array.isArray(parsed.studentContacts) ? parsed.studentContacts : def.studentContacts,
        signedAgreements: Array.isArray(parsed.signedAgreements) ? parsed.signedAgreements : def.signedAgreements,
        guardianMessages: Array.isArray(parsed.guardianMessages) ? parsed.guardianMessages : def.guardianMessages,
        moodHistory: Array.isArray(parsed.moodHistory) ? parsed.moodHistory : def.moodHistory,
        reports: Array.isArray(parsed.reports) ? parsed.reports : def.reports
      };
    } catch {
      return def;
    }
  }

  function saveDB(data, options = {}) {
    writeStorage(STORAGE_KEY, JSON.stringify(data));
    if (!options.silent) {
      window.dispatchEvent(new CustomEvent("safepulse-db-updated", { detail: { source: options.source || "app" } }));
    }
  }

  function generateLinkCode(options = {}) {
    const db = getDB();
    const n1 = Math.floor(100 + Math.random() * 900);
    const n2 = Math.floor(100 + Math.random() * 900);
    db.linkCode = `${n1} - ${n2}`;
    db.linkAccepted = false;
    saveDB(db, options);
    return db.linkCode;
  }

  function setLinkAccepted(accepted, options = {}) {
    const db = getDB();
    db.linkAccepted = Boolean(accepted);
    saveDB(db, options);
  }

  function recordStudentMood(emoji, options = {}) {
    const db = getDB();
    const map = {
      "😢": { label: "Muy triste", height: 78 },
      "😔": { label: "Triste", height: 65 },
      "😐": { label: "Neutro", height: 46 },
      "🙂": { label: "Tranquilo", height: 56 },
      "😄": { label: "Contento", height: 68 }
    };
    const info = map[emoji] || { label: "Neutro", height: 50 };
    const jsDay = new Date().getDay();
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    if (db.moodHistory[idx]) {
      db.moodHistory[idx] = {
        ...db.moodHistory[idx],
        emoji,
        label: info.label,
        height: info.height
      };
    }
    saveDB(db, options);
  }

  function addReport({ type, description, anonymous, fileName }, options = {}) {
    const db = getDB();
    const randomNum = Math.floor(2042 + Math.random() * 7900);
    const id = `SP-${randomNum}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    const isHigh = /acoso|amenaza|golpe|miedo|llorar|suicid|mal|imagen|foto/i.test(description) || type === "Ciberacoso" || type === "Difusión no consentida de imágenes";

    const newReport = {
      id,
      type,
      description,
      severity: isHigh ? "Alta" : "Media",
      status: "Pendiente",
      featured: isHigh ? "Atención Emocional" : "",
      anonymous: Boolean(anonymous),
      fileName: fileName || "",
      createdAt: Date.now(),
      notes: "",
      messages: [
        {
          text: "Hemos recibido tu reporte de forma segura. Un especialista de psicología lo revisará a la brevedad.",
          fromStaff: true,
          time: timeStr
        }
      ],
      audit: [
        { time: timeStr, text: "Reporte enviado desde portal estudiantil" }
      ]
    };

    db.reports.unshift(newReport);
    saveDB(db, options);
    return newReport;
  }

  function updateReport(id, updater, options = {}) {
    const db = getDB();
    const idx = db.reports.findIndex((r) => r.id === id);
    if (idx !== -1) {
      db.reports[idx] = { ...db.reports[idx], ...updater(db.reports[idx]) };
      saveDB(db, options);
    }
  }

  function setSosState(active, options = {}) {
    const db = getDB();
    db.sosActive = Boolean(active);
    if (active) {
      db.sosTimestamp = Date.now();
      if (!db.sosLocation) {
        db.sosLocation = "Av. La Marina 1420, San Miguel";
      }
    }
    saveDB(db, options);
  }

  async function stripImageExif(file) {
    if (!file || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type || "")) {
      return file;
    }
    if (typeof document === "undefined" || typeof createImageBitmap !== "function") {
      return file;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        bitmap.close?.();
        return file;
      }
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close?.();

      const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, outType, 0.92);
      });
      if (!blob) return file;
      return new File([blob], file.name, {
        type: outType,
        lastModified: Date.now()
      });
    } catch {
      return file;
    }
  }

  function formatRelativeTime(timestamp) {
    const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return `hace ${diffSec} s`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `hace ${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `hace ${diffHours} h`;
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? "ayer" : `hace ${diffDays} días`;
  }

  function isTextSelectableInput(el) {
    if (!el) return false;
    if (el.tagName === "TEXTAREA") return true;
    if (el.tagName === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      return ["text", "search", "url", "tel", "password"].includes(type);
    }
    return false;
  }

  let audioCtx = null;
  let lofiNodes = null;
  let lofiActive = false;

  function stopLofiNodes() {
    if (lofiNodes) {
      lofiNodes.oscs.forEach((o) => {
        try { o.stop(); } catch {}
        try { o.disconnect(); } catch {}
      });
      lofiNodes.filters.forEach((f) => {
        try { f.disconnect(); } catch {}
      });
      try { lofiNodes.masterGain.disconnect(); } catch {}
    }
    lofiNodes = null;
    lofiActive = false;
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend().catch(() => {});
    }
  }

  function setLofiAudio(play) {
    if (play) {
      if (lofiActive && lofiNodes) {
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        return true;
      }
      stopLofiNodes();
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }

        const masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        masterGain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 1.2);
        masterGain.connect(audioCtx.destination);

        const freqs = [174.61, 220.0, 261.63, 329.63];
        const filters = [];
        const oscs = freqs.map((f) => {
          const osc = audioCtx.createOscillator();
          const filter = audioCtx.createBiquadFilter();
          osc.type = "sine";
          osc.frequency.value = f;
          filter.type = "lowpass";
          filter.frequency.value = 520;
          osc.connect(filter);
          filter.connect(masterGain);
          osc.start();
          filters.push(filter);
          return osc;
        });

        lofiNodes = { masterGain, oscs, filters };
        lofiActive = true;
      } catch {
        lofiActive = true;
      }
    } else {
      stopLofiNodes();
    }
    return lofiActive;
  }

  function isDarkMode() {
    const primary = readStorage("safepulse-dark-mode");
    if (primary !== null) return primary === "true";
    return readStorage("safepulse_dark") === "true";
  }

  function isLargeText() {
    return readStorage("safepulse-large-text") === "true";
  }

  function applyLargeText(enabled) {
    document.documentElement.classList.toggle("text-large", Boolean(enabled));
    writeStorage("safepulse-large-text", String(Boolean(enabled)));
    refreshA11yControls();
  }

  function toggleLargeText() {
    const next = !isLargeText();
    applyLargeText(next);
    showToast(next ? "Texto ampliado activado (A+)" : "Tamaño de texto estándar");
  }

  function applyDarkMode(enabled) {
    document.documentElement.classList.toggle("dark", Boolean(enabled));
    writeStorage("safepulse-dark-mode", String(Boolean(enabled)));
    writeStorage("safepulse_dark", String(Boolean(enabled)));
    document.querySelectorAll("[data-dark-switch]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(Boolean(enabled)));
      const track = btn.querySelector("[data-dark-track]");
      const thumb = btn.querySelector("[data-dark-thumb]");
      const icon = btn.closest("[data-dark-row]")?.querySelector("[data-dark-icon]");
      if (track) {
        track.className = `relative block h-7 w-[52px] rounded-full transition-colors duration-150 ${enabled ? "bg-[#059669]" : "bg-slate-500"}`;
      }
      if (thumb) {
        thumb.className = `absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-150 ${enabled ? "translate-x-6" : "translate-x-0"}`;
      }
      if (icon) {
        icon.textContent = enabled ? "dark_mode" : "light_mode";
      }
    });
    refreshA11yControls();
  }

  function renderDarkModeSwitch() {
    const enabled = isDarkMode();
    const large = isLargeText();
    return `
      <div class="space-y-1.5">
        <div data-dark-row class="flex min-h-11 items-center justify-between gap-4">
          <span class="flex items-center gap-2 text-[13px] font-bold">
            <span data-dark-icon class="material-symbols-rounded text-[20px]" aria-hidden="true">${enabled ? "dark_mode" : "light_mode"}</span>
            Modo oscuro
          </span>
          <button
            type="button"
            role="switch"
            data-dark-switch
            aria-checked="${enabled}"
            aria-label="Activar modo oscuro"
            onclick="SafePulse.toggleDarkMode()"
            class="flex h-11 w-[52px] shrink-0 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] focus-visible:ring-offset-2"
          >
            <span data-dark-track class="relative block h-7 w-[52px] rounded-full transition-colors duration-150 ${enabled ? "bg-[#059669]" : "bg-slate-500"}">
              <span data-dark-thumb class="absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-150 ${enabled ? "translate-x-6" : "translate-x-0"}"></span>
            </span>
          </button>
        </div>
        <div class="flex min-h-11 items-center justify-between gap-4">
          <span class="flex items-center gap-2 text-[13px] font-bold">
            <span class="material-symbols-rounded text-[20px]" aria-hidden="true">format_size</span>
            Texto ampliado (A+)
          </span>
          <button
            type="button"
            onclick="SafePulse.toggleLargeText()"
            class="h-9 rounded-xl border border-slate-300 px-3 text-[12px] font-extrabold text-[#0284c7]"
          >
            ${large ? "Activado" : "Activar"}
          </button>
        </div>
      </div>
    `;
  }

  function renderResetButton(extraClass = "") {
    return `<button type="button" data-tooltip="Reiniciar demo" aria-label="Reiniciar demo" onclick="SafePulse.resetDemo()" class="sp-icon-btn sp-btn-amber ${extraClass}">
      <span class="material-symbols-rounded text-[20px]" aria-hidden="true">restart_alt</span>
      <span class="sp-icon-label">Reiniciar demo</span>
    </button>`;
  }

  function renderRoleSwitchButton(href = "../index.html", extraClass = "") {
    return `<a href="${escapeHTML(href)}" data-tooltip="Cambiar de rol" aria-label="Cambiar de rol" class="sp-icon-btn ${extraClass}">
      <span class="material-symbols-rounded text-[20px]" aria-hidden="true">switch_account</span>
      <span class="sp-icon-label">Cambiar de rol</span>
    </a>`;
  }

  function renderDiscreteExitButton(onClickCode = "StudentApp.setView('camouflage')", extraClass = "sp-tip-end") {
    return `<button type="button" onclick="${onClickCode}" data-tooltip="Salida discreta [Esc]" aria-label="Salida discreta [Esc]" class="sp-icon-btn sp-btn-danger ${extraClass}">
      <span class="material-symbols-rounded text-[20px]" aria-hidden="true">close</span>
      <span class="sp-icon-label">Salida discreta</span>
    </button>`;
  }

  function renderLogoutButton(onClickCode, extraClass = "sp-tip-end") {
    return `<button type="button" onclick="${onClickCode}" data-tooltip="Cerrar sesión" aria-label="Cerrar sesión" class="sp-icon-btn sp-btn-danger ${extraClass}">
      <span class="material-symbols-rounded text-[20px]" aria-hidden="true">logout</span>
      <span class="sp-icon-label">Cerrar sesión</span>
    </button>`;
  }

  function renderAccessibilityControls() {
    const dark = isDarkMode();
    const large = isLargeText();
    return `
      <div class="flex flex-wrap items-center justify-end gap-1.5">
        <button type="button" data-a11y-dark data-tooltip="Modo oscuro" aria-label="Modo oscuro" aria-pressed="${dark}"
          onclick="SafePulse.toggleDarkMode()" class="sp-a11y-btn ${dark ? "sp-a11y-on" : ""}">
          <span class="material-symbols-rounded text-[20px]" aria-hidden="true">${dark ? "dark_mode" : "light_mode"}</span>
          <span class="sp-a11y-label">Oscuro</span>
        </button>
        <button type="button" data-a11y-large data-tooltip="Texto ampliado (A+)" aria-label="Texto ampliado (A+)" aria-pressed="${large}"
          onclick="SafePulse.toggleLargeText()" class="sp-a11y-btn ${large ? "sp-a11y-on" : ""}">
          <span class="material-symbols-rounded text-[20px]" aria-hidden="true">format_size</span>
          <span class="sp-a11y-label">A+</span>
        </button>
      </div>
    `;
  }

  function refreshA11yControls() {
    const dark = isDarkMode();
    document.querySelectorAll("[data-a11y-dark]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(dark));
      btn.classList.toggle("sp-a11y-on", dark);
      const icon = btn.querySelector(".material-symbols-rounded");
      if (icon) icon.textContent = dark ? "dark_mode" : "light_mode";
    });
    const large = isLargeText();
    document.querySelectorAll("[data-a11y-large]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(large));
      btn.classList.toggle("sp-a11y-on", large);
    });
  }

  function toggleDarkMode() {
    applyDarkMode(!isDarkMode());
  }

  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById("sp-global-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "sp-global-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.className = "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-800 px-5 py-3 text-center text-[13px] font-semibold text-white shadow-xl transition-opacity";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2600);
  }

  async function copyText(text, successMsg = "Copiado al portapapeles") {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(successMsg);
  }

  const botState = {
    open: false,
    hiddenForCamouflage: false,
    input: "",
    messages: []
  };

  function getCurrentRoleContext() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes("estudiante")) return "student";
    if (path.includes("apoderado")) return "guardian";
    if (path.includes("psicologo")) return "staff";
    return "home";
  }

  function getBotWelcome() {
    const role = getCurrentRoleContext();
    const alias = getDB().studentAlias || "Colibrí Azul";
    if (role === "student") {
      return {
        greeting: `Hola, ${alias}. Soy tu guía de acompañamiento en SafePulse. Aquí estás seguro/a y todo es confidencial. ¿Cómo puedo ayudarte hoy?`,
        chips: ["Necesito calmarme", "Hacer un reporte anónimo", "Consultar mi código PIN", "Reiniciar datos demo"]
      };
    }
    if (role === "guardian") {
      return {
        greeting: "Hola. Soy el asistente de orientación familiar de SafePulse. Puedo ayudarte con la vinculación consentida, el acceso al expediente o el descanso nocturno.",
        chips: ["¿Cómo funciona la vinculación?", "Acceso al expediente", "Señales de ciberacoso", "Reiniciar datos demo"]
      };
    }
    if (role === "staff") {
      return {
        greeting: "Bienvenido/a al asistente institucional de triaje. Puedo orientarte sobre priorización de casos, visor sin EXIF o protocolos de derivación.",
        chips: ["Criterios de severidad", "Seguridad de evidencias", "Protocolo de derivación", "Reiniciar datos demo"]
      };
    }
    return {
      greeting: "Hola. Soy el asistente de SafePulse. Elige un rol para iniciar sesión o pregúntame cómo probar la plataforma.",
      chips: ["Soy estudiante", "Soy apoderado", "Soy psicólogo/tutor", "Reiniciar datos demo"]
    };
  }

  function generateBotReply(userText) {
    const q = userText.toLowerCase();
    const role = getCurrentRoleContext();

    if (/reiniciar|reset/.test(q)) {
      return {
        text: "Puedes restablecer todos los reportes, sesiones y alertas al estado inicial cuando quieras.",
        action: { label: "Reiniciar demo ahora", fn: "SafePulse.resetDemo()" }
      };
    }
    if (/respir|calm|ansied|nervi|panico|pánico|llor|trist|mal|solo|sola/.test(q)) {
      return {
        text: "Respira un momento. No tienes que cargar con esto solo/a. Puedes iniciar el ejercicio guiado de respiración 4-7-8 de 1 minuto o hablar con un contacto de confianza.",
        action: role === "student" && window.StudentApp ? { label: "Iniciar respiración 4-7-8", fn: "StudentApp.startBreathing(); SafePulse.toggleChatbot(false)" } : null
      };
    }
    if (/report|denunc|acoso|ciberacoso|burla|amenaz/.test(q)) {
      return {
        text: "Puedes enviar un reporte 100 % anónimo bajo tu alias sin que aparezca tu nombre. Al enviarlo recibirás un código PIN de seguimiento para revisar el estado y leer respuestas de psicología.",
        action: role === "student" && window.StudentApp ? { label: "Ir a Reporte anónimo", fn: "StudentApp.setView('report'); SafePulse.toggleChatbot(false)" } : null
      };
    }
    if (/pin|codigo|código|seguimiento|estado|expediente/.test(q)) {
      if (role === "guardian") {
        return {
          text: "El expediente de casos y actas requiere verificación en dos pasos o PIN. En la pantalla de Casos puedes ingresar tu clave o usar la verificación biométrica."
        };
      }
      return {
        text: "Con tu código PIN de seguimiento puedes revisar si tu reporte está Pendiente, En revisión o Atendido, y leer las respuestas del equipo de psicología.",
        action: role === "student" && window.StudentApp ? { label: "Consultar mi PIN", fn: "StudentApp.setView('report'); SafePulse.toggleChatbot(false)" } : null
      };
    }
    if (/linea 100|línea 100|demuna|siseve|emergencia|ayuda 24|telefono|teléfono/.test(q)) {
      return {
        text: "Canales gratuitos y confidenciales: • Línea 100 (MIMP): marca 100 (24/7) • Portal SíseVe (MINEDU): 0800-76888 • DEMUNA distrital de tu municipalidad."
      };
    }
    if (/vincul|apoderad|diario|privac|anonim/.test(q)) {
      return {
        text: "La vinculación familiar usa un código temporal de 6 dígitos que el estudiante debe aceptar explícitamente. Por privacidad, los apoderados solo ven tendencias por emojis y alertas SOS, nunca textos ni diarios privados."
      };
    }
    if (/exif|evidencia|visor|severidad|triaje|deriv/.test(q)) {
      return {
        text: "Las imágenes adjuntas pasan por saneamiento automático para eliminar metadatos EXIF. El visor clínico bloquea descargas y registra cada visualización en la bitácora de auditoría."
      };
    }
    if (/estudiante/.test(q) && role === "home") {
      return {
        text: "Como estudiante ingresas con un alias anónimo, sin nombre real ni contraseña, con botón SOS, respiración 4-7-8 y salida discreta con la tecla Esc.",
        action: { label: "Ir a Login Estudiante", fn: "window.location.href='./pages/estudiante.html'" }
      };
    }
    if (/apoderado/.test(q) && role === "home") {
      return {
        text: "En el portal de Apoderado inicias sesión con credenciales familiares, vinculas tu cuenta con consentimiento y accedes al expediente protegido por PIN.",
        action: { label: "Ir a Login Apoderado", fn: "window.location.href='./pages/apoderado.html'" }
      };
    }
    if (/psicologo|psicólogo|tutor/.test(q) && role === "home") {
      return {
        text: "El panel institucional permite gestionar el buzón de alertas anonimizadas, revisar evidencias sin EXIF y consultar métricas preventivas.",
        action: { label: "Ir a Login Psicólogo/Tutor", fn: "window.location.href='./pages/psicologo.html'" }
      };
    }
    return {
      text: "Estoy aquí para orientarte sobre SafePulse: inicio de sesión por rol, contención emocional, reportes anónimos, vinculación familiar o gestión de casos. ¿Qué deseas probar?"
    };
  }

  function renderChatbot() {
    let container = document.getElementById("sp-chatbot-root");
    if (!container) {
      container = document.createElement("div");
      container.id = "sp-chatbot-root";
      document.body.appendChild(container);
    }

    if (botState.hiddenForCamouflage) {
      container.innerHTML = "";
      return;
    }

    const welcome = getBotWelcome();
    if (botState.messages.length === 0) {
      botState.messages.push({ from: "bot", text: welcome.greeting });
    }

    const isHome = getCurrentRoleContext() === "home";
    const zClass = botState.open ? "z-50" : "z-30";
    const posClass = isHome
      ? `fixed bottom-5 right-5 ${botState.open ? "z-50" : "z-40"}`
      : `no-print fixed bottom-24 right-4 ${zClass} lg:bottom-6 lg:right-6`;

    container.innerHTML = `
      <div class="${posClass}">
        ${botState.open ? `
          <section
            role="dialog"
            aria-label="Asistente virtual SafePulse"
            class="mb-3 flex h-[440px] max-h-[70vh] w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            <header class="flex items-center justify-between bg-[#0284c7] px-4 py-3 text-white">
              <div class="flex items-center gap-2.5">
                <span class="grid h-9 w-9 place-items-center rounded-xl bg-white/20">
                  <span class="material-symbols-rounded text-[21px]" aria-hidden="true">support_agent</span>
                </span>
                <div>
                  <h2 class="text-[14px] font-extrabold leading-tight">Asistente SafePulse</h2>
                  <p class="text-[11px] text-sky-100">Acompañamiento y guía 24/7</p>
                </div>
              </div>
              <button
                type="button"
                onclick="SafePulse.toggleChatbot(false)"
                aria-label="Cerrar asistente"
                class="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/15"
              >
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">close</span>
              </button>
            </header>

            <div id="sp-bot-log" aria-live="polite" class="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5 text-[13px]">
              ${botState.messages.map((m) => `
                <div class="flex flex-col ${m.from === "user" ? "items-end" : "items-start"}">
                  <div class="max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${m.from === "user" ? "rounded-br-sm bg-[#0284c7] text-white" : "rounded-bl-sm bg-slate-100 text-slate-700"}">
                    ${escapeHTML(m.text)}
                  </div>
                  ${m.action ? `
                    <button
                      type="button"
                      onclick="${m.action.fn}"
                      class="mt-1.5 rounded-xl bg-[#d1fae5] px-3 py-1.5 text-[12px] font-bold text-[#047857] hover:bg-emerald-200"
                    >
                      ${escapeHTML(m.action.label)} →
                    </button>
                  ` : ""}
                </div>
              `).join("")}
            </div>

            <div class="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2">
              ${welcome.chips.map((chip) => `
                <button
                  type="button"
                  data-chip="${escapeHTML(chip)}"
                  onclick="SafePulse.sendChatBotMessage(this.dataset.chip)"
                  class="shrink-0 rounded-full border border-sky-200 bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1] hover:bg-sky-200"
                >
                  ${escapeHTML(chip)}
                </button>
              `).join("")}
            </div>

            <form
              onsubmit="event.preventDefault(); SafePulse.sendChatBotMessage()"
              class="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
            >
              <input
                id="sp-bot-input"
                type="text"
                value="${escapeHTML(botState.input)}"
                oninput="SafePulse.setChatBotInput(this.value)"
                placeholder="Escribe tu consulta..."
                aria-label="Escribe tu consulta al asistente"
                class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] outline-none focus:border-[#0284c7]"
              />
              <button
                type="submit"
                aria-label="Enviar mensaje al asistente"
                class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0284c7] text-white hover:bg-sky-700"
              >
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">send</span>
              </button>
            </form>
          </section>
        ` : ""}

        <div class="flex justify-end">
          <button
            type="button"
            onclick="SafePulse.toggleChatbot()"
            aria-label="${botState.open ? "Cerrar asistente SafePulse" : "Abrir asistente SafePulse"}"
            class="flex h-14 items-center gap-2.5 rounded-full bg-[#0284c7] px-4 text-white shadow-xl shadow-sky-900/20 transition-transform hover:scale-105 hover:bg-sky-700"
          >
            <span class="material-symbols-rounded text-[26px]" aria-hidden="true">${botState.open ? "close" : "smart_toy"}</span>
            <span class="hidden text-[13px] font-extrabold sm:inline">Asistente</span>
          </button>
        </div>
      </div>
    `;

    const log = document.getElementById("sp-bot-log");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function toggleChatbot(forceState) {
    botState.open = typeof forceState === "boolean" ? forceState : !botState.open;
    renderChatbot();
    if (botState.open) {
      setTimeout(() => document.getElementById("sp-bot-input")?.focus(), 50);
    }
  }

  function setChatBotInput(val) {
    botState.input = val;
  }

  function sendChatBotMessage(preset) {
    const text = (preset !== undefined ? preset : botState.input).trim();
    if (!text) return;
    botState.messages.push({ from: "user", text });
    botState.input = "";
    const reply = generateBotReply(text);
    botState.messages.push({ from: "bot", text: reply.text, action: reply.action || null });
    renderChatbot();
  }

  function setCamouflageVisibility(isCamouflaged) {
    botState.hiddenForCamouflage = Boolean(isCamouflaged);
    if (isCamouflaged) botState.open = false;
    renderChatbot();
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyDarkMode(isDarkMode());
    applyLargeText(isLargeText());
    hydrateIcons();
    renderChatbot();
  });

  return {
    svg,
    hydrateIcons,
    escapeHTML,
    isTextSelectableInput,
    getDB,
    saveDB,
    getSession,
    setSession,
    clearSession,
    resetDemo,
    generateLinkCode,
    setLinkAccepted,
    recordStudentMood,
    addReport,
    updateReport,
    setSosState,
    stripImageExif,
    formatRelativeTime,
    setLofiAudio,
    isDarkMode,
    applyDarkMode,
    toggleLargeText,
    renderDarkModeSwitch,
    toggleDarkMode,
    showToast,
    copyText,
    toggleChatbot,
    setChatBotInput,
    sendChatBotMessage,
    setCamouflageVisibility,
    renderAccessibilityControls,
    renderResetButton,
    renderRoleSwitchButton,
    renderDiscreteExitButton,
    renderLogoutButton
  };
})();