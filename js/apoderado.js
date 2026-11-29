(function () {
  const root = document.getElementById("guardian-root");
  const esc = SafePulse.escapeHTML;
  const initialDB = SafePulse.getDB();
  const DEMO_PASSWORD = "safepulse2026"; //  clave genérica única
  const VALID_GUARDIAN_EMAIL = "carolina.mendoza@familia.pe";

  // Coordenadas de Av. La Marina 1420, San Miguel 
  const SOS_LAT = -12.0749;
  const SOS_LNG = -77.0912;
  function buildOsmEmbedUrl(lat, lng, span) {
  const bbox = `${lng - span},${lat - span * 0.75},${lng + span},${lat + span * 0.75}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  }

  function getSession() {
    return SafePulse.getSession("guardian");
  }

  function clearGuardianSession() {
    if (typeof SafePulse.clearSession === "function") {
      SafePulse.clearSession("guardian");
    } else {
      try {
        const raw = window.localStorage.getItem("safepulse_sessions_v1");
        const sessions = raw ? JSON.parse(raw) : {};
        delete sessions.guardian;
        window.localStorage.setItem("safepulse_sessions_v1", JSON.stringify(sessions));
      } catch {}
    }
  }

  const state = {
    loginEmail: "carolina.mendoza@familia.pe",
    loginPassword: "",
    loginError: "",
    screen: "home",
    sidebarOpen: false,
    nightBlock: initialDB.nightBlockEnabled !== false,
    sosResolved: !initialDB.sosActive,
    minutesAgo: 1,
    countdown: 540,
    countdownTimer: null,
    casesUnlocked: false,
    pinValue: "",
    pinError: false,
    selectedAgreement: null,
    signedAgreements: new Set(initialDB.signedAgreements || ["AC-018"]),
    meetingSaved: Boolean(initialDB.guardianMeeting),
    meetingDate: (initialDB.guardianMeeting && initialDB.guardianMeeting.date) || "2026-11-24",
    meetingTime: (initialDB.guardianMeeting && initialDB.guardianMeeting.time) || "17:00",
    meetingMode: (initialDB.guardianMeeting && initialDB.guardianMeeting.mode) || "Videollamada",
    messageInput: "",
    messages: Array.isArray(initialDB.guardianMessages) ? initialDB.guardianMessages.map((m) => ({ ...m })) : [],
    quickReplies: [
      "Gracias por avisarme",
      "¿Podemos agendar una reunión?",
      "Quedo atenta a su seguimiento"
    ]
  };

  function syncFromDB(e) {
    if (e && e.detail && e.detail.source === "guardian") return;
    const db = SafePulse.getDB();
    state.sosResolved = !db.sosActive;
    state.nightBlock = db.nightBlockEnabled !== false;
    state.signedAgreements = new Set(db.signedAgreements || ["AC-018"]);
    if (db.guardianMeeting) {
      state.meetingSaved = true;
      state.meetingDate = db.guardianMeeting.date;
      state.meetingTime = db.guardianMeeting.time;
      state.meetingMode = db.guardianMeeting.mode;
    } else {
      state.meetingSaved = false;
    }
    if (Array.isArray(db.guardianMessages)) {
      state.messages = db.guardianMessages.map((m) => ({ ...m }));
    }
    if (db.sosActive && db.sosTimestamp) {
      state.minutesAgo = Math.max(1, Math.floor((Date.now() - db.sosTimestamp) / 60000));
    }
    render();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1" || e.key === "safepulse_sessions_v1") {
      syncFromDB();
    }
  });

  window.addEventListener("safepulse-db-updated", syncFromDB);

  const agreements = [
    {
      id: "AC-018",
      title: "Acta de seguimiento tutorial",
      date: "18 nov 2026",
      summary: "Acuerdos de acompañamiento emocional en aula y seguimiento semanal."
    },
    {
      id: "AC-012",
      title: "Plan de convivencia familiar",
      date: "12 nov 2026",
      summary: "Pautas de comunicación en casa y descanso digital."
    }
  ];

  function getUnreadCount() {
    return state.messages.filter((m) => m.author === "school" && !m.read).length;
  }

  function renderExternalDirectoryCard() {
    return `
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Directorio de apoyo externo">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-[16px] font-bold text-slate-800">Directorio de apoyo externo y orientación</h2>
            <p class="mt-0.5 text-[12px] text-slate-500">Canales oficiales gratuitos para orientación familiar e intervención especializada.</p>
          </div>
          <span class="material-symbols-rounded text-[24px] text-[#0369a1]" aria-hidden="true">support_agent</span>
        </div>
        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <a href="tel:100" class="flex min-h-12 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-sky-300">
            <span class="text-[13px] font-extrabold text-[#0369a1]">Línea 100 · MIMP</span>
            <span class="mt-0.5 text-[12px] text-slate-600">Atención gratuita 24/7</span>
          </a>
          <a href="tel:080076888" class="flex min-h-12 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-300">
            <span class="text-[13px] font-extrabold text-[#047857]">SíseVe · 0800-76888</span>
            <span class="mt-0.5 text-[12px] text-slate-600">Protocolos escolares MINEDU</span>
          </a>
          <a href="tel:113" class="flex min-h-12 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-slate-300">
            <span class="text-[13px] font-extrabold text-slate-800">DEMUNA / Línea 113</span>
            <span class="mt-0.5 text-[12px] text-slate-600">Defensoría y soporte psicológico</span>
          </a>
        </div>
      </section>
    `;
  }

  function renderLogin() {
    return `
      <div class="flex min-h-screen flex-col bg-[#f8fafc] text-slate-700">
        <header class="border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
          <div class="mx-auto flex max-w-[1040px] items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#059669] text-white">
                ${SafePulse.svg("shield", 22)}
              </span>
              <div>
                <span class="block text-[19px] font-extrabold leading-none text-slate-800">SafePulse</span>
                <span class="mt-0.5 block text-[11px] font-semibold text-[#059669]">Portal Familiar · Apoderados</span>
              </div>
            </div>
            <div class="flex items-center gap-2">
              ${SafePulse.renderAccessibilityControls()}
              <a
                href="../index.html"
                class="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-600 hover:bg-slate-50"
              >
                <span class="material-symbols-rounded text-[19px]" aria-hidden="true">arrow_back</span>
                <span class="hidden sm:inline">Cambiar de rol</span>
              </a>
            </div>
          </div>
        </header>

        <main class="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center p-5">
          <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-[#d1fae5] text-[#059669]">
              <span class="material-symbols-rounded text-[28px]" aria-hidden="true">family_restroom</span>
            </span>
            <h1 class="mt-4 text-[24px] font-extrabold tracking-[-0.02em] text-slate-800">
              Ingreso Portal Familiar
            </h1>
            <p class="mt-1.5 text-[13px] leading-relaxed text-slate-500">
              Accede al acompañamiento semanal, alertas SOS condicionales y comunicación directa con Tutoría.
            </p>

            <button
              type="button"
              onclick="GuardianApp.demoLogin()"
              class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">bolt</span>
              Entrar rápido con cuenta demo (Carolina Mendoza)
            </button>

            <div class="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span class="h-px flex-1 bg-slate-200"></span>
              o con credenciales
              <span class="h-px flex-1 bg-slate-200"></span>
            </div>

            <form onsubmit="event.preventDefault(); GuardianApp.submitLogin();" class="space-y-3.5">
              <div>
                <label for="sp-guardian-email" class="block text-[13px] font-bold text-slate-700">Correo familiar</label>
                <input
                  id="sp-guardian-email"
                  type="email"
                  required
                  value="${esc(state.loginEmail)}"
                  oninput="GuardianApp.setLoginField('loginEmail', this.value)"
                  class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#059669]"
                />
              </div>
              <div>
                <label for="sp-guardian-pass" class="block text-[13px] font-bold text-slate-700">Contraseña</label>
                <input
                  id="sp-guardian-pass"
                  type="password"
                  required
                  placeholder="••••••••"
                  value="${esc(state.loginPassword)}"
                  oninput="GuardianApp.setLoginField('loginPassword', this.value)"
                  class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#059669]"
                />
                <p class="-mt-2 text-[11px] text-slate-400">Clave de demostración: <strong class="text-slate-600">safepulse2026</strong></p>
              </div>
              ${state.loginError ? `<p class="text-[12px] font-bold text-rose-600">${esc(state.loginError)}</p>` : ""}
              <button
                type="submit"
                class="h-11 w-full rounded-xl border border-emerald-300 bg-[#d1fae5] text-[13px] font-bold text-[#047857] hover:bg-emerald-200"
              >
                Iniciar sesión familiar
              </button>
            </form>

            <div class="mt-5 border-t border-slate-100 pt-3">
              ${SafePulse.renderResetButton()}
            </div>
          </section>
        </main>
      </div>
    `;
  }

  function renderTopBar(title, subtitle = "") {
    return `
      <header class="sticky top-0 z-20 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onclick="GuardianApp.toggleSidebar()"
            aria-label="Abrir menú lateral"
            class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
          >
            ${SafePulse.svg("menu", 22)}
          </button>
          <div class="min-w-0">
            <h1 class="truncate text-[20px] font-bold tracking-[-0.02em] text-slate-800 sm:text-[24px]">
              ${esc(title)}
            </h1>
            ${subtitle ? `<p class="truncate text-[12px] text-slate-500">${esc(subtitle)}</p>` : ""}
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <a
            href="../index.html"
            class="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-600 hover:bg-slate-50"
          >
            <span class="material-symbols-rounded text-[19px]" aria-hidden="true">switch_account</span>
            <span class="hidden sm:inline">Cambiar de rol</span>
          </a>
          <button
            type="button"
            onclick="GuardianApp.logout()"
            class="flex h-11 items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-[13px] font-bold text-rose-700 hover:bg-rose-100"
          >
            <span class="material-symbols-rounded text-[19px]" aria-hidden="true">logout</span>
            <span class="hidden sm:inline">Cerrar sesión</span>
          </button>
        </div>
      </header>
    `;
  }

  function renderSidebar() {
    const session = getSession() || { name: "Carolina Mendoza", student: "Martina" };
    const alias = SafePulse.getDB().studentAlias || "Colibrí Azul";
    const unread = getUnreadCount();
    const nav = [
      { id: "home", label: "Inicio familiar", icon: "dashboard" },
      { id: "link", label: "Vincular cuenta", icon: "sync" },
      { id: "sos", label: "Emergencia SOS", icon: "alert", badge: !state.sosResolved ? "1" : "" },
      { id: "cases", label: "Expediente y Actas", icon: "folder" },
      { id: "messages", label: "Mensajes", icon: "mail", badge: unread > 0 ? String(unread) : "" }
    ];

    return `
      ${state.sidebarOpen ? `<div onclick="GuardianApp.toggleSidebar()" class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"></div>` : ""}
      <aside
        aria-label="Navegación apoderado"
        class="fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${state.sidebarOpen ? "translate-x-0" : "-translate-x-full"}"
      >
        <div class="flex h-[72px] items-center justify-between border-b border-slate-200 px-5">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#059669] text-white">
              ${SafePulse.svg("shield", 22)}
            </span>
            <div>
              <span class="block text-[18px] font-extrabold leading-none text-slate-800">SafePulse</span>
              <span class="mt-0.5 block text-[11px] font-semibold text-[#059669]">Portal Familiar</span>
            </div>
          </div>
          <button
            type="button"
            onclick="GuardianApp.toggleSidebar()"
            aria-label="Cerrar menú lateral"
            class="grid h-10 w-10 place-items-center rounded-lg text-slate-500 lg:hidden"
          >
            <span class="material-symbols-rounded" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="border-b border-slate-100 p-4">
          <div class="rounded-2xl bg-slate-50 p-3.5">
            <p class="text-[12px] font-bold text-slate-500">Apoderada vinculada</p>
            <p class="mt-0.5 text-[15px] font-extrabold text-slate-800">${esc(session.name)}</p>
            <p class="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-[#059669]">
              <span class="h-2 w-2 rounded-full bg-[#059669]"></span>
              Estudiante: ${esc(session.student || "Martina")} (${esc(alias)})
            </p>
          </div>
        </div>

        <nav class="flex-1 space-y-1.5 overflow-y-auto p-3">
          ${nav.map((item) => {
            const active = state.screen === item.id;
            return `
              <button
                type="button"
                ${active ? 'aria-current="page"' : ""}
                onclick="GuardianApp.navigate('${item.id}')"
                class="flex h-12 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[14px] font-bold transition-colors ${active ? "bg-[#d1fae5] text-[#047857]" : "text-slate-600 hover:bg-slate-50"}"
              >
                ${SafePulse.svg(item.icon, 20, active ? "text-[#059669]" : "text-slate-400")}
                <span class="min-w-0 flex-1 truncate">${item.label}</span>
                ${item.badge ? `<span class="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white">${esc(item.badge)}</span>` : ""}
              </button>
            `;
          }).join("")}
        </nav>

        <div class="space-y-2 border-t border-slate-200 p-4">
          ${SafePulse.renderDarkModeSwitch()}
          <button
            type="button"
            onclick="GuardianApp.logout()"
            class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-[13px] font-bold text-rose-700 hover:bg-rose-100"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>
    `;
  }

  function renderHome() {
    const db = SafePulse.getDB();
    const moodHistory = db.moodHistory || [];
    const sosActive = !state.sosResolved;
    const citation = db.guardianCitation || null;
    const studentLabel = (getSession() && getSession().student) || "Martina";

    return `
      ${renderTopBar("Resumen familiar", "Privacidad garantizada · Solo tendencias agregadas")}
      <main class="mx-auto w-full max-w-[960px] space-y-5 p-4 sm:p-6 lg:p-8">
        ${sosActive ? `
          <section role="alert" class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-rose-300 bg-[#fee2e2] p-4 sm:p-5">
            <div class="flex items-center gap-3.5">
              <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-rose-600 text-white">
                <span class="material-symbols-rounded text-[28px]" aria-hidden="true">emergency_share</span>
              </span>
              <div>
                <h2 class="text-[17px] font-extrabold text-[#b91c1c]">Alerta SOS activa de ${esc(studentLabel)}</h2>
                <p class="mt-0.5 text-[13px] text-rose-900">Activada hace ${state.minutesAgo} min · Ubicación compartida temporalmente</p>
              </div>
            </div>
            <button
              type="button"
              onclick="GuardianApp.navigate('sos')"
              class="h-11 rounded-xl bg-rose-700 px-4 text-[13px] font-bold text-white hover:bg-rose-800"
            >
              Ver ubicación y atender
            </button>
          </section>
        ` : ""}

        ${citation ? `
          <section class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-300 bg-[#e0f2fe] p-4 sm:p-5">
            <div>
              <span class="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">Citación de Psicología Escolar</span>
              <h2 class="mt-1.5 text-[16px] font-extrabold text-slate-800">${esc(citation.reason)}</h2>
              <p class="mt-0.5 text-[13px] text-slate-600">Fecha sugerida: <strong>${esc(citation.date)}</strong> · Emitida por ${esc(citation.issuedBy)}</p>
            </div>
            ${citation.confirmed ? `
              <span class="rounded-xl bg-[#d1fae5] px-4 py-2 text-[12px] font-bold text-[#047857]">✓ Asistencia confirmada</span>
            ` : `
              <button
                type="button"
                onclick="GuardianApp.confirmCitation()"
                class="h-11 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
              >
                Confirmar asistencia
              </button>
            `}
          </section>
        ` : ""}

        <div class="grid gap-5 md:grid-cols-2">
          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <h2 class="text-[17px] font-bold text-slate-800">Tendencia semanal de ánimo</h2>
              <span class="rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[11px] font-bold text-[#0369a1]">Solo emojis</span>
            </div>
            <p class="mt-1 text-[12px] text-slate-500">
              Para respetar su autonomía, sus diarios y textos nunca se muestran aquí.
            </p>
            <div class="mt-4 grid grid-cols-7 gap-1.5 rounded-xl bg-slate-50 p-3 text-center">
              ${moodHistory.map((m) => `
                <div class="flex flex-col items-center justify-end gap-1.5">
                  <div class="flex h-20 w-full items-end justify-center">
                    <div class="w-4 rounded-t-md bg-sky-200" style="height: ${Number(m.height) || 50}%"></div>
                  </div>
                  <span class="text-[20px]">${esc(m.emoji)}</span>
                  <span class="text-[10px] font-bold text-slate-500">${esc(m.day)}</span>
                </div>
              `).join("")}
            </div>
          </section>

          <section class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <div class="flex items-center justify-between">
                <h2 class="text-[17px] font-bold text-slate-800">Estado de vinculación</h2>
                <span class="rounded-full px-2.5 py-1 text-[11px] font-bold ${db.linkAccepted ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
                  ${db.linkAccepted ? "Consentida y activa" : "Pendiente de confirmación"}
                </span>
              </div>
              <p class="mt-2 text-[13px] leading-relaxed text-slate-600">
                La conexión familiar requiere aprobación explícita del estudiante mediante código temporal de un solo uso.
              </p>
            </div>
            <button
              type="button"
              onclick="GuardianApp.navigate('link')"
              class="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-[#d1fae5] text-[13px] font-bold text-[#047857] hover:bg-emerald-200"
            >
              ${SafePulse.svg("sync", 18)}
              Gestionar vinculación consentida
            </button>
          </section>
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
              <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
                <span class="material-symbols-rounded text-[26px]" aria-hidden="true">bedtime</span>
              </span>
              <div>
                <h2 class="text-[16px] font-bold text-slate-800">Descanso nocturno digital (22:00 – 06:30)</h2>
                <p class="mt-0.5 text-[13px] text-slate-500">
                  Silencia notificaciones no urgentes durante la noche manteniendo siempre activo el botón SOS.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked="${state.nightBlock}"
              aria-label="Activar descanso nocturno digital"
              onclick="GuardianApp.toggleNightBlock()"
              class="relative h-10 w-[68px] shrink-0 rounded-full transition-colors ${state.nightBlock ? "bg-[#059669]" : "bg-slate-300"}"
            >
              <span class="absolute top-1 h-8 w-8 rounded-full bg-white shadow transition-all ${state.nightBlock ? "left-8" : "left-1"}"></span>
            </button>
          </div>
        </section>

        <section class="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onclick="GuardianApp.navigate('cases')"
            class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-sky-300"
          >
            <div>
              <span class="text-[12px] font-bold text-[#0369a1]">Acceso con PIN o biometría</span>
              <h3 class="mt-1 text-[17px] font-bold text-slate-800">Expediente y actas tutoriales</h3>
              <p class="mt-1 text-[13px] text-slate-500">Revisa acuerdos firmados y agenda reuniones con tutoría.</p>
            </div>
            <span class="material-symbols-rounded text-[24px] text-slate-400" aria-hidden="true">chevron_right</span>
          </button>

          <button
            type="button"
            onclick="GuardianApp.navigate('messages')"
            class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-emerald-300"
          >
            <div>
              <span class="text-[12px] font-bold text-[#059669]">Canal directo escuela - familia</span>
              <h3 class="mt-1 text-[17px] font-bold text-slate-800">Mensajes con Tutoría</h3>
              <p class="mt-1 text-[13px] text-slate-500">Comunicación con el Prof. Diego Morales.</p>
            </div>
            <span class="material-symbols-rounded text-[24px] text-slate-400" aria-hidden="true">chevron_right</span>
          </button>
        </section>

        ${renderExternalDirectoryCard()}
      </main>
    `;
  }

  function renderLink() {
    const db = SafePulse.getDB();
    const mins = Math.floor(state.countdown / 60);
    const secs = state.countdown % 60;
    const studentLabel = (getSession() && getSession().student) || "Martina";

    return `
      ${renderTopBar("Vinculación consentida", "Código temporal de un solo uso")}
      <main class="mx-auto w-full max-w-[680px] space-y-5 p-4 sm:p-6 lg:p-8">
        <section class="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
            ${SafePulse.svg("sync", 28)}
          </span>
          <h2 class="mt-4 text-[22px] font-extrabold text-slate-800">Código temporal de vinculación</h2>
          <p class="mx-auto mt-2 max-w-[460px] text-[14px] text-slate-600">
            Comparte este código con ${esc(studentLabel)} para que confirme el vínculo desde su sección <strong>Perfil anónimo</strong>.
          </p>

          <div class="mt-5 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50 p-5">
            <strong class="block text-[34px] font-extrabold tracking-[0.12em] text-[#0369a1]">
              ${esc(db.linkCode || "482 - 915")}
            </strong>
            <p class="mt-2 text-[12px] font-semibold text-slate-500">
              Expira en ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")} min
            </p>
          </div>

          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onclick="GuardianApp.copyCode()"
              class="flex h-11 items-center gap-2 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
            >
              <span class="material-symbols-rounded text-[19px]" aria-hidden="true">content_copy</span>
              Copiar código
            </button>
            <button
              type="button"
              onclick="GuardianApp.regenerateCode()"
              class="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-bold text-slate-700 hover:bg-slate-50"
            >
              <span class="material-symbols-rounded text-[19px]" aria-hidden="true">refresh</span>
              Generar nuevo código
            </button>
          </div>

          <div class="mt-6 rounded-xl p-4 text-left ${db.linkAccepted ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-50 text-amber-800"}">
            <p class="text-[13px] font-bold">
              ${db.linkAccepted
                ? "✓ Vinculación aceptada por el estudiante. Ya recibes alertas SOS y resumen semanal."
                : "⏳ Esperando aceptación desde el portal del estudiante."}
            </p>
          </div>
        </section>
      </main>
    `;
  }

  function renderSos() {
    const db = SafePulse.getDB();
    const active = !state.sosResolved;
    const studentLabel = (getSession() && getSession().student) || "Martina";
    const locationText = db.sosLocation || "Av. La Marina 2810, San Miguel (Puerta Principal)";
    const primaryContact = Array.isArray(db.studentContacts) && db.studentContacts[0]
      ? db.studentContacts[0]
      : { phone: "+51984321765" };
    const telHref = String(primaryContact.phone || "+51984321765").replace(/[^\d+]/g, "");

    return `
      ${renderTopBar("Emergencia SOS", "Protocolo de ubicación temporal condicional")}
      <main class="mx-auto w-full max-w-[760px] space-y-5 p-4 sm:p-6 lg:p-8">
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="rounded-full px-3 py-1 text-[12px] font-bold ${active ? "bg-[#fee2e2] text-[#b91c1c]" : "bg-[#d1fae5] text-[#047857]"}">
                ${active ? "Alerta SOS Activa" : "Sin alerta activa"}
              </span>
              <h2 class="mt-2 text-[21px] font-extrabold text-slate-800">
                ${active ? `${esc(studentLabel)} activó SOS hace ${state.minutesAgo} min` : "No hay emergencias en curso"}
              </h2>
            </div>
            ${active ? `
              <button
                type="button"
                onclick="GuardianApp.resolveSos()"
                class="h-11 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white hover:bg-emerald-700"
              >
                Marcar como atendida
              </button>
            ` : ""}
          </div>

        ${active ? `
          <div class="relative mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <iframe
              title="Mapa de ubicación SOS de ${esc(studentLabel)}"
              src="${buildOsmEmbedUrl(SOS_LAT, SOS_LNG, 0.004)}"
              class="block h-[320px] w-full sm:h-[380px]"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
            <div class="pointer-events-none absolute left-3 top-3 max-w-[300px] rounded-xl bg-white/95 px-3.5 py-2.5 shadow-lg ring-1 ring-slate-200 backdrop-blur">
              <p class="flex items-center gap-1.5 text-[13px] font-extrabold text-slate-800">
                <span class="material-symbols-rounded text-[18px] text-rose-600" aria-hidden="true">location_on</span>
                ${esc(locationText)}, Lima
              </p>
              <p class="mt-0.5 text-[11px] font-semibold text-slate-500">
                Actualizado hace ${state.minutesAgo} min · Precisión GPS: 12 m
              </p>
            </div>
            <a
              href="https://www.openstreetmap.org/?mlat=${SOS_LAT}&mlon=${SOS_LNG}#map=17/${SOS_LAT}/${SOS_LNG}"
              target="_blank" rel="noopener"
              class="absolute bottom-2 right-2 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-white"
            >
              Ampliar mapa ↗
            </a>
          </div>
        ` : `
          <div class="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-6">
            <div class="flex items-center gap-3">
              <span class="grid h-11 w-11 place-items-center rounded-full bg-[#0284c7] text-white">
                <span class="material-symbols-rounded" aria-hidden="true">location_off</span>
              </span>
              <div>
                <p class="text-[14px] font-bold text-slate-800">Ubicación oculta por privacidad</p>
                <p class="text-[12px] text-slate-500">El mapa solo se comparte cuando el estudiante presiona SOS.</p>
              </div>
            </div>
          </div>
        `}

          <div class="mt-5 flex flex-wrap gap-3">
            <a
              href="tel:${telHref}"
              class="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0369a1] px-4 text-[14px] font-bold text-white hover:bg-sky-900"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">call</span>
              Llamar a ${esc(studentLabel)}
            </a>
            <button
              type="button"
              onclick="GuardianApp.navigate('messages')"
              class="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-bold text-slate-700 hover:bg-slate-50"
            >
              Escribir a Tutoría
            </button>
          </div>
        </section>

        ${renderExternalDirectoryCard()}
      </main>
    `;
  }

  function renderCases() {
    if (!state.casesUnlocked) {
      return `
        ${renderTopBar("Expediente y Actas", "Acceso protegido por verificación familiar")}
        <main class="mx-auto w-full max-w-[460px] p-4 sm:p-6 lg:p-10">
          <section class="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
              ${SafePulse.svg("lock", 26)}
            </span>
            <h2 class="mt-4 text-[20px] font-extrabold text-slate-800">Ingresa tu PIN familiar</h2>
            <p class="mt-1 text-[13px] text-slate-500">Usa 4 dígitos (demo: <strong>1234</strong>) o desbloqueo rápido.</p>

            <input
              id="sp-guardian-pin"
              type="password"
              inputmode="numeric"
              maxlength="4"
              value="${esc(state.pinValue)}"
              oninput="GuardianApp.setPin(this.value)"
              placeholder="••••"
              aria-label="PIN familiar de 4 dígitos"
              class="mt-4 h-12 w-full rounded-xl border ${state.pinError ? "border-rose-500" : "border-slate-200"} text-center text-[24px] font-extrabold tracking-[0.4em] outline-none focus:border-[#0369a1]"
            />
            ${state.pinError ? `<p class="mt-2 text-[12px] font-bold text-rose-600">PIN incorrecto. Prueba con 1234.</p>` : ""}

            <button
              type="button"
              onclick="GuardianApp.unlockPin()"
              class="mt-4 h-12 w-full rounded-xl bg-[#0369a1] text-[14px] font-bold text-white hover:bg-sky-900"
            >
              Desbloquear expediente
            </button>
            <button
              type="button"
              onclick="GuardianApp.unlockBiometric()"
              class="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-[13px] font-bold text-slate-700"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">fingerprint</span>
              Verificación biométrica demo
            </button>
          </section>
        </main>
      `;
    }

    return `
      ${renderTopBar("Expediente y Actas", "Documentación tutorial y coordinación escolar")}
      <main class="mx-auto w-full max-w-[920px] space-y-5 p-4 sm:p-6 lg:p-8">
        <div class="grid gap-5 md:grid-cols-2">
          <section class="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-[17px] font-bold text-slate-800">Actas y compromisos</h2>
            ${agreements.map((ag) => {
              const isSigned = state.signedAgreements.has(ag.id);
              return `
                <article class="rounded-xl border border-slate-200 p-4">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="text-[11px] font-bold text-slate-400">${esc(ag.id)} · ${esc(ag.date)}</span>
                      <h3 class="mt-0.5 text-[15px] font-bold text-slate-800">${esc(ag.title)}</h3>
                    </div>
                    <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isSigned ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
                      ${isSigned ? "Firmada" : "Pendiente"}
                    </span>
                  </div>
                  <p class="mt-2 text-[13px] text-slate-600">${esc(ag.summary)}</p>
                  <div class="mt-3 flex gap-2">
                    ${!isSigned ? `
                      <button
                        type="button"
                        onclick="GuardianApp.signAgreement('${ag.id}')"
                        class="h-10 rounded-xl bg-[#059669] px-3.5 text-[12px] font-bold text-white"
                      >
                        Firmar conformidad
                      </button>
                    ` : ""}
                    <button
                      type="button"
                      onclick="GuardianApp.openAgreement('${ag.id}')"
                      class="h-10 rounded-xl border border-slate-200 px-3.5 text-[12px] font-bold text-slate-700"
                    >
                      Ver detalle
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
            ${state.selectedAgreement ? `
              <div class="rounded-xl bg-sky-50 p-3.5 text-[13px] text-slate-700">
                <strong>${esc(state.selectedAgreement.title)}:</strong> ${esc(state.selectedAgreement.summary)}
              </div>
            ` : ""}
          </section>

          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="text-[17px] font-bold text-slate-800">Agendar reunión con Tutoría</h2>
            <p class="mt-1 text-[13px] text-slate-500">Coordina una entrevista presencial o virtual con el Prof. Diego Morales o Psicología.</p>

            <div class="mt-4 space-y-3">
              <label class="block text-[13px] font-bold text-slate-700">
                Fecha
                <input
                  type="date"
                  value="${esc(state.meetingDate)}"
                  onchange="GuardianApp.setMeetingField('meetingDate', this.value)"
                  class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-[14px]"
                />
              </label>
              <label class="block text-[13px] font-bold text-slate-700">
                Hora
                <input
                  type="time"
                  value="${esc(state.meetingTime)}"
                  onchange="GuardianApp.setMeetingField('meetingTime', this.value)"
                  class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3 text-[14px]"
                />
              </label>
              <label class="block text-[13px] font-bold text-slate-700">
                Modalidad
                <select
                  onchange="GuardianApp.setMeetingField('meetingMode', this.value)"
                  class="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[14px]"
                >
                  <option ${state.meetingMode === "Presencial en colegio" ? "selected" : ""}>Presencial en colegio</option>
                  <option ${state.meetingMode === "Videollamada" ? "selected" : ""}>Videollamada</option>
                </select>
              </label>
              <button
                type="button"
                onclick="GuardianApp.saveMeeting()"
                class="h-12 w-full rounded-xl bg-[#0369a1] text-[14px] font-bold text-white hover:bg-sky-900"
              >
                Confirmar cita
              </button>
              ${state.meetingSaved ? `
                <div class="rounded-xl bg-[#d1fae5] p-3 text-[12px] font-bold text-[#047857]">
                  ✓ Reunión confirmada: ${esc(state.meetingDate)} a las ${esc(state.meetingTime)} (${esc(state.meetingMode)}).
                </div>
              ` : ""}
            </div>
          </section>
        </div>
      </main>
    `;
  }

  function renderMessages() {
    return `
      ${renderTopBar("Mensajes con Tutoría", "Prof. Diego Morales · Tutor de aula")}
      <main class="mx-auto flex w-full max-w-[820px] flex-1 flex-col p-4 sm:p-6 lg:p-8">
        <div class="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div class="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            ${state.messages.map((m) => `
              <div class="flex flex-col ${m.author === "guardian" ? "items-end" : "items-start"}">
                <div class="max-w-[82%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${m.author === "guardian" ? "rounded-br-sm bg-[#059669] text-white" : "rounded-bl-sm bg-slate-100 text-slate-700"}">
                  ${esc(m.text)}
                </div>
                <span class="mt-1 text-[11px] text-slate-400">${esc(m.date)} · ${esc(m.time)}</span>
              </div>
            `).join("")}
          </div>

          <div class="flex flex-wrap gap-2 border-t border-slate-100 px-4 py-2.5">
            ${state.quickReplies.map((qr, idx) => `
              <button
                type="button"
                onclick="GuardianApp.useQuickReply(${idx})"
                class="rounded-full border border-emerald-200 bg-[#d1fae5] px-3 py-1 text-[12px] font-bold text-[#047857] hover:bg-emerald-200"
              >
                ${esc(qr)}
              </button>
            `).join("")}
          </div>

          <form
            onsubmit="event.preventDefault(); GuardianApp.sendMessage()"
            class="flex items-center gap-2 border-t border-slate-200 p-3"
          >
            <input
              id="sp-guardian-msg"
              type="text"
              value="${esc(state.messageInput)}"
              oninput="GuardianApp.setMessageInput(this.value)"
              placeholder="Escribe un mensaje al docente tutor..."
              class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              class="flex h-11 items-center gap-2 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white hover:bg-emerald-700"
            >
              ${SafePulse.svg("send", 18)}
              Enviar
            </button>
          </form>
        </div>
      </main>
    `;
  }

  function render() {
    const activeEl = document.activeElement;
    const activeId = activeEl && activeEl.id ? activeEl.id : null;
    const canSelect = SafePulse.isTextSelectableInput(activeEl);
    const selStart = canSelect && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;
    const selEnd = canSelect && typeof activeEl.selectionEnd === "number" ? activeEl.selectionEnd : null;

    if (!getSession()) {
      root.innerHTML = renderLogin();
    } else {
      let bodyHTML = "";
      if (state.screen === "link") bodyHTML = renderLink();
      else if (state.screen === "sos") bodyHTML = renderSos();
      else if (state.screen === "cases") bodyHTML = renderCases();
      else if (state.screen === "messages") bodyHTML = renderMessages();
      else bodyHTML = renderHome();

      root.innerHTML = `
        <div class="min-h-screen bg-[#f8fafc] text-slate-700">
          ${renderSidebar()}
          <div class="flex min-h-screen flex-col lg:pl-[264px]">
            ${bodyHTML}
          </div>
        </div>
      `;
    }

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

  function startCountdown() {
    clearInterval(state.countdownTimer);
    state.countdown = 540;
    state.countdownTimer = setInterval(() => {
      if (state.countdown > 0) {
        state.countdown -= 1;
        if (state.screen === "link" && getSession()) render();
      } else {
        clearInterval(state.countdownTimer);
      }
    }, 1000);
  }

  window.GuardianApp = {
    setLoginField(field, val) {
      state[field] = val;
      state.loginError = "";
    },
    demoLogin() {
      SafePulse.setSession("guardian", {
        name: "Carolina Mendoza",
        student: "Martina"
      });
      state.screen = "home";
      SafePulse.showToast("Bienvenida, Carolina Mendoza");
      render();
    },
    submitLogin() {
      const email = state.loginEmail.trim().toLowerCase();
      if (!email || !state.loginPassword.trim()) {
        state.loginError = "Ingresa correo y contraseña para continuar.";
        render();
        return;
      }
      if (email !== VALID_GUARDIAN_EMAIL) {
        state.loginError = "Este correo no está registrado como apoderado en la I.E. San Martín.";
        render();
        return;
      }
      if (state.loginPassword !== DEMO_PASSWORD) {
        state.loginError = "Contraseña incorrecta. Revisa tu clave familiar.";
        render();
        return;
      }
      this.demoLogin();
      },
    logout() {
      clearInterval(state.countdownTimer);
      state.sidebarOpen = false;
      state.casesUnlocked = false;
      state.pinValue = "";
      state.screen = "home";
      clearGuardianSession();
      SafePulse.showToast("Sesión familiar cerrada");
      render();
    },
    toggleSidebar() {
      state.sidebarOpen = !state.sidebarOpen;
      render();
    },
    navigate(s) {
      state.sidebarOpen = false;
      this.setScreen(s);
    },
    setScreen(s) {
      state.screen = s;
      if (s === "link") {
        startCountdown();
      } else {
        clearInterval(state.countdownTimer);
      }
      if (s === "messages") {
        let changed = false;
        state.messages.forEach((m) => {
          if (m.author === "school" && !m.read) {
            m.read = true;
            changed = true;
          }
        });
        if (changed) {
          const db = SafePulse.getDB();
          db.guardianMessages = state.messages.map((m) => ({ ...m }));
          SafePulse.saveDB(db, { source: "guardian" });
        }
      }
      render();
    },
    toggleNightBlock() {
      state.nightBlock = !state.nightBlock;
      const db = SafePulse.getDB();
      db.nightBlockEnabled = state.nightBlock;
      SafePulse.saveDB(db, { source: "guardian" });
      SafePulse.showToast(state.nightBlock ? "Descanso nocturno activado" : "Descanso nocturno desactivado");
      render();
    },
    resolveSos() {
      state.sosResolved = true;
      SafePulse.setSosState(false, { source: "guardian" });
      SafePulse.showToast("Alerta SOS marcada como atendida");
      render();
    },
    confirmCitation() {
      const db = SafePulse.getDB();
      if (db.guardianCitation) {
        db.guardianCitation.confirmed = true;
        SafePulse.saveDB(db, { source: "guardian" });
        SafePulse.showToast("Asistencia a citación confirmada");
        render();
      }
    },
    copyCode() {
      const code = SafePulse.getDB().linkCode || "482 - 915";
      SafePulse.copyText(code.replace(/\s+/g, ""), "Código copiado");
    },
    regenerateCode() {
      SafePulse.generateLinkCode({ source: "guardian" });
      startCountdown();
      SafePulse.showToast("Nuevo código temporal generado");
      render();
    },
    setPin(v) {
      state.pinValue = v.replace(/\D/g, "").slice(0, 4);
      state.pinError = false;
      render();
    },
    unlockPin() {
      if (state.pinValue === "1234") {
        state.casesUnlocked = true;
        state.pinError = false;
        render();
      } else {
        state.pinError = true;
        render();
      }
    },
    unlockBiometric() {
      state.casesUnlocked = true;
      state.pinError = false;
      SafePulse.showToast("Identidad verificada");
      render();
    },
    openAgreement(id) {
      state.selectedAgreement = agreements.find((a) => a.id === id) || null;
      render();
    },
    closeAgreement() {
      state.selectedAgreement = null;
      render();
    },
    signAgreement(id) {
      state.signedAgreements.add(id);
      const db = SafePulse.getDB();
      db.signedAgreements = Array.from(state.signedAgreements);
      SafePulse.saveDB(db, { source: "guardian" });
      SafePulse.showToast("Conformidad firmada");
      render();
    },
    setMeetingField(field, value) {
      state[field] = value;
    },
    saveMeeting() {
      state.meetingSaved = true;
      const db = SafePulse.getDB();
      db.guardianMeeting = {
        date: state.meetingDate,
        time: state.meetingTime,
        mode: state.meetingMode
      };
      SafePulse.saveDB(db, { source: "guardian" });
      SafePulse.showToast("Reunión agendada con tutoría");
      render();
    },
    useQuickReply(idx) {
      const text = state.quickReplies[idx];
      if (!text) return;
      state.messageInput = text;
      render();
    },
    setMessageInput(val) {
      state.messageInput = val;
    },
    sendMessage() {
      if (!state.messageInput.trim()) return;
      const now = new Date();
      const dateStr = now.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "");
      const timeStr = now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      state.messages.push({
        id: Date.now(),
        author: "guardian",
        text: state.messageInput.trim(),
        date: dateStr,
        time: timeStr,
        read: true
      });
      const db = SafePulse.getDB();
      db.guardianMessages = state.messages.map((m) => ({ ...m }));
      SafePulse.saveDB(db, { source: "guardian" });
      state.messageInput = "";
      render();
    }
  };

  render();
})();
