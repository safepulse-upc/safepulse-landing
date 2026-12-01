(function () {
  const root = document.getElementById("student-root");
  const esc = SafePulse.escapeHTML;
  const initialDB = SafePulse.getDB();

  const ENCOURAGEMENT_MESSAGES = [
    {
      title: "Hoy puedes ir paso a paso.",
      subtitle: "Aquí no estás solo/a. Lo que sientes importa y merece ser escuchado."
    },
    {
      title: "Pedir ayuda es un acto de valentía.",
      subtitle: "No tienes que resolver esto por tu cuenta; hay adultos preparados para apoyarte."
    },
    {
      title: "Tu bienestar está primero.",
      subtitle: "Tómate un minuto para respirar; nada de lo que ocurre en redes define tu valor."
    },
    {
      title: "Cuentas con un espacio seguro y confidencial.",
      subtitle: "Puedes guardar evidencia sin exponerte y recibir orientación anónima."
    }
  ];

  function ensureStudentSession() {
    if (!SafePulse.getSession("student")) {
      SafePulse.setSession("student", {
        alias: SafePulse.getDB().studentAlias || "Colibrí Azul"
      });
    }
  }

  function clearStudentSession() {
    if (typeof SafePulse.clearSession === "function") {
      SafePulse.clearSession("student");
    } else {
      try {
        const raw = window.localStorage.getItem("safepulse_sessions_v1");
        const sessions = raw ? JSON.parse(raw) : {};
        delete sessions.student;
        window.localStorage.setItem("safepulse_sessions_v1", JSON.stringify(sessions));
      } catch {}
    }
  }

  ensureStudentSession();

  function getStudentAlias() {
    return SafePulse.getDB().studentAlias || "Colibrí Azul";
  }

  function getPrivacyAccepted() {
    try {
      return window.localStorage.getItem("student-privacy-accepted") === "true";
    } catch {
      return false;
    }
  }

  function setPrivacyAccepted() {
    try {
      window.localStorage.setItem("student-privacy-accepted", "true");
    } catch {}
  }

  function normalizeReportCode(rawCode) {
    const cleaned = String(rawCode || "").trim().toUpperCase().replace(/^#/, "");
    if (!cleaned) return "";
    return cleaned.startsWith("SP-") ? cleaned : `SP-${cleaned}`;
  }

  const state = {
    view: "containment",
    profileOpen: false,
    privacyModal: !getPrivacyAccepted(),
    encouragementIdx: Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length),
    sosActive: Boolean(initialDB.sosActive),
    mood: "",
    lofiPlaying: false,
    contacts: Array.isArray(initialDB.studentContacts) && initialDB.studentContacts.length
      ? initialDB.studentContacts.slice(0, 3)
      : [
          { name: "Tía Rosa", phone: "+51 984 321 765" },
          { name: "Hermano mayor", phone: "+51 912 345 678" }
        ],
    addingContact: false,
    newContactName: "",
    newContactPhone: "",

    breathingTotal: 60,
    breathingRemaining: 60,
    breathingElapsed: 0,
    breathingPaused: false,
    vibration: true,
    breathingLofi: true,
    breathingTimer: null,

    anonymous: true,
    incidentType: "Ciberacoso por mensajería",
    description: "",
    fileName: "",
    evidenceUrl: "",
    lastSentReportId: "SP-2041",
    sentStatusChecked: false,
    sentLastCheckedAt: "",
    trackingCodeInput: "",
    foundReport: null,
    trackingSearched: false,
    pendingExternalSync: false,

    calcDisplay: "0"
  };

  function isUserEditingText() {
    const el = document.activeElement;
    if (!el || !SafePulse.isTextSelectableInput(el)) return false;
    return String(el.value || "").trim().length > 0;
  }

  function syncChatbotOverlay() {
    if (typeof SafePulse.setChatbotOverlayHidden === "function") {
      SafePulse.setChatbotOverlayHidden(Boolean(state.profileOpen || state.privacyModal));
    }
  }

  syncChatbotOverlay();

  function persistContacts(nextContacts) {
    state.contacts = nextContacts.slice(0, 3);
    try {
      const db = SafePulse.getDB();
      db.studentContacts = state.contacts;
      SafePulse.saveDB(db, { source: "student" });
    } catch {
      SafePulse.showToast("No se pudo guardar en el almacenamiento local");
    }
  }

  function syncFromDB(e) {
    if (e && e.detail && e.detail.source === "student") return;
    const db = SafePulse.getDB();
    state.sosActive = Boolean(db.sosActive);
    if (Array.isArray(db.studentContacts) && db.studentContacts.length) {
      state.contacts = db.studentContacts.slice(0, 3);
    }
    if (state.trackingSearched && state.trackingCodeInput) {
      const code = normalizeReportCode(state.trackingCodeInput);
      state.foundReport = (db.reports || []).find((r) => r.id.toUpperCase() === code) || null;
    }
    if (isUserEditingText()) {
      state.pendingExternalSync = true;
      return;
    }
    state.pendingExternalSync = false;
    render();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1") {
      syncFromDB();
    }
  });

  window.addEventListener("safepulse-db-updated", syncFromDB);

  function evaluateSafeMath(rawExpr) {
    const cleaned = rawExpr.replace(/÷/g, "/").replace(/×/g, "*").replace(/−/g, "-").replace(/\s+/g, "");
    if (!cleaned || /[^0-9+\-*/.]/.test(cleaned)) {
      return "Error";
    }
    const tokens = [];
    let numBuf = "";
    for (let i = 0; i < cleaned.length; i += 1) {
      const ch = cleaned[i];
      if ((ch >= "0" && ch <= "9") || ch === ".") {
        numBuf += ch;
      } else if ("+-*/".includes(ch)) {
        if (numBuf === "" && (ch === "-" || ch === "+") && (tokens.length === 0 || typeof tokens[tokens.length - 1] === "string")) {
          numBuf = ch;
        } else {
          if (numBuf === "") return "Error";
          const n = Number(numBuf);
          if (!Number.isFinite(n)) return "Error";
          tokens.push(n);
          numBuf = "";
          tokens.push(ch);
        }
      } else {
        return "Error";
      }
    }
    if (numBuf === "") return "Error";
    const lastNum = Number(numBuf);
    if (!Number.isFinite(lastNum)) return "Error";
    tokens.push(lastNum);

    const mulDivTokens = [];
    let i = 0;
    while (i < tokens.length) {
      const item = tokens[i];
      if (item === "*" || item === "/") {
        const prev = mulDivTokens.pop();
        const next = tokens[i + 1];
        if (typeof prev !== "number" || typeof next !== "number") return "Error";
        if (item === "/" && next === 0) return "Error";
        mulDivTokens.push(item === "*" ? prev * next : prev / next);
        i += 2;
      } else {
        mulDivTokens.push(item);
        i += 1;
      }
    }

    let acc = mulDivTokens[0];
    if (typeof acc !== "number") return "Error";
    for (let j = 1; j < mulDivTokens.length; j += 2) {
      const op = mulDivTokens[j];
      const val = mulDivTokens[j + 1];
      if (typeof val !== "number") return "Error";
      if (op === "+") acc += val;
      else if (op === "-") acc -= val;
      else return "Error";
    }

    if (!Number.isFinite(acc)) return "Error";
    return String(Math.round(acc * 1e9) / 1e9);
  }

  function renderDesktopHeader(activeTab) {
    const navItems = [
      { id: "containment", label: "Contención" },
      { id: "report", label: "Reportes y Guías" },
      { id: "profile", label: "Perfil anónimo" }
    ];
    return `
      <header class="hidden h-[72px] shrink-0 items-center border-b border-slate-200 bg-white px-8 lg:flex">
        <div class="flex items-center gap-3">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#0369a1] text-white">
            ${SafePulse.svg("shield", 22)}
          </span>
          <span class="text-[22px] font-extrabold text-slate-700">SafePulse</span>
        </div>
        <nav class="ml-10 flex h-full items-center gap-2" aria-label="Portal estudiantil">
          ${navItems.map((item) => {
            const isSelected = activeTab === item.id;
            return `
              <button
                type="button"
                ${isSelected ? 'aria-current="page"' : ""}
                onclick="StudentApp.navDesktop('${item.id}')"
                class="h-11 rounded-xl px-4 text-[14px] font-bold transition-colors ${isSelected ? "bg-[#e0f2fe] text-[#0369a1]" : "text-slate-500 hover:bg-slate-50"}"
              >
                ${item.label}
              </button>
            `;
          }).join("")}
        </nav>
        <div class="ml-auto flex items-center gap-2">
          ${SafePulse.renderAccessibilityControls()}
          ${SafePulse.renderRoleSwitchButton("../index.html")}
          ${SafePulse.renderResetButton()}
          ${SafePulse.renderDiscreteExitButton("StudentApp.setView('camouflage')", "sp-tip-end")}
        </div>
      </header>
    `;
  }

  function renderMobileBottomNav(activeTab) {
    const items = [
      { id: "containment", label: "Contención", icon: "spa" },
      { id: "report", label: "Reportes", icon: "flag" },
      { id: "profile", label: "Perfil anónimo", icon: "person" }
    ];
    return `
      <nav class="relative grid min-h-[78px] shrink-0 grid-cols-3 border-t border-slate-200 bg-white px-2 py-1.5 lg:hidden" aria-label="Navegación móvil estudiante">
        ${items.map((item) => {
          const selected = activeTab === item.id;
          return `
            <button
              type="button"
              ${selected ? 'aria-current="page"' : ""}
              onclick="StudentApp.navMobile('${item.id}')"
              class="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-2xl text-[12px] sm:text-[13px] ${selected ? "bg-[#d1fae5] font-bold text-[#047857]" : "text-slate-500"}"
            >
              <span class="material-symbols-rounded text-[22px] ${selected ? "text-[#0369a1]" : ""}" aria-hidden="true">${item.icon}</span>
              <span>${item.label}</span>
            </button>
          `;
        }).join("")}
      </nav>
    `;
  }

  function renderProfileDrawer() {
    if (!state.profileOpen) return "";
    const db = SafePulse.getDB();
    const moodHistory = db.moodHistory || [];
    const currentCode = db.linkCode || "482 - 915";
    const isAccepted = Boolean(db.linkAccepted);

    return `
      <div onclick="StudentApp.toggleProfile(false)" class="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-[1px]"></div>
      <section role="dialog" aria-label="Perfil anónimo" class="fixed inset-x-4 bottom-[86px] top-[80px] z-40 overflow-y-auto rounded-2xl bg-white p-5 pb-8 shadow-2xl ring-1 ring-slate-200 sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-[616px] sm:-translate-x-1/2 lg:bottom-8 lg:left-auto lg:right-8 lg:top-24 lg:w-[440px] lg:translate-x-0">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-[20px] font-bold text-slate-800">Perfil anónimo</h2>
            <p class="mt-0.5 text-[12px] text-slate-500">Alias: <strong>${esc(getStudentAlias())}</strong> · Sin nombre ni contraseña</p>
          </div>
          <button
            type="button"
            onclick="StudentApp.toggleProfile(false)"
            aria-label="Cerrar perfil anónimo"
            class="grid h-11 w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <span class="material-symbols-rounded" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3">
          <h3 class="text-[15px] font-bold">Contactos de confianza</h3>
          <div class="mt-2 space-y-2">
            ${state.contacts.map((c, index) => {
              const safePhoneHref = String(c.phone || "").replace(/[^\d+]/g, "");
              return `
                <article class="rounded-xl bg-slate-50 p-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="font-bold text-slate-800">${esc(c.name)}</p>
                      <p class="text-[12px] text-slate-500">${esc(c.phone)}</p>
                    </div>
                    ${state.contacts.length > 1 ? `
                      <button
                        type="button"
                        onclick="StudentApp.removeContact(${index})"
                        aria-label="Eliminar contacto ${esc(c.name)}"
                        class="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <span class="material-symbols-rounded text-[18px]" aria-hidden="true">delete</span>
                      </button>
                    ` : ""}
                  </div>
                  <div class="mt-2 flex gap-2">
                    <button
                      type="button"
                      onclick="StudentApp.copyContactPhone(${index})"
                      class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold"
                    >
                      Copiar teléfono
                    </button>
                    <a
                      href="tel:${safePhoneHref}"
                      class="flex h-10 items-center rounded-xl bg-[#d1fae5] px-3 text-[12px] font-bold text-[#047857]"
                    >
                      Llamar ahora
                    </a>
                  </div>
                </article>
              `;
            }).join("")}
          </div>

          ${state.addingContact ? `
            <div class="mt-2 space-y-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3">
              <input
                id="sp-contact-name"
                type="text"
                placeholder="Nombre (ej. Tía Ana)"
                value="${esc(state.newContactName)}"
                oninput="StudentApp.setNewContactField('name', this.value)"
                class="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-[#0369a1]"
              />
              <input
                id="sp-contact-phone"
                type="tel"
                inputmode="numeric"
                maxlength="15"
                placeholder="Teléfono de 9 dígitos (ej. 999888777)"
                value="${esc(state.newContactPhone)}"
                oninput="StudentApp.setNewContactField('phone', this.value)"
                class="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-[#0369a1]"
              />
              <div class="flex gap-2">
                <button type="button" onclick="StudentApp.cancelAddContact()" class="h-10 flex-1 rounded-lg border border-slate-200 bg-white text-[12px] font-bold">
                  Cancelar
                </button>
                <button type="button" onclick="StudentApp.saveNewContact()" class="h-10 flex-1 rounded-lg bg-[#0369a1] text-[12px] font-bold text-white">
                  Guardar
                </button>
              </div>
            </div>
          ` : `
            <button
              type="button"
              onclick="StudentApp.openAddContact()"
              ${state.contacts.length >= 3 ? "disabled" : ""}
              class="mt-2 h-11 w-full rounded-xl border border-dashed border-sky-300 text-[12px] font-bold text-[#0369a1] disabled:cursor-default disabled:opacity-50"
            >
              ${state.contacts.length < 3 ? `+ Agregar contacto (${state.contacts.length} de 3)` : "Máximo de 3 contactos alcanzado"}
            </button>
          `}
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3">
          <h3 class="text-[15px] font-bold">Historial semanal de emociones</h3>
          <div class="mt-3 grid grid-cols-7 gap-1 rounded-xl bg-slate-50 px-2 py-3 text-center">
            ${moodHistory.map((m) => `
              <div class="flex flex-col items-center gap-1" title="${esc(m.day)}: ${esc(m.label)}">
                <span class="text-[22px]">${esc(m.emoji)}</span>
                <span class="text-[10px] font-bold text-slate-400">${esc(m.day)}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="mt-4 rounded-xl bg-[#e0f2fe] p-3.5">
          <h3 class="text-[14px] font-bold text-[#0369a1]">Vinculación consentida con apoderado</h3>
          <p class="mt-1 text-[12px] text-slate-600">
            Código temporal activo: <strong>${esc(currentCode)}</strong> · Tú decides si aceptas el vínculo. Tus textos y diarios nunca se comparten.
          </p>
          ${isAccepted ? `
            <div class="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-[#d1fae5] px-3 py-2 text-[12px] font-bold text-[#047857]">
              <span>Vínculo activo con apoderado</span>
              <button
                type="button"
                onclick="StudentApp.toggleGuardianLink(false)"
                class="sp-compact-btn min-h-8 rounded-lg bg-white px-2.5 text-[11px] font-bold text-slate-700"
              >
                Revocar
              </button>
            </div>
          ` : `
            <button
              type="button"
              onclick="StudentApp.toggleGuardianLink(true)"
              class="mt-2.5 h-10 w-full rounded-xl bg-[#0369a1] text-[12px] font-bold text-white hover:bg-sky-900"
            >
              Aceptar vinculación (${esc(currentCode)})
            </button>
          `}
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3 lg:hidden">
          <p class="mb-2 text-[12px] font-bold text-slate-500">Accesibilidad y demo</p>
          <div class="flex flex-wrap items-center justify-between gap-2">
            ${SafePulse.renderAccessibilityControls()}
            ${SafePulse.renderResetButton()}
          </div>
        </div>

        <div class="mt-4 border-t border-slate-200 pt-3">
          <p class="mb-2 text-[12px] font-bold text-slate-500">Privacidad y dispositivo compartido</p>
          <button
            type="button"
            onclick="StudentApp.openPrivacyConditions()"
            class="mb-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 text-[12px] font-bold text-[#0369a1] hover:bg-sky-100"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">policy</span>
            Revisar condiciones de privacidad
          </button>
          <button
            type="button"
            onclick="StudentApp.clearDevice()"
            class="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 text-[12px] font-bold text-rose-700 hover:bg-rose-100"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">delete_sweep</span>
            Limpiar dispositivo
          </button>
        </div>
      </section>
    `;
  }

  function renderPrivacyModal() {
    if (!state.privacyModal) return "";
    return `
      <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-5 backdrop-blur-sm">
        <section role="dialog" aria-label="Condiciones de privacidad" class="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-xl">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
            ${SafePulse.svg("lock", 25)}
          </span>
          <h1 class="mt-4 text-[22px] font-extrabold text-slate-800">
            Condiciones de privacidad y uso seguro
          </h1>
          <p class="mt-2.5 text-[14px] leading-6 text-slate-600">
            Ingresas bajo el alias anónimo <strong>${esc(getStudentAlias())}</strong>. Tu identidad real no se solicita ni aparece en los reportes enviados a Psicología.
          </p>
          <ul class="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-[12px] leading-5 text-slate-700">
            <li>• <strong>Anonimato por PIN:</strong> Cada reporte genera un código único (<code>SP-XXXX</code>) para seguimiento sin correo ni contraseña.</li>
            <li>• <strong>Limpieza de metadatos EXIF:</strong> Las capturas adjuntas se reprocesan localmente para borrar ubicación y datos del dispositivo.</li>
            <li>• <strong>Control de vinculación:</strong> Tu apoderado solo ve tendencias por emojis si aceptas su código temporal, y nunca lee tus textos.</li>
          </ul>
          <button
            type="button"
            onclick="StudentApp.acceptPrivacy()"
            class="mt-5 h-12 w-full rounded-xl bg-[#0369a1] font-bold text-white shadow-md shadow-sky-200"
          >
            Acepto y deseo continuar
          </button>
        </section>
      </div>
    `;
  }

  function renderMobileHeader(title = "SafePulse") {
    return `
      <header class="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-2 bg-white/95 px-1 backdrop-blur sm:px-3 lg:hidden">
        <div class="flex min-w-0 items-center gap-2.5">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0369a1] text-white sm:h-11 sm:w-11">
            ${SafePulse.svg("shield", 22)}
          </span>
          <span class="truncate text-[19px] font-bold tracking-[-0.04em] text-slate-700 sm:text-[22px]">${title}</span>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          ${SafePulse.renderRoleSwitchButton("../index.html")}
          ${SafePulse.renderDiscreteExitButton("StudentApp.setView('camouflage')", "sp-tip-end")}
        </div>
      </header>
    `;
  }

  function renderContainment() {
    const primaryContact = state.contacts[0] || { name: "contacto de confianza", phone: "+51984321765" };
    const safePrimaryTel = String(primaryContact.phone || "").replace(/[^\d+]/g, "");
    const currentEncouragement = ENCOURAGEMENT_MESSAGES[state.encouragementIdx % ENCOURAGEMENT_MESSAGES.length];

    return `
      <div class="min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-100 via-white to-emerald-100 text-slate-700 sm:px-8 sm:py-6 lg:bg-[#f8fafc] lg:p-0">
        <div class="relative mx-auto flex min-h-[100svh] w-full flex-col overflow-hidden bg-white sm:max-w-[680px] lg:min-h-screen lg:max-w-none">
          ${renderPrivacyModal()}
          ${renderDesktopHeader(state.profileOpen ? "profile" : "containment")}

          <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-24 sm:px-8 sm:pb-24 lg:mx-auto lg:w-full lg:max-w-[720px] lg:pb-10 lg:pt-4">
            ${renderMobileHeader()}

            ${state.pendingExternalSync ? `
              <div class="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-[#e0f2fe] px-3.5 py-2 text-[12px] text-[#0369a1]">
                <span>Hay actualizaciones recientes guardadas.</span>
                <button
                  type="button"
                  onclick="StudentApp.applyPendingSync()"
                  class="h-8 rounded-lg bg-[#0369a1] px-3 text-[11px] font-bold text-white"
                >
                  Actualizar vista
                </button>
              </div>
            ` : ""}

            <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p class="text-[15px] font-bold text-[#0369a1]">Hola, ${esc(getStudentAlias())} · Este es tu espacio seguro</p>
              <span class="rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1]">Alias anónimo</span>
            </div>

            <section class="mt-3 flex min-h-[96px] items-center justify-between gap-3 rounded-[24px] bg-gradient-to-r from-emerald-100 to-sky-100 px-4 py-3 sm:min-h-[112px] sm:gap-5 sm:px-6">
              <div class="flex items-center gap-3 sm:gap-4">
                <span class="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-[#047857] sm:h-16 sm:w-16">
                  <span class="material-symbols-rounded text-[34px]" aria-hidden="true">spa</span>
                </span>
                <div>
                  <h1 class="text-[19px] font-bold leading-tight text-slate-700 sm:text-[23px]">
                    ${esc(currentEncouragement.title)}
                  </h1>
                  <p class="mt-1 text-[13px] leading-snug text-slate-600 sm:text-[15px]">
                    ${esc(currentEncouragement.subtitle)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onclick="StudentApp.nextEncouragement()"
                aria-label="Mostrar otro mensaje de aliento"
                title="Otro mensaje de aliento"
                class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/85 text-[#0369a1] shadow-sm hover:bg-white"
              >
                <span class="material-symbols-rounded text-[22px]" aria-hidden="true">refresh</span>
              </button>
            </section>

            <button
              type="button"
              onclick="StudentApp.startBreathing()"
              class="mt-3 flex min-h-[68px] items-center justify-center gap-3 rounded-[22px] bg-[#0369a1] text-white shadow-lg shadow-sky-200 transition-colors hover:bg-sky-900 sm:min-h-[76px]"
            >
              <span class="material-symbols-rounded text-[32px]" aria-hidden="true">self_improvement</span>
              <div class="text-left">
                <span class="block text-[20px] font-bold leading-tight sm:text-[22px]">Necesito calma</span>
                <span class="block text-[12px] font-medium text-sky-100">Respiración guiada 4-7-8 · 1 min</span>
              </div>
            </button>

            <div class="flex min-h-[210px] flex-1 items-center justify-center py-5 sm:min-h-[250px]">
              <button
                type="button"
                onclick="StudentApp.toggleSos()"
                aria-label="Iniciar ejercicio SOS inmediato"
                class="sos-pulse grid h-[164px] w-[164px] place-items-center rounded-full bg-gradient-to-br from-[#0284c7] to-[#0369a1] text-white transition-transform sm:h-[192px] sm:w-[192px] ${state.sosActive ? "scale-110 ring-4 ring-rose-400" : "hover:scale-105"}"
              >
                <span class="text-center">
                  <strong class="block text-[42px] leading-none sm:text-[48px]">SOS</strong>
                  <small class="mt-2 block text-[13px] font-medium sm:text-[15px]">
                    ${state.sosActive ? "Alerta SOS Activa · Toca para detener" : "Ejercicio inmediato"}
                  </small>
                </span>
              </button>
            </div>

            <a
              href="tel:${safePrimaryTel}"
              class="mt-2 flex min-h-[56px] items-center justify-center gap-3 rounded-[20px] border-2 border-slate-200 bg-white px-3 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 sm:text-[16px]"
            >
              <span class="material-symbols-rounded text-[22px] text-[#0369a1]" aria-hidden="true">call</span>
              Llamar a ${esc(primaryContact.name)}
            </a>

            <section class="mt-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <h3 class="text-[16px] font-bold">¿Cómo te sientes hoy?</h3>
                  <p class="mt-0.5 text-[12px] text-slate-500">Tu registro es privado y usa tu alias.</p>
                </div>
                <span class="material-symbols-rounded text-[#0369a1]" aria-hidden="true">mood</span>
              </div>
              <div class="mt-3 grid grid-cols-5 gap-2">
                ${["😢", "😔", "😐", "🙂", "😄"].map((emoji) => `
                  <button
                    type="button"
                    onclick="StudentApp.setMood('${emoji}')"
                    aria-label="Registrar ánimo ${emoji}"
                    class="grid h-12 place-items-center rounded-xl text-[24px] transition-all ${state.mood === emoji ? "bg-[#e0f2fe] ring-2 ring-[#0369a1] scale-105" : "bg-slate-50 hover:bg-slate-100"}"
                  >
                    ${emoji}
                  </button>
                `).join("")}
              </div>
            </section>

            <section class="mt-3 flex items-center gap-3 rounded-2xl bg-[#334155] p-4 text-white">
              <span class="grid h-11 w-11 place-items-center rounded-full bg-white/10">
                <span class="material-symbols-rounded" aria-hidden="true">${state.lofiPlaying ? "equalizer" : "music_note"}</span>
              </span>
              <div class="min-w-0 flex-1">
                <h3 class="text-[15px] font-bold text-white">Lo-fi para acompañarte</h3>
                <p class="mt-0.5 text-[12px] text-slate-300">
                  ${state.lofiPlaying ? "Reproduciendo acorde relajante..." : "Sonidos suaves · volumen bajo"}
                </p>
              </div>
              <button
                type="button"
                onclick="StudentApp.toggleLofi()"
                class="grid h-11 w-11 place-items-center rounded-full bg-white text-[#334155]"
                aria-label="${state.lofiPlaying ? "Pausar Lo-fi" : "Reproducir Lo-fi"}"
              >
                <span class="material-symbols-rounded" aria-hidden="true">${state.lofiPlaying ? "pause" : "play_arrow"}</span>
              </button>
            </section>

            ${renderProfileDrawer()}
          </main>

          ${renderMobileBottomNav(state.profileOpen ? "profile" : "containment")}
        </div>
      </div>
    `;
  }

  function renderBreathing() {
    const cycle = state.breathingElapsed % 19;
    const phase = cycle < 4 ? "Inhala" : cycle < 11 ? "Sostén" : "Exhala";
    const phaseSeconds = cycle < 4 ? 4 - cycle : cycle < 11 ? 11 - cycle : 19 - cycle;
    const minutes = Math.floor(state.breathingRemaining / 60);
    const seconds = state.breathingRemaining % 60;
    const total = Math.max(60, state.breathingTotal || 60);
    const progress = state.breathingRemaining === 0
      ? 0
      : Math.max(3, Math.min(100, (state.breathingRemaining / total) * 100));
    const scaleClass = state.breathingPaused || state.breathingRemaining === 0
      ? ""
      : phase === "Inhala"
        ? "scale-105"
        : phase === "Exhala"
          ? "scale-90"
          : "scale-100";

    return `
      <div class="min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-100 via-white to-emerald-100 text-slate-700 sm:px-8 sm:py-6 lg:bg-[#f8fafc] lg:p-0">
        <div class="relative mx-auto flex min-h-[100svh] w-full flex-col overflow-hidden bg-white sm:max-w-[680px] lg:min-h-screen lg:max-w-none">
          ${renderDesktopHeader("containment")}

          <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-24 sm:px-8 sm:pb-24 lg:mx-auto lg:w-full lg:max-w-[720px] lg:pb-10 lg:pt-4">
            <header class="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-2 bg-white/95 px-1 backdrop-blur sm:px-3 lg:hidden">
              <div class="flex min-w-0 items-center gap-1.5">
                <button
                  type="button"
                  onclick="StudentApp.stopBreathingAndBack()"
                  aria-label="Volver a Contención"
                  class="grid h-10 w-10 shrink-0 place-items-center text-slate-700"
                >
                  <span class="block text-[28px] font-light leading-none">←</span>
                </button>
                <h1 class="truncate text-[17px] font-bold tracking-[-0.03em] text-slate-700 sm:text-[18px]">Respiración 4-7-8</h1>
              </div>
              <div class="flex shrink-0 items-center gap-1.5">
                ${SafePulse.renderRoleSwitchButton("../index.html")}
                ${SafePulse.renderDiscreteExitButton("StudentApp.setView('camouflage')", "sp-tip-end")}
              </div>
            </header>

            <div class="hidden items-center justify-between lg:flex">
              <button
                type="button"
                onclick="StudentApp.stopBreathingAndBack()"
                class="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-700 hover:bg-slate-50"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">arrow_back</span>
                Volver a Contención
              </button>
              <span class="text-[13px] font-semibold text-slate-500">Ejercicio guiado 4-7-8</span>
            </div>

            <p class="mt-2 text-center text-[15px] text-slate-500 sm:text-[18px]">
              ${Math.round(total / 60)} min · Sigue el ritmo del círculo
            </p>

            <div class="flex min-h-[292px] items-center justify-center sm:min-h-[360px]">
              <div class="grid h-[250px] w-[250px] place-items-center rounded-full bg-sky-50 transition-transform duration-1000 sm:h-[310px] sm:w-[310px] ${scaleClass}">
                <div class="grid h-[200px] w-[200px] place-items-center rounded-full border border-emerald-300 bg-emerald-100/80 sm:h-[250px] sm:w-[250px]">
                  <div class="grid h-[160px] w-[160px] place-items-center rounded-full border-4 border-[#0369a1] bg-sky-100/80 text-center sm:h-[200px] sm:w-[200px]">
                    <span>
                      <strong class="block text-[32px] leading-none text-sky-700 sm:text-[40px]">
                        ${state.breathingRemaining === 0 ? "Listo" : phase}
                      </strong>
                      <small class="mt-2 block text-[19px] text-slate-600 sm:text-[23px]">
                        ${state.breathingRemaining === 0 ? "Muy bien" : `${phaseSeconds} s`}
                      </small>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <strong class="text-center text-[42px] leading-none tracking-[0.01em] text-slate-700 sm:text-[50px]">
              ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}
            </strong>
            <div class="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
              <div class="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#0369a1] transition-[width] duration-1000" style="width: ${progress}%"></div>
            </div>

            <div class="mt-6 grid grid-cols-3 gap-2 sm:gap-5">
              <button
                type="button"
                onclick="StudentApp.toggleVibration()"
                class="flex min-h-11 flex-col items-center gap-2 text-[12px] font-semibold sm:text-[15px] ${state.vibration ? "text-sky-700" : "text-slate-500"}"
              >
                <span class="grid h-16 w-16 place-items-center rounded-full text-[28px] sm:h-[76px] sm:w-[76px] ${state.vibration ? "bg-sky-100 text-[#0369a1]" : "bg-slate-100"}">▮</span>
                <span>Pulso háptico</span>
              </button>
              <button
                type="button"
                onclick="StudentApp.toggleBreathingLofi()"
                class="flex min-h-11 flex-col items-center gap-2 text-[12px] font-semibold sm:text-[15px] ${state.breathingLofi ? "text-sky-700" : "text-slate-500"}"
              >
                <span class="grid h-16 w-16 place-items-center rounded-full text-[31px] sm:h-[76px] sm:w-[76px] ${state.breathingLofi ? "bg-sky-100 text-[#0369a1]" : "bg-slate-100"}">♪</span>
                Lo-fi
              </button>
              <button
                type="button"
                onclick="StudentApp.toggleBreathingPause()"
                class="flex min-h-11 flex-col items-center gap-2 text-[12px] font-semibold sm:text-[15px] ${state.breathingPaused ? "text-sky-700" : "text-slate-500"}"
              >
                <span class="grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-[27px] text-slate-500 sm:h-[76px] sm:w-[76px]">
                  ${state.breathingPaused ? "▶" : "Ⅱ"}
                </span>
                ${state.breathingPaused ? "Continuar" : "Pausa"}
              </button>
            </div>

            <button
              type="button"
              onclick="StudentApp.extendBreathing()"
              class="mx-auto mt-6 flex min-h-11 items-center gap-2 text-[15px] font-semibold text-[#0369a1] sm:text-[17px]"
            >
              <span class="grid h-7 w-7 place-items-center rounded-full border-2 border-current text-[24px] leading-none">+</span>
              Extender 1 minuto más
            </button>
          </main>

          ${renderMobileBottomNav("containment")}
        </div>
      </div>
    `;
  }

  function renderReport() {
    const lastMsg = state.foundReport && state.foundReport.messages && state.foundReport.messages.length
      ? state.foundReport.messages[state.foundReport.messages.length - 1]
      : null;

    return `
      <div class="min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-100 via-white to-emerald-100 text-slate-700 sm:px-8 sm:py-6 lg:bg-[#f8fafc] lg:p-0">
        <div class="relative mx-auto flex min-h-[100svh] w-full flex-col overflow-hidden bg-white sm:max-w-[680px] lg:min-h-screen lg:max-w-none">
          ${renderPrivacyModal()}
          ${renderDesktopHeader("report")}

          <div class="mx-auto flex w-full max-w-[1140px] flex-1 gap-8 lg:px-8 lg:py-4">
            <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-24 sm:px-8 sm:pb-24 lg:px-0 lg:pb-10">
              <header class="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-2 bg-white/95 px-1 backdrop-blur sm:px-3 lg:hidden">
                <div class="flex min-w-0 items-center gap-1.5">
                  <button
                    type="button"
                    onclick="StudentApp.setView('containment')"
                    aria-label="Volver"
                    class="grid h-10 w-10 shrink-0 place-items-center text-slate-700"
                  >
                    <span class="block text-[28px] font-light leading-none">←</span>
                  </button>
                  <h1 class="truncate text-[17px] font-bold tracking-[-0.03em] text-slate-700 sm:text-[18px]">Reporte anónimo</h1>
                </div>
                <div class="flex shrink-0 items-center gap-1.5">
                  ${SafePulse.renderRoleSwitchButton("../index.html")}
                  ${SafePulse.renderDiscreteExitButton("StudentApp.setView('camouflage')", "sp-tip-end")}
                </div>
              </header>

              <section class="mt-2 flex min-h-[88px] items-center gap-3 rounded-[22px] border-2 border-slate-200 px-4 sm:min-h-[104px] sm:gap-5 sm:px-6">
                <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#d1fae5] text-[#047857] sm:h-14 sm:w-14">
                  ${SafePulse.svg("eyeOff", 28)}
                </span>
                <div class="min-w-0 flex-1">
                  <h2 class="text-[17px] font-bold leading-tight text-slate-700 sm:text-[20px]">
                    Enviar como anónimo
                  </h2>
                  <p class="mt-1 text-[12px] leading-tight text-slate-500 sm:text-[14px]">
                    Tu nombre no se guarda en el reporte
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked="${state.anonymous}"
                  aria-label="Enviar como anónimo"
                  onclick="StudentApp.toggleAnonymous()"
                  class="relative h-11 w-[76px] shrink-0 rounded-full transition-colors ${state.anonymous ? "bg-[#047857]" : "bg-slate-300"}"
                >
                  <span class="absolute top-1 h-9 w-9 rounded-full bg-white shadow transition-all ${state.anonymous ? "left-9" : "left-1"}"></span>
                </button>
              </section>

              <label for="sp-incident-type" class="mt-5 text-[17px] font-bold text-slate-700 sm:text-[20px]">
                Tipo de incidente
                <select
                  id="sp-incident-type"
                  onchange="StudentApp.setIncidentType(this.value)"
                  class="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-[15px] font-semibold outline-none focus:border-sky-400"
                >
                  <option ${state.incidentType === "Ciberacoso por mensajería" ? "selected" : ""}>Ciberacoso por mensajería</option>
                  <option ${state.incidentType === "Difusión no consentida de imágenes" ? "selected" : ""}>Difusión no consentida de imágenes</option>
                  <option ${state.incidentType === "Exclusión en grupos digitales" ? "selected" : ""}>Exclusión en grupos digitales</option>
                  <option ${state.incidentType === "Insultos o burlas en redes" ? "selected" : ""}>Insultos o burlas en redes</option>
                </select>
              </label>

              <div class="mt-5 flex items-center justify-between">
                <label for="sp-report-desc" class="text-[17px] font-bold text-slate-700 sm:text-[20px]">
                  ¿Qué ocurrió?
                </label>
                <span class="text-[12px] font-semibold text-rose-700 sm:text-[14px]">Obligatorio</span>
              </div>
              <textarea
                id="sp-report-desc"
                oninput="StudentApp.setDescription(this.value)"
                placeholder="Cuéntanos con tus palabras lo que está pasando..."
                class="mt-2 h-[150px] resize-none rounded-[20px] border-2 border-slate-200 p-4 text-[16px] leading-6 text-slate-700 outline-none placeholder:text-slate-400 focus:border-sky-400 sm:h-[180px] sm:p-5"
              >${esc(state.description)}</textarea>

              <div class="mt-4 flex items-center justify-between">
                <span class="text-[17px] font-bold text-slate-700 sm:text-[20px]">Evidencia</span>
                <span class="text-[12px] text-slate-500 sm:text-[14px]">Opcional</span>
              </div>
              <label class="mt-2 grid min-h-[108px] cursor-pointer place-items-center rounded-[20px] border-[3px] border-dashed border-sky-200 bg-sky-50 text-center text-[#0369a1] hover:bg-sky-100 sm:min-h-[128px]">
                <input
                  type="file"
                  accept="image/*,video/*,.pdf"
                  class="sr-only"
                  onchange="StudentApp.setEvidence(this)"
                />
                <span>
                  <span class="material-symbols-rounded text-[40px]" aria-hidden="true">add_photo_alternate</span>
                  <strong class="mt-1 block text-[15px] sm:text-[17px]">
                    ${esc(state.fileName || "Captura o archivo desde dispositivo")}
                  </strong>
                  <small class="mt-1 block text-[12px] text-slate-500">Se eliminan automáticamente los metadatos EXIF</small>
                </span>
              </label>

              <button
                type="button"
                onclick="StudentApp.submitReport()"
                class="mt-5 flex min-h-[60px] items-center justify-center gap-3 rounded-[20px] border border-emerald-300 bg-[#d1fae5] text-[18px] font-bold text-[#047857] hover:bg-emerald-200 sm:min-h-[68px] sm:text-[20px]"
              >
                ${SafePulse.svg("send", 24, "", true)} Enviar reporte
              </button>

              <div class="mt-6 grid gap-3 lg:grid-cols-3">
                <section class="rounded-xl bg-white p-4 ring-1 ring-slate-200">
                  <h3 class="font-bold">Consultar estado</h3>
                  <p class="mt-1 text-[12px] text-slate-500">Ingresa tu código PIN (ej. ${esc(state.lastSentReportId)}).</p>
                  <input
                    id="sp-tracking-input"
                    value="${esc(state.trackingCodeInput)}"
                    oninput="StudentApp.setTrackingInput(this.value)"
                    placeholder="${esc(state.lastSentReportId)}"
                    class="mt-3 h-11 w-full rounded-xl border border-slate-200 px-3 font-bold uppercase"
                  />
                  <button
                    type="button"
                    onclick="StudentApp.checkTracking()"
                    class="mt-2 h-11 w-full rounded-xl bg-[#0369a1] text-[12px] font-bold text-white"
                  >
                    Consultar
                  </button>
                  ${state.trackingSearched ? (
                    state.foundReport ? `
                      <div class="mt-3 rounded-lg bg-emerald-50 p-2.5 text-[12px]">
                        <p class="font-bold text-[#047857]">Estado: ${esc(state.foundReport.status)}</p>
                        <p class="mt-1 text-slate-600">${esc(state.foundReport.type)}</p>
                        ${lastMsg ? `
                          <p class="mt-1 border-t border-emerald-200 pt-1 text-[11px] text-slate-700">
                            <strong>Último mensaje (${lastMsg.fromStaff ? "Psicología" : "Tú"}):</strong> "${esc(lastMsg.text)}"
                          </p>
                        ` : ""}
                      </div>
                    ` : `<p class="mt-2 text-[12px] font-bold text-rose-600">Código no encontrado</p>`
                  ) : ""}
                </section>
                <section class="rounded-xl bg-[#e0f2fe] p-4">
                  <h3 class="font-bold">Guía para espectadores</h3>
                  <p class="mt-1 text-[12px] leading-5 text-slate-600">
                    No compartas el contenido. Guarda evidencia y acompaña sin confrontar.
                  </p>
                </section>
                <section class="rounded-xl bg-[#d1fae5] p-4">
                  <h3 class="font-bold">Testimonios compartibles</h3>
                  <p class="mt-1 text-[12px] leading-5 text-slate-600">
                    Puedes preparar un testimonio anónimo y decidir cuándo compartirlo.
                  </p>
                  <button
                    type="button"
                    onclick="SafePulse.copyText('Vi una situación que necesita apoyo. Comparto este testimonio de forma anónima.', 'Testimonio copiado')"
                    class="mt-3 h-11 w-full rounded-xl bg-white text-[12px] font-bold text-[#047857]"
                  >
                    Copiar testimonio
                  </button>
                </section>
              </div>

              <section class="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4" aria-label="Directorio de apoyo externo">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <h3 class="text-[15px] font-bold text-slate-800">Directorio de apoyo externo (24/7 gratuito)</h3>
                    <p class="text-[12px] text-slate-500">Canales confidenciales fuera de la escuela si necesitas orientación inmediata.</p>
                  </div>
                  <span class="material-symbols-rounded text-[#0369a1]" aria-hidden="true">support_agent</span>
                </div>
                <div class="mt-3 grid gap-2 sm:grid-cols-3">
                  <a href="tel:100" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-white p-3 hover:border-sky-300">
                    <span class="text-[12px] font-extrabold text-[#0369a1]">Línea 100 · MIMP</span>
                    <span class="text-[11px] text-slate-500">Orientación gratuita 24/7</span>
                  </a>
                  <a href="tel:080076888" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-white p-3 hover:border-sky-300">
                    <span class="text-[12px] font-extrabold text-[#047857]">SíseVe · 0800-76888</span>
                    <span class="text-[11px] text-slate-500">Convivencia escolar MINEDU</span>
                  </a>
                  <a href="tel:113" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-white p-3 hover:border-sky-300">
                    <span class="text-[12px] font-extrabold text-slate-800">Línea 113 · Opción 5</span>
                    <span class="text-[11px] text-slate-500">Salud mental MINSA</span>
                  </a>
                </div>
              </section>
            </main>

            <aside class="hidden w-[300px] shrink-0 space-y-3 pt-6 lg:block">
              <section class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                ${SafePulse.svg("lock", 24, "text-[#047857]")}
                <h3 class="mt-3 font-bold">Tu privacidad primero</h3>
                <p class="mt-2 text-[13px] leading-5 text-slate-500">
                  El reporte se envía directo al equipo de Psicología de tu institución educativa con código PIN anónimo.
                </p>
                <button
                  type="button"
                  onclick="StudentApp.openPrivacyConditions()"
                  class="mt-3 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 text-[12px] font-bold text-[#0369a1] hover:bg-slate-100"
                >
                  Ver condiciones de privacidad
                </button>
              </section>
            </aside>
          </div>

          ${renderMobileBottomNav("report")}
        </div>
      </div>
    `;
  }

  function renderSent() {
    const reports = SafePulse.getDB().reports || [];
    const currentRep = reports.find((r) => r.id === state.lastSentReportId) || reports[0];
    const currentStatus = currentRep?.status || "Pendiente";
    const stageIdx = currentStatus === "Atendido" ? 2 : currentStatus === "En revisión" ? 1 : 0;
    const steps = ["Pendiente", "En revisión", "Atendido"];
    const latestMessage = currentRep && Array.isArray(currentRep.messages) && currentRep.messages.length
      ? currentRep.messages[currentRep.messages.length - 1]
      : null;

    return `
      <div class="min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-100 via-white to-emerald-100 text-slate-700 sm:px-8 sm:py-6 lg:bg-[#f8fafc] lg:p-0">
        <div class="relative mx-auto flex min-h-[100svh] w-full flex-col overflow-hidden bg-white sm:max-w-[680px] lg:min-h-screen lg:max-w-none">
          ${renderDesktopHeader("report")}

          <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-24 sm:px-8 sm:pb-24 lg:mx-auto lg:w-full lg:max-w-[720px] lg:pb-10 lg:pt-4">
            <header class="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-2 bg-white/95 backdrop-blur">
              <h1 class="truncate text-[20px] font-bold tracking-[-0.03em] text-slate-700 sm:text-[26px]">
                Reporte enviado
              </h1>
              <div class="flex shrink-0 items-center gap-1.5 lg:hidden">
                ${SafePulse.renderDiscreteExitButton("StudentApp.setView('camouflage')", "sp-tip-end")}
              </div>
            </header>

            <div class="mt-3 flex justify-center sm:mt-5">
              <span class="grid h-[112px] w-[112px] place-items-center rounded-full bg-emerald-50 shadow-[inset_0_0_0_14px_rgba(209,250,229,0.75)] sm:h-[140px] sm:w-[140px]">
                <span class="grid h-14 w-14 place-items-center rounded-full bg-[#047857] text-white sm:h-16 sm:w-16">
                  ${SafePulse.svg("check", 38)}
                </span>
              </span>
            </div>

            <h2 class="mx-auto mt-4 max-w-[520px] text-center text-[25px] font-bold leading-[1.15] tracking-[-0.02em] text-slate-700 sm:text-[31px]">
              Tu reporte ya está en el panel del psicólogo
            </h2>

            <section class="mt-6 rounded-[24px] border-[3px] border-emerald-300 bg-[#d1fae5] p-4 text-center sm:p-6">
              <p class="text-[15px] text-slate-500 sm:text-[17px]">Tu código de seguimiento</p>
              <strong class="mt-2 block text-[31px] tracking-[0.06em] text-slate-700 sm:text-[40px] sm:tracking-[0.09em]">
                ${esc(state.lastSentReportId)}
              </strong>
              <button
                type="button"
                onclick="StudentApp.copyLastReportId()"
                class="mx-auto mt-4 flex min-h-11 items-center gap-3 rounded-[16px] border-2 border-[#0369a1] bg-white px-5 text-[14px] font-semibold text-[#0369a1] sm:min-h-[52px] sm:text-[16px]"
              >
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">content_copy</span>
                Copiar código
              </button>
            </section>

            <p class="mx-auto mt-4 max-w-[570px] text-center text-[13px] leading-5 text-slate-500 sm:text-[15px]">
              Guárdalo: podrás consultar el avance o leer respuestas de psicología usando este PIN.
            </p>

            <div class="mx-auto mt-6 grid w-[470px] max-w-full grid-cols-3">
              ${steps.map((label, idx) => `
                <div class="relative text-center">
                  ${idx < 2 ? `<span class="absolute left-1/2 top-[18px] h-[3px] w-full bg-slate-200"></span>` : ""}
                  <span class="relative z-10 mx-auto grid h-[38px] w-[38px] place-items-center rounded-full border-[3px] ${idx <= stageIdx ? "border-[#047857] bg-[#047857] text-white" : "border-slate-300 bg-white text-transparent"}">
                    ${SafePulse.svg("check", 22)}
                  </span>
                  <strong class="mt-3 block text-[12px] sm:text-[15px] ${idx <= stageIdx ? "text-slate-700" : "font-medium text-slate-500"}">
                    ${label}
                  </strong>
                </div>
              `).join("")}
            </div>

            ${state.sentStatusChecked ? `
              <section class="mt-5 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-left text-[13px]">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="font-extrabold text-[#0369a1]">Estado actual: ${esc(currentStatus)}</span>
                  ${state.sentLastCheckedAt ? `<span class="text-[11px] text-slate-500">Verificado a las ${esc(state.sentLastCheckedAt)}</span>` : ""}
                </div>
                ${latestMessage ? `
                  <div class="mt-2.5 rounded-xl bg-white p-3 ring-1 ring-sky-200">
                    <p class="text-[11px] font-bold text-[#0369a1]">
                      Último mensaje (${latestMessage.fromStaff ? "Psicología Escolar" : "Tú"} · ${esc(latestMessage.time || "")})
                    </p>
                    <p class="mt-1 text-[13px] text-slate-700">"${esc(latestMessage.text)}"</p>
                  </div>
                ` : `
                  <p class="mt-2 text-[12px] text-slate-600">Aún no se han registrado respuestas en este hilo por PIN.</p>
                `}
              </section>
            ` : ""}

            <div class="mb-2 mt-6 sm:mt-auto">
              <button
                type="button"
                onclick="StudentApp.refreshSentStatus()"
                class="min-h-[56px] w-full rounded-[20px] bg-[#0369a1] text-[18px] font-bold text-white shadow-xl shadow-sky-200 sm:min-h-[64px] sm:text-[20px]"
              >
                Comprobar estado actual
              </button>
              <button
                type="button"
                onclick="StudentApp.setView('containment')"
                class="mt-2 min-h-11 w-full text-[15px] font-semibold text-[#0369a1] sm:text-[17px]"
              >
                Volver al inicio
              </button>
            </div>
          </main>

          ${renderMobileBottomNav("report")}
        </div>
      </div>
    `;
  }

  function renderCamouflage() {
    const keys = ["C", "÷", "×", "−", "7", "8", "9", "+", "4", "5", "6", ".", "1", "2", "3", "0", "="];
    return `
      <main class="min-h-screen bg-[#f8fafc] text-slate-700">
        <section class="mx-auto flex min-h-screen max-w-[390px] flex-col bg-white p-5 lg:hidden">
          <div class="flex items-center justify-between">
            <p class="text-[12px] font-bold text-slate-400">Calculadora</p>
            <button type="button" onclick="StudentApp.setView('containment')" class="text-[11px] text-slate-400">Volver</button>
          </div>
          <div class="mt-6 flex min-h-[120px] items-end justify-end overflow-hidden rounded-xl bg-slate-100 p-5 text-right text-[42px] font-semibold">
            ${esc(state.calcDisplay)}
          </div>
          <div class="mt-5 grid grid-cols-4 gap-3">
            ${keys.map((k) => `
              <button
                type="button"
                onclick="StudentApp.calcInput('${k}')"
                class="h-14 rounded-xl text-[18px] font-bold ${k === "=" ? "col-span-4 bg-[#0369a1] text-white" : "bg-slate-100"}"
              >
                ${k}
              </button>
            `).join("")}
          </div>
        </section>

        <article class="hidden min-h-screen bg-[#f8fafc] px-10 py-8 lg:block">
          <div class="mx-auto max-w-[960px] rounded-xl border border-slate-200 bg-white p-10 shadow-sm">
            <div class="flex items-center justify-between">
              <p class="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-400">Comunicación · 3.º de secundaria</p>
              <button type="button" onclick="StudentApp.setView('containment')" class="text-[12px] font-semibold text-slate-400 hover:text-slate-600">Regresar</button>
            </div>
            <h1 class="mt-3 text-[28px] font-extrabold">Apuntes de Comunicación - Unidad 4</h1>
            <div class="mt-8 space-y-6 text-[16px] leading-8 text-slate-600">
              <p>Tema: recursos argumentativos, idea principal y organización de un texto expositivo.</p>
              <p>1. Identificar la tesis. 2. Reconocer evidencias. 3. Distinguir hechos de opiniones. 4. Redactar una conclusión clara.</p>
              <div class="h-[360px] rounded-xl bg-[linear-gradient(#e2e8f0_1px,transparent_1px)] bg-[length:100%_32px]"></div>
            </div>
          </div>
        </article>
      </main>
    `;
  }

  function render() {
    syncChatbotOverlay();
    const activeEl = document.activeElement;
    const activeId = activeEl && activeEl.id ? activeEl.id : null;
    const canSelect = SafePulse.isTextSelectableInput(activeEl);
    const selStart = canSelect && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;
    const selEnd = canSelect && typeof activeEl.selectionEnd === "number" ? activeEl.selectionEnd : null;

    if (state.view === "breathing") root.innerHTML = renderBreathing();
    else if (state.view === "report") root.innerHTML = renderReport();
    else if (state.view === "sent") root.innerHTML = renderSent();
    else if (state.view === "camouflage") root.innerHTML = renderCamouflage();
    else root.innerHTML = renderContainment();

    if (activeId) {
      const nextEl = document.getElementById(activeId);
      if (nextEl && typeof nextEl.focus === "function") {
        nextEl.focus({ preventScroll: true });
        if (selStart !== null && selEnd !== null && SafePulse.isTextSelectableInput(nextEl) && typeof nextEl.setSelectionRange === "function") {
          try {
            nextEl.setSelectionRange(selStart, selEnd);
          } catch {}
        }
      }
    }
  }

  function enterCamouflage() {
    clearInterval(state.breathingTimer);
    state.profileOpen = false;
    state.privacyModal = false;
    state.view = "camouflage";
    state.lofiPlaying = false;
    SafePulse.setCamouflageVisibility(true);
    SafePulse.setLofiAudio(false);
    render();
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.view !== "camouflage") {
      enterCamouflage();
    }
  });

  window.StudentApp = {
    applyPendingSync() {
      state.pendingExternalSync = false;
      render();
    },
    clearDevice() {
      clearInterval(state.breathingTimer);
      state.mood = "";
      state.lofiPlaying = false;
      state.profileOpen = false;
      state.addingContact = false;
      state.trackingSearched = false;
      state.trackingCodeInput = "";
      state.foundReport = null;
      state.fileName = "";
      state.evidenceUrl = "";
      state.sentStatusChecked = false;
      state.sentLastCheckedAt = "";
      state.pendingExternalSync = false;
      state.view = "containment";
      SafePulse.setLofiAudio(false);
      SafePulse.setCamouflageVisibility(false);
      clearStudentSession();
      try {
        window.localStorage.removeItem("student-privacy-accepted");
      } catch {}
      state.privacyModal = true;
      SafePulse.showToast("Espacio temporal limpiado en este dispositivo");
      render();
    },
    setView(v) {
      ensureStudentSession();
      if (v === "camouflage") {
        enterCamouflage();
        return;
      }
      clearInterval(state.breathingTimer);
      state.profileOpen = false;
      state.view = v;
      SafePulse.setCamouflageVisibility(false);
      render();
    },
    navDesktop(id) {
      ensureStudentSession();
      clearInterval(state.breathingTimer);
      SafePulse.setCamouflageVisibility(false);
      if (id === "profile") {
        state.view = "containment";
        state.profileOpen = true;
      } else {
        state.profileOpen = false;
        state.view = id;
      }
      render();
    },
    navMobile(id) {
      ensureStudentSession();
      clearInterval(state.breathingTimer);
      SafePulse.setCamouflageVisibility(false);
      if (id === "profile") {
        state.view = "containment";
        state.profileOpen = true;
      } else {
        state.profileOpen = false;
        state.view = id;
      }
      render();
    },
    toggleProfile(open) {
      state.profileOpen = open;
      state.addingContact = false;
      render();
    },
    toggleGuardianLink(accepted) {
      SafePulse.setLinkAccepted(accepted, { source: "student" });
      SafePulse.showToast(accepted ? "Vinculación familiar aceptada con éxito" : "Vinculación familiar revocada");
      render();
    },
    openPrivacyConditions() {
      state.profileOpen = false;
      state.privacyModal = true;
      render();
    },
    acceptPrivacy() {
      ensureStudentSession();
      setPrivacyAccepted();
      state.privacyModal = false;
      render();
    },
    nextEncouragement() {
      state.encouragementIdx = (state.encouragementIdx + 1) % ENCOURAGEMENT_MESSAGES.length;
      render();
    },
    toggleSos() {
      const nextSos = !state.sosActive;
      state.sosActive = nextSos;
      SafePulse.setSosState(nextSos, { source: "student" });
      SafePulse.showToast(nextSos ? "Alerta SOS activada · Ubicación compartida con apoderado" : "Alerta SOS desactivada");
      render();
    },
    setMood(emoji) {
      state.mood = emoji;
      SafePulse.recordStudentMood(emoji, { source: "student" });
      SafePulse.showToast(`Estado de ánimo ${emoji} registrado y sincronizado`);
      render();
    },
    toggleLofi() {
      state.lofiPlaying = !state.lofiPlaying;
      SafePulse.setLofiAudio(state.lofiPlaying);
      render();
    },
    openAddContact() {
      state.addingContact = true;
      render();
    },
    cancelAddContact() {
      state.addingContact = false;
      state.newContactName = "";
      state.newContactPhone = "";
      render();
    },
    setNewContactField(field, val) {
      if (field === "name") state.newContactName = val;
      else state.newContactPhone = val;
    },
    saveNewContact() {
      const name = state.newContactName.trim();
      const phone = state.newContactPhone.trim();
      if (!name || !phone) {
        SafePulse.showToast("Completa nombre y teléfono");
        return;
      }
      if (phone.replace(/\D/g, "").length !== 9) {
        SafePulse.showToast("Ingresa un número telefónico válido de 9 dígitos");
        return;
      }
      persistContacts([...state.contacts, { name, phone }]);
      state.addingContact = false;
      state.newContactName = "";
      state.newContactPhone = "";
      SafePulse.showToast("Contacto de confianza guardado");
      render();
    },
    copyContactPhone(idx) {
      const contact = state.contacts[idx];
      if (contact) {
        SafePulse.copyText(contact.phone, "Teléfono copiado");
      }
    },
    copyLastReportId() {
      SafePulse.copyText(state.lastSentReportId, `Código ${state.lastSentReportId} copiado`);
    },
    removeContact(idx) {
      if (state.contacts.length <= 1) return;
      const next = state.contacts.filter((_, i) => i !== idx);
      persistContacts(next);
      SafePulse.showToast("Contacto eliminado");
      render();
    },
    startBreathingTimerLoop() {
      clearInterval(state.breathingTimer);
      state.breathingTimer = setInterval(() => {
        if (state.breathingPaused) return;
        if (state.breathingRemaining > 0) {
          state.breathingRemaining -= 1;
          state.breathingElapsed += 1;
          const phaseTick = state.breathingElapsed % 19;
          if (state.vibration && "vibrate" in navigator && (phaseTick === 0 || phaseTick === 4 || phaseTick === 11)) {
            navigator.vibrate(45);
          }
          if (state.breathingRemaining === 0) {
            clearInterval(state.breathingTimer);
            if (!state.lofiPlaying) SafePulse.setLofiAudio(false);
          }
          render();
        }
      }, 1000);
    },
    startBreathing() {
      state.breathingTotal = 60;
      state.breathingRemaining = 60;
      state.breathingElapsed = 0;
      state.breathingPaused = false;
      state.view = "breathing";
      SafePulse.setCamouflageVisibility(false);
      if (state.breathingLofi) SafePulse.setLofiAudio(true);
      render();
      this.startBreathingTimerLoop();
    },
    stopBreathingAndBack() {
      clearInterval(state.breathingTimer);
      if (!state.lofiPlaying) SafePulse.setLofiAudio(false);
      state.view = "containment";
      render();
    },
    toggleVibration() {
      state.vibration = !state.vibration;
      if (state.vibration && "vibrate" in navigator) navigator.vibrate(80);
      render();
    },
    toggleBreathingLofi() {
      state.breathingLofi = !state.breathingLofi;
      SafePulse.setLofiAudio((state.breathingLofi && state.breathingRemaining > 0) || state.lofiPlaying);
      render();
    },
    toggleBreathingPause() {
      state.breathingPaused = !state.breathingPaused;
      render();
    },
    extendBreathing() {
      const wasZero = state.breathingRemaining === 0;
      state.breathingTotal += 60;
      state.breathingRemaining += 60;
      if (wasZero) {
        if (state.breathingLofi) SafePulse.setLofiAudio(true);
        this.startBreathingTimerLoop();
      }
      render();
    },
    toggleAnonymous() {
      state.anonymous = !state.anonymous;
      render();
    },
    setIncidentType(val) {
      state.incidentType = val;
    },
    setDescription(val) {
      state.description = val;
    },
    async setEvidence(input) {
      const file = input.files && input.files[0];
      if (file) {
        try {
          const res = typeof SafePulse.stripImageExifWithPreview === "function"
            ? await SafePulse.stripImageExifWithPreview(file)
            : { file: await SafePulse.stripImageExif(file), dataUrl: "" };
          state.fileName = (res.file && res.file.name) || file.name;
          state.evidenceUrl = res.dataUrl || "";
          SafePulse.showToast("Archivo procesado · Metadatos EXIF eliminados");
        } catch {
          state.fileName = file.name;
          state.evidenceUrl = "";
          SafePulse.showToast("Adjunto registrado sin vista previa para cuidar el almacenamiento");
        }
        render();
      }
    },
    setTrackingInput(val) {
      state.trackingCodeInput = val;
    },
    checkTracking() {
      const code = normalizeReportCode(state.trackingCodeInput || state.lastSentReportId);
      const reports = SafePulse.getDB().reports || [];
      state.foundReport = reports.find((r) => r.id.toUpperCase() === code) || null;
      state.trackingSearched = true;
      render();
    },
    submitReport() {
      if (!state.description.trim()) {
        SafePulse.showToast("Cuéntanos qué ocurrió antes de enviar");
        return;
      }
      const payload = {
        type: state.incidentType,
        description: state.description.trim(),
        anonymous: state.anonymous,
        fileName: state.fileName,
        evidenceUrl: state.evidenceUrl
      };

      let created = null;
      try {
        created = SafePulse.addReport(payload, { source: "student" });
      } catch {
        if (payload.evidenceUrl) {
          try {
            created = SafePulse.addReport({ ...payload, evidenceUrl: "" }, { source: "student" });
            SafePulse.showToast("Reporte enviado sin vista previa de imagen por límite de espacio en el dispositivo");
          } catch {
            SafePulse.showToast("No se pudo guardar el reporte: el almacenamiento local está lleno");
            return;
          }
        } else {
          SafePulse.showToast("No se pudo guardar el reporte por límite de almacenamiento local");
          return;
        }
      }

      if (!created || !created.id) {
        SafePulse.showToast("No se pudo confirmar el envío del reporte");
        return;
      }

      state.lastSentReportId = created.id;
      state.trackingCodeInput = created.id;
      state.sentStatusChecked = false;
      state.sentLastCheckedAt = "";
      state.description = "";
      state.fileName = "";
      state.evidenceUrl = "";
      state.view = "sent";
      render();
    },
    refreshSentStatus() {
      const reports = SafePulse.getDB().reports || [];
      const currentRep = reports.find((r) => r.id === state.lastSentReportId) || reports[0];
      state.sentStatusChecked = true;
      state.sentLastCheckedAt = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      const statusText = currentRep ? currentRep.status : "Pendiente";
      SafePulse.showToast(`Estado actual: ${statusText}`);
      render();
    },
    calcInput(key) {
      if (key === "C") {
        state.calcDisplay = "0";
      } else if (key === "=") {
        state.calcDisplay = evaluateSafeMath(state.calcDisplay);
      } else {
        state.calcDisplay = (state.calcDisplay === "0" || state.calcDisplay === "Error") ? key : state.calcDisplay + key;
      }
      render();
    }
  };

  render();
})();