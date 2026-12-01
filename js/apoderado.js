(function () {
  const root = document.getElementById("guardian-root");
  const esc = SafePulse.escapeHTML;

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

  const DEMO_PASSWORD = "safepulse2026";
  const GUARDIAN_ACCOUNTS = {
    "carolina.mendez@familia.pe": {
      name: "Carolina Méndez",
      relation: "Madre de Martina (14 años)",
      student: "Martina · 3.º de secundaria"
    },
    "roberto.mendez@familia.pe": {
      name: "Roberto Méndez",
      relation: "Padre de Martina (14 años)",
      student: "Martina · 3.º de secundaria"
    }
  };

  const AGREEMENTS = [
    {
      id: "AC-018",
      date: "14 nov 2026",
      title: "Acuerdo de acompañamiento tutorial y bienestar digital",
      summary: "Compromiso conjunto entre familia y tutoría para acompañar los horarios de descanso y comunicación empática en el hogar."
    },
    {
      id: "AC-019",
      date: "22 nov 2026",
      title: "Acta preventiva de convivencia en grupos escolares",
      summary: "Seguimiento preventivo sin exposición pública del estudiante y canales confidenciales abiertos con Psicología Escolar."
    }
  ];

  const GUIDES = [
    {
      title: "Cómo conversar sin juzgar cuando notas cambios de ánimo",
      tag: "Comunicación empática",
      summary: "Frases de apertura segura, escucha activa y validación emocional antes de buscar soluciones inmediatas."
    },
    {
      title: "Señales tempranas de ciberacoso y exclusión digital",
      tag: "Prevención",
      summary: "Indicadores conductuales frecuentes: aislamiento repentino, rechazo a revisar el celular o alteraciones del sueño."
    },
    {
      title: "Resguardar evidencia digital sin revictimizar",
      tag: "Protocolo familiar",
      summary: "Cómo conservar capturas con fecha y contexto y canalizarlas mediante vías institucionales seguras."
    }
  ];

  const state = {
    loginEmail: "carolina.mendez@familia.pe",
    loginPassword: "",
    loginError: "",
    view: "home",
    sidebarOpen: false,
    casesUnlocked: false,
    pinInput: "",
    pinError: "",
    messageInput: "",
    meetingDate: "2026-12-03",
    meetingTime: "16:30",
    meetingModalOpen: false,
    pendingExternalSync: false
  };

  function isUserEditingText() {
    const el = document.activeElement;
    if (!el || !SafePulse.isTextSelectableInput(el)) return false;
    return String(el.value || "").trim().length > 0;
  }

  function syncFromDB(e) {
    if (e && e.detail && e.detail.source === "guardian") return;
    if (isUserEditingText()) {
      state.pendingExternalSync = true;
      return;
    }
    state.pendingExternalSync = false;
    render();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1" || e.key === "safepulse_sessions_v1") {
      syncFromDB();
    }
  });
  window.addEventListener("safepulse-db-updated", syncFromDB);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.meetingModalOpen) {
        state.meetingModalOpen = false;
        render();
      } else if (state.sidebarOpen) {
        state.sidebarOpen = false;
        render();
      }
    }
  });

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
                <span class="mt-0.5 block text-[11px] font-semibold text-[#047857]">Portal de Apoderado</span>
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-end gap-2">
              ${SafePulse.renderAccessibilityControls()}
              ${SafePulse.renderRoleSwitchButton("../index.html")}
              ${SafePulse.renderResetButton("sp-tip-end")}
            </div>
          </div>
        </header>

        <main class="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center p-5 pb-28">
          <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-[#d1fae5] text-[#047857]">
              <span class="material-symbols-rounded text-[28px]" aria-hidden="true">family_restroom</span>
            </span>
            <h1 class="mt-4 text-[24px] font-extrabold tracking-[-0.02em] text-slate-800">
              Ingreso Portal Familiar
            </h1>
            <p class="mt-1.5 text-[13px] leading-relaxed text-slate-500">
              Acompañamiento consentido respetando la privacidad de tu hijo/a. Nunca se muestran textos ni diarios privados.
            </p>

            <div class="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onclick="GuardianApp.demoLogin('mother')"
                class="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-3 text-[12px] font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">bolt</span>
                Demo Madre
              </button>
              <button
                type="button"
                onclick="GuardianApp.demoLogin('father')"
                class="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-[#d1fae5] px-3 text-[12px] font-bold text-[#047857] hover:bg-emerald-200"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">person</span>
                Demo Padre
              </button>
            </div>

            <div class="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span class="h-px flex-1 bg-slate-200"></span>
              o credenciales familiares
              <span class="h-px flex-1 bg-slate-200"></span>
            </div>

            <form novalidate onsubmit="event.preventDefault(); GuardianApp.submitLogin();" class="space-y-4">
              <div>
                <label for="sp-guardian-email" class="block text-[13px] font-bold text-slate-700">Correo familiar</label>
                <input
                  id="sp-guardian-email"
                  type="email"
                  value="${esc(state.loginEmail)}"
                  oninput="GuardianApp.setLoginField('loginEmail', this.value)"
                  class="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#059669]"
                />
              </div>
              <div>
                <label for="sp-guardian-pass" class="block text-[13px] font-bold text-slate-700">Contraseña</label>
                <input
                  id="sp-guardian-pass"
                  type="password"
                  placeholder="••••••••"
                  value="${esc(state.loginPassword)}"
                  oninput="GuardianApp.setLoginField('loginPassword', this.value)"
                  class="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#059669]"
                />
              </div>
              <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[12px] text-slate-600">
                <span class="flex items-center gap-1.5 font-medium">
                  <span class="material-symbols-rounded text-[17px] text-[#047857]" aria-hidden="true">key</span>
                  Clave demo:
                </span>
                <div class="flex items-center gap-2">
                  <code class="rounded-md bg-white px-2.5 py-1 font-mono text-[12px] font-extrabold text-slate-800 ring-1 ring-slate-200">${DEMO_PASSWORD}</code>
                  <button
                    type="button"
                    onclick="SafePulse.copyText('${DEMO_PASSWORD}', 'Clave de demostración copiada')"
                    class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#047857] hover:bg-slate-100"
                  >
                    Copiar
                  </button>
                </div>
              </div>
              ${state.loginError ? `<p role="alert" class="text-[12px] font-bold text-rose-600">${esc(state.loginError)}</p>` : ""}
              <button
                type="submit"
                class="mt-1 h-11 w-full rounded-xl border border-emerald-300 bg-[#d1fae5] text-[13px] font-bold text-[#047857] hover:bg-emerald-200"
              >
                Iniciar sesión familiar
              </button>
            </form>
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
          <div class="hidden md:flex items-center gap-2">
            ${SafePulse.renderAccessibilityControls()}
          </div>
          ${SafePulse.renderRoleSwitchButton("../index.html")}
          <div class="hidden md:flex items-center gap-2">
            ${SafePulse.renderResetButton()}
          </div>
          ${SafePulse.renderLogoutButton("GuardianApp.logout()", "sp-tip-end")}
        </div>
      </header>
    `;
  }

  function renderSidebar() {
    const session = getSession() || {
      name: "Carolina Méndez",
      relation: "Madre de Martina (14 años)",
      student: "Martina · 3.º de secundaria"
    };
    const db = SafePulse.getDB();
    const nav = [
      { id: "home", label: "Resumen familiar", icon: "dashboard", badge: db.sosActive ? "SOS" : "" },
      { id: "link", label: "Vinculación consentida", icon: "sync" },
      { id: "cases", label: "Expediente y actas", icon: "folder" },
      { id: "messages", label: "Mensajes con tutoría", icon: "mail" },
      { id: "guides", label: "Guías y bienestar", icon: "heart" }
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
              <span class="mt-0.5 block text-[11px] font-semibold text-[#047857]">Portal Apoderado</span>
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
            <p class="text-[12px] font-bold text-slate-500">Apoderado activo</p>
            <p class="mt-0.5 text-[15px] font-extrabold text-slate-800">${esc(session.name)}</p>
            <p class="mt-1 text-[12px] font-medium text-[#047857]">${esc(session.student || session.relation)}</p>
          </div>
        </div>

        <nav class="flex-1 space-y-1.5 overflow-y-auto p-3">
          ${nav.map((item) => {
            const active = state.view === item.id;
            return `
              <button
                type="button"
                ${active ? 'aria-current="page"' : ""}
                onclick="GuardianApp.navigate('${item.id}')"
                class="flex h-12 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[14px] font-bold transition-colors ${active ? "bg-[#d1fae5] text-[#047857]" : "text-slate-600 hover:bg-slate-50"}"
              >
                ${SafePulse.svg(item.icon, 20, active ? "text-[#047857]" : "text-slate-400")}
                <span class="min-w-0 flex-1 truncate">${item.label}</span>
                ${item.badge ? `<span class="rounded-full bg-[#b91c1c] px-2 py-0.5 text-[10px] font-extrabold text-white">${esc(item.badge)}</span>` : ""}
              </button>
            `;
          }).join("")}
        </nav>

        <div class="space-y-3 border-t border-slate-200 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 md:hidden">
            ${SafePulse.renderAccessibilityControls()}
            ${SafePulse.renderResetButton()}
          </div>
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
    const citation = db.guardianCitation;

    return `
      ${renderTopBar("Resumen familiar", "Tendencias generales sin invasión de privacidad")}
      <main class="mx-auto w-full max-w-[1040px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        ${state.pendingExternalSync ? `
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#d1fae5] px-4 py-2.5 text-[12px] text-[#047857]">
            <span>Se detectaron novedades mientras escribías.</span>
            <button
              type="button"
              onclick="GuardianApp.applyPendingSync()"
              class="h-8 rounded-lg bg-[#059669] px-3 text-[11px] font-bold text-white"
            >
              Actualizar vista
            </button>
          </div>
        ` : ""}
        ${db.sosActive ? `
          <section role="alert" class="rounded-3xl border-2 border-rose-300 bg-[#fff1f2] p-5 shadow-sm sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div class="flex items-start gap-3.5">
                <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#b91c1c] text-white">
                  <span class="material-symbols-rounded text-[28px]" aria-hidden="true">emergency_share</span>
                </span>
                <div>
                  <span class="inline-block rounded-full bg-[#fee2e2] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#b91c1c]">
                    Alerta SOS activa · ${esc(SafePulse.formatRelativeTime(db.sosTimestamp))}
                  </span>
                  <h2 class="mt-1.5 text-[20px] font-extrabold text-slate-800">
                    Tu hijo/a activó el botón de ayuda inmediata
                  </h2>
                  <p class="mt-1 text-[13px] text-slate-600">
                    Ubicación referencial compartida: <strong>${esc(db.sosLocation)}</strong>
                  </p>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  onclick="GuardianApp.navigate('messages')"
                  class="h-11 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
                >
                  Escribir a tutoría
                </button>
                <button
                  type="button"
                  onclick="GuardianApp.acknowledgeSos()"
                  class="h-11 rounded-xl border border-rose-300 bg-white px-4 text-[13px] font-bold text-[#b91c1c] hover:bg-rose-50"
                >
                  Marcar como atendida
                </button>
              </div>
            </div>
            <div class="mt-4 overflow-hidden rounded-2xl border border-rose-200 bg-white">
              <iframe
                title="Mapa referencial de alerta SOS"
                class="h-44 w-full border-0"
                loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-77.089%2C-12.083%2C-77.075%2C-12.073&layer=mapnik&marker=-12.078%2C-77.082"
              ></iframe>
            </div>
          </section>
        ` : ""}

        ${citation ? `
          <section class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200 bg-[#e0f2fe] p-5">
            <div class="flex items-start gap-3">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0369a1] text-white">
                ${SafePulse.svg("calendar", 22)}
              </span>
              <div>
                <p class="text-[12px] font-extrabold uppercase text-[#0369a1]">Citación institucional de Psicología</p>
                <h2 class="text-[16px] font-bold text-slate-800">${esc(citation.reason)}</h2>
                <p class="mt-0.5 text-[13px] text-slate-600">
                  Fecha propuesta: <strong>${esc(citation.date)}</strong> · Emitida por ${esc(citation.issuedBy)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onclick="GuardianApp.confirmCitation()"
              ${citation.confirmed ? "disabled" : ""}
              class="h-11 rounded-xl px-4 text-[13px] font-bold ${citation.confirmed ? "bg-[#d1fae5] text-[#047857]" : "bg-[#0369a1] text-white hover:bg-sky-900"}"
            >
              ${citation.confirmed ? "Asistencia confirmada ✓" : "Confirmar asistencia"}
            </button>
          </section>
        ` : ""}

        <div class="grid items-start gap-5 md:grid-cols-2">
          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-[17px] font-bold text-slate-800">Tendencia semanal de ánimo</h2>
                <p class="text-[12px] text-slate-500">Resumen agregado por emojis (sin textos privados)</p>
              </div>
              <span class="rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
                ${db.linkAccepted ? "Vinculado" : "Vista referencial"}
              </span>
            </div>
            <div class="mt-5 grid grid-cols-7 items-end gap-2 rounded-2xl bg-slate-50 px-3 pb-3 pt-6 text-center">
              ${moodHistory.map((m) => `
                <div class="flex flex-col items-center gap-1.5" title="${esc(m.day)}: ${esc(m.label)}">
                  <span class="text-[20px]">${esc(m.emoji)}</span>
                  <div class="flex h-20 w-full items-end justify-center">
                    <span class="w-4 rounded-t-lg bg-[#059669]/80" style="height: ${Number(m.height || 50)}%"></span>
                  </div>
                  <span class="text-[11px] font-bold text-slate-500">${esc(m.day)}</span>
                </div>
              `).join("")}
            </div>
          </section>

          <section class="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[17px] font-bold text-slate-800">Estado de vinculación</h2>
              <span class="rounded-full px-2.5 py-1 text-[11px] font-bold ${db.linkAccepted ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
                ${db.linkAccepted ? "Consentida y activa" : "Pendiente de confirmación"}
              </span>
            </div>
            <p class="text-[13px] leading-relaxed text-slate-600">
              La conexión familiar requiere aprobación explícita del estudiante mediante código temporal de un solo uso.
            </p>
            <button
              type="button"
              onclick="GuardianApp.navigate('link')"
              class="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-[#d1fae5] text-[13px] font-bold text-[#047857] hover:bg-emerald-200"
            >
              ${SafePulse.svg("sync", 18)}
              Gestionar vinculación consentida
            </button>
          </section>
        </div>

        <section class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-[16px] font-bold text-slate-800">Recordatorio de descanso digital nocturno</h2>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${db.nightBlockEnabled ? "bg-[#d1fae5] text-[#047857]" : "bg-slate-100 text-slate-600"}">
                22:00 h · ${db.nightBlockEnabled ? "Activo" : "Inactivo"}
              </span>
            </div>
            <p class="mt-0.5 text-[12px] text-slate-500">Sugiere pausa saludable de pantalla a partir de las 22:00 h sin bloquear llamadas de emergencia.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked="${Boolean(db.nightBlockEnabled)}"
            aria-label="Activar recordatorio de descanso digital nocturno (22:00 h)"
            onclick="GuardianApp.toggleNightBlock()"
            class="relative h-9 w-16 shrink-0 rounded-full transition-colors ${db.nightBlockEnabled ? "bg-[#059669]" : "bg-slate-300"}"
          >
            <span class="absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${db.nightBlockEnabled ? "left-8" : "left-1"}"></span>
          </button>
        </section>
      </main>
    `;
  }

  function renderLink() {
    const db = SafePulse.getDB();
    return `
      ${renderTopBar("Vinculación consentida", "Código temporal de un solo uso aprobado por el estudiante")}
      <main class="mx-auto w-full max-w-[820px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1]">Privacidad por diseño</span>
              <h2 class="mt-2 text-[21px] font-extrabold text-slate-800">Código temporal de vinculación familiar</h2>
            </div>
            <span class="rounded-full px-3 py-1 text-[12px] font-bold ${db.linkAccepted ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
              ${db.linkAccepted ? "Vínculo activo ✓" : "Esperando aceptación"}
            </span>
          </div>

          <p class="mt-2 text-[14px] leading-relaxed text-slate-600">
            Comparte este código con tu hijo/a para que lo acepte desde su sección <strong>Perfil anónimo</strong>. En cualquier momento puede revocar el acceso.
          </p>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-emerald-200 bg-[#d1fae5]/70 p-5">
            <div>
              <span class="text-[12px] font-semibold text-slate-600">Código activo</span>
              <strong class="mt-1 block text-[32px] font-extrabold tracking-[0.08em] text-slate-800">${esc(db.linkCode)}</strong>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                onclick="SafePulse.copyText('${esc(db.linkCode)}', 'Código de vinculación copiado')"
                class="h-11 rounded-xl bg-white px-4 text-[13px] font-bold text-[#047857] shadow-sm hover:bg-slate-50"
              >
                Copiar código
              </button>
              <button
                type="button"
                onclick="GuardianApp.renewCode()"
                class="h-11 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white hover:bg-emerald-700"
              >
                Generar nuevo código
              </button>
            </div>
          </div>

          <div class="mt-6 rounded-2xl bg-slate-50 p-4 text-[13px] text-slate-600">
            <h3 class="font-bold text-slate-800">¿Qué se comparte y qué permanece privado?</h3>
            <ul class="mt-2 space-y-1.5">
              <li>• <strong>Se comparte:</strong> Tendencia semanal agregada de ánimo y alertas SOS de emergencia.</li>
              <li>• <strong>Nunca se comparte:</strong> Relatos de reportes anónimos, mensajes con psicología ni contactos personales.</li>
            </ul>
          </div>
        </section>
      </main>
    `;
  }

  function renderCases() {
    const db = SafePulse.getDB();
    const signed = db.signedAgreements || [];
    const meeting = db.guardianMeeting;

    if (!state.casesUnlocked) {
      return `
        ${renderTopBar("Expediente y actas", "Área protegida con verificación de identidad")}
        <main class="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center p-5 pb-28">
          <section class="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e0f2fe] text-[#0369a1]">
              ${SafePulse.svg("lock", 28)}
            </span>
            <h2 class="mt-4 text-[21px] font-extrabold text-slate-800">Verificación de seguridad</h2>
            <p class="mt-1.5 text-[13px] text-slate-500">
              Ingresa tu PIN familiar de 4 dígitos (demo: <strong>2026</strong>) o valida con biometría para revisar las actas firmadas.
            </p>
            <form onsubmit="event.preventDefault(); GuardianApp.unlockCases();" class="mt-5 space-y-3">
              <input
                id="sp-guardian-pin"
                type="password"
                inputmode="numeric"
                maxlength="6"
                value="${esc(state.pinInput)}"
                oninput="GuardianApp.setPinInput(this.value)"
                placeholder="PIN (ej. 2026)"
                aria-label="PIN de seguridad familiar"
                class="h-12 w-full rounded-xl border border-slate-200 text-center text-[18px] font-extrabold tracking-[0.2em] outline-none focus:border-[#059669]"
              />
              ${state.pinError ? `<p class="text-[12px] font-bold text-rose-600">${esc(state.pinError)}</p>` : ""}
              <button
                type="submit"
                class="h-11 w-full rounded-xl bg-[#059669] text-[13px] font-bold text-white hover:bg-emerald-700"
              >
                Desbloquear expediente
              </button>
              <button
                type="button"
                onclick="GuardianApp.unlockBiometric()"
                class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-[13px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">fingerprint</span>
                Verificar con huella / rostro
              </button>
            </form>
          </section>
        </main>
      `;
    }

    return `
      ${renderTopBar("Expediente y actas", "Acuerdos de convivencia y citas programadas con tutoría")}
      <main class="mx-auto w-full max-w-[960px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="text-[13px] font-semibold text-[#047857]">Sesión verificada · Actas firmadas inmutables</p>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onclick="window.print()"
              class="flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-700 hover:bg-slate-50"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">print</span>
              Imprimir actas
            </button>
            <button
              type="button"
              onclick="GuardianApp.openMeetingModal(true)"
              class="h-11 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white hover:bg-emerald-700"
            >
              Solicitar reunión con tutoría
            </button>
            <button
              type="button"
              onclick="GuardianApp.lockCases()"
              class="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-bold text-slate-600 hover:bg-slate-50"
            >
              Bloquear
            </button>
          </div>
        </div>

        ${meeting ? `
          <section class="rounded-2xl border border-emerald-200 bg-[#d1fae5] p-4 text-[13px]">
            <p class="font-extrabold text-[#047857]">Reunión solicitada con el equipo de convivencia</p>
            <p class="mt-1 text-slate-700">Fecha: <strong>${esc(meeting.date)}</strong> · Hora: <strong>${esc(meeting.time)}</strong> · Estado: ${esc(meeting.status)}</p>
          </section>
        ` : ""}

        <div class="space-y-4">
          ${AGREEMENTS.map((ag) => {
            const isSigned = signed.includes(ag.id);
            return `
              <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span class="text-[11px] font-bold uppercase text-slate-400">${esc(ag.id)} · ${esc(ag.date)}</span>
                    <h2 class="mt-1 text-[17px] font-bold text-slate-800">${esc(ag.title)}</h2>
                  </div>
                  <span class="rounded-full px-3 py-1 text-[11px] font-bold ${isSigned ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
                    ${isSigned ? "Firmado digitalmente · Inmutable ✓" : "Pendiente de firma"}
                  </span>
                </div>
                <p class="mt-2 text-[13px] leading-relaxed text-slate-600">${esc(ag.summary)}</p>
                ${!isSigned ? `
                  <button
                    type="button"
                    onclick="GuardianApp.signAgreement('${esc(ag.id)}')"
                    class="mt-4 h-11 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
                  >
                    Firmar conformidad digital
                  </button>
                ` : `
                  <p class="mt-3 text-[11px] font-semibold text-slate-500">
                    Registro bloqueado contra alteraciones posteriores tras la conformidad digital.
                  </p>
                `}
              </article>
            `;
          }).join("")}
        </div>

        ${state.meetingModalOpen ? `
          <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
            <section role="dialog" aria-label="Solicitar reunión con tutoría" class="w-full max-w-[420px] rounded-3xl bg-white p-6 shadow-2xl">
              <h2 class="text-[19px] font-extrabold text-slate-800">Agendar reunión de acompañamiento</h2>
              <p class="mt-1 text-[13px] text-slate-500">Selecciona fecha y horario preferido con el docente tutor.</p>
              <div class="mt-4 space-y-3">
                <label class="block text-[13px] font-bold">
                  Fecha
                  <input
                    type="date"
                    value="${esc(state.meetingDate)}"
                    onchange="GuardianApp.setMeetingField('meetingDate', this.value)"
                    class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
                <label class="block text-[13px] font-bold">
                  Hora
                  <input
                    type="time"
                    value="${esc(state.meetingTime)}"
                    onchange="GuardianApp.setMeetingField('meetingTime', this.value)"
                    class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3"
                  />
                </label>
              </div>
              <div class="mt-5 flex gap-2">
                <button type="button" onclick="GuardianApp.openMeetingModal(false)" class="h-11 flex-1 rounded-xl border border-slate-200 text-[13px] font-bold">
                  Cancelar
                </button>
                <button type="button" onclick="GuardianApp.confirmMeeting()" class="h-11 flex-1 rounded-xl bg-[#059669] text-[13px] font-bold text-white">
                  Confirmar cita
                </button>
              </div>
            </section>
          </div>
        ` : ""}
      </main>
    `;
  }

  function renderMessages() {
    const db = SafePulse.getDB();
    const messages = db.guardianMessages || [];

    return `
      ${renderTopBar("Mensajes con tutoría", "Canal directo con Prof. Diego Morales")}
      <main class="mx-auto flex w-full max-w-[840px] flex-1 flex-col p-4 pb-28 sm:p-6 lg:p-8">
        <section class="flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div id="sp-guardian-chat-log" class="flex-1 space-y-3 overflow-y-auto p-5">
            ${messages.map((m) => `
              <div class="flex flex-col ${m.author === "guardian" ? "items-end" : "items-start"}">
                <div class="max-w-[82%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${m.author === "guardian" ? "bg-[#059669] text-white" : "bg-slate-100 text-slate-700"}">
                  ${esc(m.text)}
                </div>
                <span class="mt-1 text-[11px] text-slate-400">
                  ${m.author === "guardian" ? "Tú" : "Docente Tutor"} · ${esc(m.date)} · ${esc(m.time)}
                </span>
              </div>
            `).join("")}
          </div>

          <form
            onsubmit="event.preventDefault(); GuardianApp.sendMessage();"
            class="flex items-center gap-2 border-t border-slate-200 p-3"
          >
            <input
              id="sp-guardian-msg"
              type="text"
              value="${esc(state.messageInput)}"
              oninput="GuardianApp.setMessageInput(this.value)"
              placeholder="Escribe un mensaje al docente tutor..."
              aria-label="Escribe un mensaje al docente tutor"
              class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 text-[13px] outline-none focus:border-[#059669]"
            />
            <button
              type="submit"
              class="flex h-11 items-center gap-2 rounded-xl bg-[#059669] px-4 text-[13px] font-bold text-white hover:bg-emerald-700"
            >
              ${SafePulse.svg("send", 18)}
              Enviar
            </button>
          </form>
        </section>
      </main>
    `;
  }

  function renderGuides() {
    return `
      ${renderTopBar("Guías y bienestar familiar", "Recursos prácticos de acompañamiento respetuoso")}
      <main class="mx-auto w-full max-w-[960px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        <div class="grid gap-4 md:grid-cols-3">
          ${GUIDES.map((g) => `
            <article class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <span class="inline-block rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
                  ${esc(g.tag)}
                </span>
                <h2 class="mt-3 text-[16px] font-bold text-slate-800">${esc(g.title)}</h2>
                <p class="mt-2 text-[13px] leading-relaxed text-slate-600">${esc(g.summary)}</p>
              </div>
              <button
                type="button"
                onclick="SafePulse.copyText('${esc(g.title)}: ${esc(g.summary)}', 'Resumen de guía copiado')"
                class="mt-4 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 text-[12px] font-bold text-slate-700 hover:bg-slate-100"
              >
                Copiar ficha práctica
              </button>
            </article>
          `).join("")}
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Canales oficiales de orientación">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-[16px] font-bold text-slate-800">Canales oficiales de orientación (24/7 gratuito)</h2>
              <p class="mt-0.5 text-[12px] text-slate-500">Líneas confidenciales de apoyo psicológico y protección escolar.</p>
            </div>
            <span class="material-symbols-rounded text-[#047857]" aria-hidden="true">support_agent</span>
          </div>
          <div class="mt-3 grid gap-2.5 sm:grid-cols-3">
            <a href="tel:100" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-300">
              <span class="text-[13px] font-extrabold text-[#0369a1]">Línea 100 · MIMP</span>
              <span class="text-[11px] text-slate-500">Orientación familiar 24/7</span>
            </a>
            <a href="tel:080076888" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-300">
              <span class="text-[13px] font-extrabold text-[#047857]">SíseVe · 0800-76888</span>
              <span class="text-[11px] text-slate-500">Convivencia escolar MINEDU</span>
            </a>
            <a href="tel:113" class="flex min-h-11 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-300">
              <span class="text-[13px] font-extrabold text-slate-800">Línea 113 · Opción 5</span>
              <span class="text-[11px] text-slate-500">Salud mental MINSA</span>
            </a>
          </div>
        </section>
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
      if (state.view === "link") bodyHTML = renderLink();
      else if (state.view === "cases") bodyHTML = renderCases();
      else if (state.view === "messages") bodyHTML = renderMessages();
      else if (state.view === "guides") bodyHTML = renderGuides();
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

    const chatLog = document.getElementById("sp-guardian-chat-log");
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;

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

  window.GuardianApp = {
    applyPendingSync() {
      state.pendingExternalSync = false;
      render();
    },
    setLoginField(field, val) {
      state[field] = val;
      state.loginError = "";
    },
    demoLogin(roleType) {
      if (roleType === "father") {
        SafePulse.setSession("guardian", GUARDIAN_ACCOUNTS["roberto.mendez@familia.pe"]);
        SafePulse.showToast("Sesión iniciada como Padre");
      } else {
        SafePulse.setSession("guardian", GUARDIAN_ACCOUNTS["carolina.mendez@familia.pe"]);
        SafePulse.showToast("Sesión iniciada como Madre");
      }
      state.view = "home";
      render();
    },
    submitLogin() {
      const email = state.loginEmail.trim().toLowerCase();
      if (!email || !state.loginPassword.trim()) {
        state.loginError = "Ingresa tu correo familiar y contraseña.";
        render();
        return;
      }
      const account = GUARDIAN_ACCOUNTS[email];
      if (!account) {
        state.loginError = "Correo familiar no registrado en la demo.";
        render();
        return;
      }
      if (state.loginPassword !== DEMO_PASSWORD) {
        state.loginError = "Contraseña incorrecta.";
        render();
        return;
      }
      SafePulse.setSession("guardian", account);
      state.view = "home";
      SafePulse.showToast(`Bienvenido/a, ${account.name}`);
      render();
    },
    logout() {
      state.sidebarOpen = false;
      state.casesUnlocked = false;
      state.pendingExternalSync = false;
      state.view = "home";
      clearGuardianSession();
      SafePulse.showToast("Sesión familiar cerrada");
      render();
    },
    toggleSidebar() {
      state.sidebarOpen = !state.sidebarOpen;
      render();
    },
    navigate(v) {
      state.sidebarOpen = false;
      state.view = v;
      render();
    },
    acknowledgeSos() {
      SafePulse.setSosState(false, { source: "guardian" });
      SafePulse.showToast("Alerta SOS marcada como atendida");
      render();
    },
    confirmCitation() {
      const db = SafePulse.getDB();
      if (db.guardianCitation) {
        db.guardianCitation.confirmed = true;
        const reportId = db.guardianCitation.reportId;
        const guardianName = (getSession() && getSession().name) || "Apoderado";
        const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
        SafePulse.saveDB(db, { source: "guardian" });
        if (reportId && typeof SafePulse.updateReport === "function") {
          SafePulse.updateReport(reportId, (r) => ({
            audit: [
              { time: timeStr, text: `Asistencia a citación confirmada por apoderado (${guardianName})` },
              ...(r.audit || [])
            ]
          }), { source: "guardian" });
        }
        SafePulse.showToast("Asistencia a citación confirmada");
        render();
      }
    },
    toggleNightBlock() {
      const db = SafePulse.getDB();
      db.nightBlockEnabled = !db.nightBlockEnabled;
      SafePulse.saveDB(db, { source: "guardian" });
      SafePulse.showToast(db.nightBlockEnabled ? "Recordatorio nocturno activado (22:00 h)" : "Recordatorio nocturno desactivado");
      render();
    },
    renewCode() {
      const code = SafePulse.generateLinkCode({ source: "guardian" });
      SafePulse.showToast(`Nuevo código generado: ${code}`);
      render();
    },
    setPinInput(val) {
      state.pinInput = val;
      state.pinError = "";
    },
    unlockCases() {
      if (state.pinInput.trim() === "2026" || state.pinInput.trim() === "1234") {
        state.casesUnlocked = true;
        state.pinInput = "";
        state.pinError = "";
        SafePulse.showToast("Expediente desbloqueado");
        render();
      } else {
        state.pinError = "PIN incorrecto. Usa 2026 para la demo.";
        render();
      }
    },
    unlockBiometric() {
      state.casesUnlocked = true;
      state.pinInput = "";
      state.pinError = "";
      SafePulse.showToast("Identidad verificada con biometría");
      render();
    },
    lockCases() {
      state.casesUnlocked = false;
      render();
    },
    signAgreement(id) {
      const db = SafePulse.getDB();
      if (!db.signedAgreements.includes(id)) {
        db.signedAgreements.push(id);
        SafePulse.saveDB(db, { source: "guardian" });
        SafePulse.showToast(`Acta ${id} firmada digitalmente e inmutable`);
        render();
      }
    },
    openMeetingModal(open) {
      state.meetingModalOpen = Boolean(open);
      render();
    },
    setMeetingField(field, val) {
      state[field] = val;
    },
    confirmMeeting() {
      const db = SafePulse.getDB();
      db.guardianMeeting = {
        date: state.meetingDate,
        time: state.meetingTime,
        status: "Confirmada con tutoría"
      };
      SafePulse.saveDB(db, { source: "guardian" });
      state.meetingModalOpen = false;
      SafePulse.showToast("Reunión agendada con éxito");
      render();
    },
    setMessageInput(val) {
      state.messageInput = val;
    },
    sendMessage() {
      const text = state.messageInput.trim();
      if (!text) return;
      const db = SafePulse.getDB();
      const now = new Date();
      db.guardianMessages.push({
        id: Date.now(),
        author: "guardian",
        text,
        date: "Hoy",
        time: now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
        read: true
      });
      SafePulse.saveDB(db, { source: "guardian" });
      state.messageInput = "";
      render();
    }
  };

  render();
})();