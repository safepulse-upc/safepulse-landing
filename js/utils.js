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

  // --- SISTEMA DE DATOS EN TIEMPO REAL (LOCALSTORAGE) ---
  const STORAGE_KEY = "safepulse_db_v1";

  function getDefaultData() {
    const now = Date.now();
    return {
      sosActive: false,
      sosTimestamp: now - 60000,
      reports: [
        {
          id: "SP-2041",
          type: "Ciberacoso por mensajería",
          description: "Desde hace dos semanas recibo mensajes en un grupo del colegio donde se burlan de mí y comparten capturas de mis chats. Ya no quiero ir a clases y me siento muy mal.",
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
          description: "Están reenviando fotos editadas de un compañero sin su permiso por WhatsApp.",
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
          description: "Comentarios ofensivos en publicaciones de Instagram desde cuentas falsas.",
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
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = getDefaultData();
        saveDB(initial);
        return initial;
      }
      return JSON.parse(raw);
    } catch {
      return getDefaultData();
    }
  }

  function saveDB(data) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("safepulse-db-updated"));
  }

  function addReport({ type, description, anonymous, fileName }) {
    const db = getDB();
    const randomNum = Math.floor(2042 + Math.random() * 7900);
    const id = `SP-${randomNum}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });

    const isHigh = /acoso|amenaza|golpe|miedo|llorar|suicid|mal|imagen|foto/i.test(description) || type === "Ciberacoso";

    const newReport = {
      id,
      type,
      description,
      severity: isHigh ? "Alta" : "Media",
      status: "Pendiente",
      featured: isHigh ? "Atención Emocional" : "",
      anonymous,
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
    saveDB(db);
    return newReport;
  }

  function updateReport(id, updater) {
    const db = getDB();
    const idx = db.reports.findIndex((r) => r.id === id);
    if (idx !== -1) {
      db.reports[idx] = { ...db.reports[idx], ...updater(db.reports[idx]) };
      saveDB(db);
    }
  }

  function setSosState(active) {
    const db = getDB();
    db.sosActive = active;
    if (active) db.sosTimestamp = Date.now();
    saveDB(db);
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

  // --- MODO OSCURO Y UTILIDADES UI ---
  function isDarkMode() {
    return window.localStorage.getItem("safepulse-dark-mode") === "true";
  }

  function applyDarkMode(enabled) {
    document.documentElement.classList.toggle("dark", enabled);
    window.localStorage.setItem("safepulse-dark-mode", String(enabled));
    document.querySelectorAll("[data-dark-switch]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(enabled));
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
  }

  function renderDarkModeSwitch() {
    const enabled = isDarkMode();
    return `
      <div data-dark-row class="flex min-h-12 items-center justify-between gap-4">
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
    `;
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

  document.addEventListener("DOMContentLoaded", () => {
    applyDarkMode(isDarkMode());
    hydrateIcons();
  });

  return {
    svg,
    hydrateIcons,
    getDB,
    saveDB,
    addReport,
    updateReport,
    setSosState,
    formatRelativeTime,
    isDarkMode,
    applyDarkMode,
    renderDarkModeSwitch,
    toggleDarkMode,
    showToast,
    copyText
  };
})();