(function () {
  const root = document.getElementById("staff-root");
  const esc = SafePulse.escapeHTML;

  function getSession() {
    return SafePulse.getSession("staff");
  }

  function clearStaffSession() {
    if (typeof SafePulse.clearSession === "function") {
      SafePulse.clearSession("staff");
    } else {
      try {
        const raw = window.localStorage.getItem("safepulse_sessions_v1");
        const sessions = raw ? JSON.parse(raw) : {};
        delete sessions.staff;
        window.localStorage.setItem("safepulse_sessions_v1", JSON.stringify(sessions));
      } catch {}
    }
  }

  const DEMO_PASSWORD = "safepulse2026";
  const STAFF_ACCOUNTS = {
    "valeria.torres@colegio.edu.pe": { name: "Dra. Valeria Torres", role: "Psicología Escolar · C.Ps.P. 41890" },
    "diego.morales@colegio.edu.pe": { name: "Prof. Diego Morales", role: "Docente Tutor · 3.º Secundaria" }
  };
  const DEFAULT_COORD_TASKS = [
    {
      id: "CT-01",
      grade: "3.º Sec. · Sección B",
      teacher: "Prof. Diego Morales",
      action: "Taller de convivencia digital y empatía entre pares (sin exposición de casos)",
      status: "En curso"
    },
    {
      id: "CT-02",
      grade: "2.º Sec. · Sección A",
      teacher: "Prof. Elena Ríos",
      action: "Dinámica grupal de prevención de exclusión en grupos de mensajería",
      status: "Completado"
    }
  ];

  const GRADE_METRICS = [
    { id: "1sec", grade: "1.º Secundaria", ageRange: "12–13 años", reports: 5, active: 1, mainType: "Insultos o burlas en redes", risk: "Medio" },
    { id: "2sec", grade: "2.º Secundaria", ageRange: "13–14 años", reports: 8, active: 2, mainType: "Exclusión en grupos digitales", risk: "Medio" },
    { id: "3sec", grade: "3.º Secundaria", ageRange: "14–15 años", reports: 12, active: 3, mainType: "Ciberacoso por mensajería", risk: "Alto" },
    { id: "4sec", grade: "4.º–5.º Secundaria", ageRange: "15–17 años", reports: 6, active: 1, mainType: "Difusión no consentida de imágenes", risk: "Medio" }
  ];

  const state = {
    loginEmail: "valeria.torres@colegio.edu.pe",
    loginPassword: "",
    loginError: "",
    view: "inbox",
    sidebarOpen: false,
    filter: "Todos",
    search: "",
    selectedId: "SP-2041",
    evidenceModalOpen: false,
    evidenceZoom: 100,
    replyInput: "",
    notesDraft: "",
    notesDirtyId: null,
    referralTarget: "DEMUNA Distrital",
    citationDate: "2026-12-03 · 16:30",
    gradeFilter: "all",
    coordGrade: "3.º Sec. · Sección B",
    coordTeacher: "Prof. Diego Morales",
    coordAction: "",
    pendingExternalSync: false
  };

  function isUserEditingText() {
    const el = document.activeElement;
    if (!el || !SafePulse.isTextSelectableInput(el)) return false;
    if (el.id === "sp-staff-notes" && state.notesDirtyId === state.selectedId) return true;
    return String(el.value || "").trim().length > 0;
  }

  function getReports() {
    return SafePulse.getDB().reports || [];
  }

  function getCoordTasks() {
    const db = SafePulse.getDB();
    return Array.isArray(db.teacherTasks) && db.teacherTasks.length ? db.teacherTasks : DEFAULT_COORD_TASKS;
  }

  function getSelectedReport() {
    const reports = getReports();
    return reports.find((r) => r.id === state.selectedId) || reports[0] || null;
  }

  function syncFromDB(e) {
    if (e && e.detail && e.detail.source === "staff") return;
    if (isUserEditingText()) {
      state.pendingExternalSync = true;
      return;
    }
    state.pendingExternalSync = false;
    render();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1" || e.key === "safepulse_sessions_v1") syncFromDB();
  });
  window.addEventListener("safepulse-db-updated", syncFromDB);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.evidenceModalOpen) {
        state.evidenceModalOpen = false;
        render();
      } else if (state.sidebarOpen) {
        state.sidebarOpen = false;
        render();
      }
    }
  });

  function isImageDataOrUrl(url) {
    const s = String(url || "").trim();
    if (!s) return false;
    return /^data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)/i.test(s) || /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(s);
  }

  function renderLogin() {
    return `
      <div class="flex min-h-screen flex-col bg-[#f8fafc] text-slate-700">
        <header class="border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
          <div class="mx-auto flex max-w-[1040px] items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#334155] text-white">
                ${SafePulse.svg("shield", 22)}
              </span>
              <div>
                <span class="block text-[19px] font-extrabold leading-none text-slate-800">SafePulse</span>
                <span class="mt-0.5 block text-[11px] font-semibold text-slate-500">Convivencia y Psicología Escolar</span>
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
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-[#334155]">
              <span class="material-symbols-rounded text-[28px]" aria-hidden="true">psychology</span>
            </span>
            <h1 class="mt-4 text-[24px] font-extrabold tracking-[-0.02em] text-slate-800">
              Acceso Institucional
            </h1>
            <p class="mt-1.5 text-[13px] leading-relaxed text-slate-500">
              Panel confidencial de triaje por PIN, visor seguro de evidencias sin descarga, coordinación docente y métricas preventivas.
            </p>

            <div class="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onclick="StaffApp.demoLogin('psychologist')"
                class="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#334155] px-3 text-[12px] font-bold text-white shadow-sm hover:bg-slate-800"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">bolt</span>
                Demo Psicóloga
              </button>
              <button
                type="button"
                onclick="StaffApp.demoLogin('tutor')"
                class="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 text-[12px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">school</span>
                Demo Tutor
              </button>
            </div>

            <div class="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span class="h-px flex-1 bg-slate-200"></span>
              o correo institucional
              <span class="h-px flex-1 bg-slate-200"></span>
            </div>

            <form novalidate onsubmit="event.preventDefault(); StaffApp.submitLogin();" class="space-y-4">
              <div>
                <label for="sp-staff-email" class="block text-[13px] font-bold text-slate-700">Correo institucional</label>
                <input
                  id="sp-staff-email"
                  type="email"
                  value="${esc(state.loginEmail)}"
                  oninput="StaffApp.setLoginField('loginEmail', this.value)"
                  class="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#0369a1]"
                />
              </div>
              <div>
                <label for="sp-staff-pass" class="block text-[13px] font-bold text-slate-700">Contraseña</label>
                <input
                  id="sp-staff-pass"
                  type="password"
                  placeholder="••••••••"
                  value="${esc(state.loginPassword)}"
                  oninput="StaffApp.setLoginField('loginPassword', this.value)"
                  class="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-[14px] outline-none focus:border-[#0369a1]"
                />
              </div>
              <div class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[12px] text-slate-600">
                <span class="flex items-center gap-1.5 font-medium">
                  <span class="material-symbols-rounded text-[17px] text-[#0369a1]" aria-hidden="true">key</span>
                  Clave demo:
                </span>
                <div class="flex items-center gap-2">
                  <code class="rounded-md bg-white px-2.5 py-1 font-mono text-[12px] font-extrabold text-slate-800 ring-1 ring-slate-200">${DEMO_PASSWORD}</code>
                  <button
                    type="button"
                    onclick="SafePulse.copyText('${DEMO_PASSWORD}', 'Clave institucional copiada')"
                    class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0369a1] hover:bg-slate-100"
                  >
                    Copiar
                  </button>
                </div>
              </div>
              ${state.loginError ? `<p role="alert" class="text-[12px] font-bold text-rose-600">${esc(state.loginError)}</p>` : ""}
              <button
                type="submit"
                class="mt-1 h-11 w-full rounded-xl bg-[#0369a1] text-[13px] font-bold text-white hover:bg-sky-900"
              >
                Iniciar sesión institucional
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
            onclick="StaffApp.toggleSidebar()"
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
          ${SafePulse.renderLogoutButton("StaffApp.logout()", "sp-tip-end")}
        </div>
      </header>
    `;
  }

  function renderSidebar() {
    const session = getSession() || {
      name: "Dra. Valeria Torres",
      role: "Psicología Escolar · C.Ps.P. 41890"
    };
    const reports = getReports();
    const pendingCount = reports.filter((r) => r.status === "Pendiente").length;
    const nav = [
      { id: "inbox", label: "Buzón de alertas", icon: "inbox", badge: pendingCount > 0 ? String(pendingCount) : "" },
      { id: "coordination", label: "Coordinación docente", icon: "calendar" },
      { id: "metrics", label: "Métricas preventivas", icon: "chart" }
    ];

    return `
      ${state.sidebarOpen ? `<div onclick="StaffApp.toggleSidebar()" class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"></div>` : ""}
      <aside
        aria-label="Navegación psicólogo"
        class="fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${state.sidebarOpen ? "translate-x-0" : "-translate-x-full"}"
      >
        <div class="flex h-[72px] items-center justify-between border-b border-slate-200 px-5">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#334155] text-white">
              ${SafePulse.svg("shield", 22)}
            </span>
            <div>
              <span class="block text-[18px] font-extrabold leading-none text-slate-800">SafePulse</span>
              <span class="mt-0.5 block text-[11px] font-semibold text-slate-500">Convivencia y Psicología</span>
            </div>
          </div>
          <button
            type="button"
            onclick="StaffApp.toggleSidebar()"
            aria-label="Cerrar menú lateral"
            class="grid h-10 w-10 place-items-center rounded-lg text-slate-500 lg:hidden"
          >
            <span class="material-symbols-rounded" aria-hidden="true">close</span>
          </button>
        </div>

        <div class="border-b border-slate-100 p-4">
          <div class="rounded-2xl bg-slate-50 p-3.5">
            <p class="text-[12px] font-bold text-slate-500">Especialista en turno</p>
            <p class="mt-0.5 text-[15px] font-extrabold text-slate-800">${esc(session.name)}</p>
            <p class="mt-1 text-[12px] font-medium text-slate-500">${esc(session.role || "Psicología Escolar · C.Ps.P. 41890")}</p>
          </div>
        </div>

        <nav class="flex-1 space-y-1.5 overflow-y-auto p-3">
          ${nav.map((item) => {
            const active = state.view === item.id;
            return `
              <button
                type="button"
                ${active ? 'aria-current="page"' : ""}
                onclick="StaffApp.setView('${item.id}')"
                class="flex h-12 w-full items-center gap-3 rounded-xl px-3.5 text-left text-[14px] font-bold transition-colors ${active ? "bg-[#e0f2fe] text-[#0369a1]" : "text-slate-600 hover:bg-slate-50"}"
              >
                ${SafePulse.svg(item.icon, 20, active ? "text-[#0369a1]" : "text-slate-400")}
                <span class="min-w-0 flex-1 truncate">${item.label}</span>
                ${item.badge ? `<span class="rounded-full bg-amber-600 px-2 py-0.5 text-[11px] font-extrabold text-white">${esc(item.badge)}</span>` : ""}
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
            onclick="StaffApp.logout()"
            class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-[13px] font-bold text-rose-700 hover:bg-rose-100"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>
    `;
  }

  function severityBadge(sev) {
    if (sev === "Alta") return "bg-[#fee2e2] text-[#b91c1c]";
    if (sev === "Media") return "bg-amber-100 text-amber-800";
    return "bg-slate-100 text-slate-700";
  }

  function statusBadge(st) {
    if (st === "Atendido") return "bg-[#d1fae5] text-[#047857]";
    if (st === "En revisión") return "bg-[#e0f2fe] text-[#0369a1]";
    if (st === "Falso positivo") return "bg-slate-200 text-slate-700";
    return "bg-amber-100 text-amber-800";
  }

  function renderNonImageEvidenceNotice(rep, reasonText) {
    return `
      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left">
        <div class="flex items-center gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800">
            <span class="material-symbols-rounded text-[24px]" aria-hidden="true">description</span>
          </span>
          <div>
            <p class="text-[14px] font-bold text-slate-800">${esc(rep.fileName || "Archivo adjunto")}</p>
            <p class="text-[12px] text-slate-600">${esc(reasonText)}</p>
          </div>
        </div>
        <p class="mt-3 rounded-xl bg-white p-3 text-[12px] leading-relaxed text-slate-600 ring-1 ring-slate-200">
          Por protocolo de seguridad y protección de datos, los archivos que no son imágenes (como PDF o video) o cuya vista previa de imagen no está disponible no se previsualizan como conversación simulada ni se descargan desde este visor.
        </p>
      </div>
    `;
  }

  function renderEvidenceModal(rep) {
    if (!state.evidenceModalOpen || !rep) return "";
    const session = getSession() || { name: "Dra. Valeria Torres" };
    const hasPreviewableImage = isImageDataOrUrl(rep.evidenceUrl);

    return `
      <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <section
          role="dialog"
          aria-label="Visor seguro de evidencia sin metadatos EXIF"
          class="flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        >
          <header class="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 class="text-[17px] font-extrabold text-slate-800">Visor seguro · ${esc(rep.fileName || "evidencia_adjunta")}</h2>
              <p class="text-[12px] text-[#047857]">Metadatos EXIF eliminados · Descarga bloqueada por protocolo</p>
            </div>
            <button
              type="button"
              onclick="StaffApp.toggleEvidenceModal(false)"
              aria-label="Cerrar visor"
              class="grid h-10 w-10 place-items-center rounded-full text-slate-500 hover:bg-slate-100"
            >
              <span class="material-symbols-rounded" aria-hidden="true">close</span>
            </button>
          </header>

          <div
            oncontextmenu="return false;"
            class="flex flex-1 flex-col items-center justify-center overflow-auto bg-slate-100 p-6 select-none"
          >
            <div
              style="transform: scale(${state.evidenceZoom / 100}); transform-origin: center;"
              class="w-full max-w-[440px] rounded-2xl border border-slate-300 bg-white p-5 shadow-md transition-transform"
            >
              ${hasPreviewableImage ? `
                <div data-evidence-img-wrap>
                  <img
                    src="${esc(rep.evidenceUrl)}"
                    alt="Evidencia adjunta saneada del reporte ${esc(rep.id)}"
                    draggable="false"
                    oncontextmenu="return false;"
                    onerror="const w=this.closest('[data-evidence-img-wrap]'); if(w){ w.classList.add('hidden'); if(w.nextElementSibling) w.nextElementSibling.classList.remove('hidden'); }"
                    class="max-h-[340px] w-full select-none rounded-xl border border-slate-200 object-contain"
                  />
                </div>
                <div class="hidden">
                  ${renderNonImageEvidenceNotice(rep, "No se pudo cargar la vista previa de imagen en este dispositivo.")}
                </div>
              ` : renderNonImageEvidenceNotice(rep, "Adjunto no compatible con vista previa de imagen (p. ej. PDF, video o sin vista previa en memoria).")}
              <p class="mt-4 border-t border-slate-100 pt-2 text-[11px] text-slate-400">
                Marca de agua institucional: ${esc(session.name)} · PIN ${esc(rep.id)} · Acceso auditado
              </p>
            </div>
          </div>

          <footer class="flex items-center justify-between border-t border-slate-200 px-5 py-3">
            <div class="flex items-center gap-2">
              <button
                type="button"
                onclick="StaffApp.adjustZoom(-15)"
                class="h-10 rounded-xl border border-slate-200 px-3 text-[13px] font-bold"
              >
                − Zoom
              </button>
              <span class="text-[13px] font-bold text-slate-600">${state.evidenceZoom}%</span>
              <button
                type="button"
                onclick="StaffApp.adjustZoom(15)"
                class="h-10 rounded-xl border border-slate-200 px-3 text-[13px] font-bold"
              >
                + Zoom
              </button>
            </div>
            <button
              type="button"
              onclick="StaffApp.toggleEvidenceModal(false)"
              class="h-10 rounded-xl bg-[#334155] px-4 text-[13px] font-bold text-white"
            >
              Cerrar visor
            </button>
          </footer>
        </section>
      </div>
    `;
  }

  function renderInbox() {
    const all = getReports();
    const filtered = all.filter((r) => {
      const matchFilter =
        state.filter === "Todos" ||
        r.status === state.filter ||
        r.severity === state.filter;
      const q = state.search.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    const selected = getSelectedReport();
    if (selected && state.notesDirtyId !== selected.id) {
      state.notesDraft = selected.notes || "";
      state.notesDirtyId = selected.id;
    }

    const showEmotionalAlert = selected && (selected.featured === "Atención Emocional" || selected.severity === "Alta");

    return `
      ${renderTopBar("Buzón de alertas anonimizadas", "Triaje prioritario · Seguimiento por PIN sin exposición de identidad")}
      ${renderEvidenceModal(selected)}
      <main class="mx-auto w-full max-w-[1280px] p-4 pb-28 sm:p-6 lg:p-8">
        ${state.pendingExternalSync ? `
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-[#e0f2fe] px-4 py-2.5 text-[12px] text-[#0369a1]">
            <span>Hay actualizaciones recientes en el registro mientras editas un campo de texto.</span>
            <button
              type="button"
              onclick="StaffApp.applyPendingSync()"
              class="h-8 rounded-lg bg-[#0369a1] px-3 text-[11px] font-bold text-white"
            >
              Actualizar vista ahora
            </button>
          </div>
        ` : ""}
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            ${["Todos", "Pendiente", "En revisión", "Atendido", "Alta", "Falso positivo"].map((tab) => `
              <button
                type="button"
                onclick="StaffApp.setFilter('${tab}')"
                class="h-10 rounded-xl px-3.5 text-[13px] font-bold transition-colors ${state.filter === tab ? "bg-[#0369a1] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}"
              >
                ${tab}
              </button>
            `).join("")}
          </div>

          <div class="relative w-full sm:w-[290px]">
            <input
              id="sp-staff-search"
              type="search"
              value="${esc(state.search)}"
              oninput="StaffApp.setSearch(this.value)"
              placeholder="Buscar por PIN o tipo..."
              aria-label="Buscar reporte por PIN o tipo"
              class="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-[13px] outline-none focus:border-[#0369a1]"
            />
            <span class="pointer-events-none absolute left-3 top-3 text-slate-400">
              ${SafePulse.svg("search", 18)}
            </span>
          </div>
        </div>

        <div class="grid gap-5 lg:grid-cols-[380px_1fr]">
          <section class="space-y-3" aria-label="Lista de reportes">
            ${filtered.length === 0 ? `
              <div class="rounded-2xl border border-slate-200 bg-white p-6 text-center text-[13px] text-slate-500">
                No hay reportes que coincidan con el filtro actual.
              </div>
            ` : filtered.map((rep) => {
              const isSel = selected && selected.id === rep.id;
              return `
                <button
                  type="button"
                  onclick="StaffApp.selectReport('${esc(rep.id)}')"
                  class="w-full rounded-2xl border p-4 text-left transition-all ${isSel ? "border-[#0369a1] bg-sky-50/50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"}"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[13px] font-extrabold text-slate-800">${esc(rep.id)}</span>
                    <div class="flex items-center gap-1.5">
                      <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${severityBadge(rep.severity)}">
                        ${esc(rep.severity)}
                      </span>
                      <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(rep.status)}">
                        ${esc(rep.status)}
                      </span>
                    </div>
                  </div>
                  <h2 class="mt-2 text-[15px] font-bold text-slate-800">${esc(rep.type)}</h2>
                  <p class="mt-1 line-clamp-2 text-[13px] text-slate-500">${esc(rep.description)}</p>
                  <div class="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>${esc(SafePulse.formatRelativeTime(rep.createdAt))}</span>
                    ${rep.featured ? `<span class="font-bold text-[#0369a1]">${esc(rep.featured)}</span>` : ""}
                  </div>
                </button>
              `;
            }).join("")}
          </section>

          ${selected ? `
            <section class="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              ${showEmotionalAlert ? `
                <div role="alert" class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-[#fee2e2] px-4 py-3 text-[13px] text-[#b91c1c]">
                  <div class="flex items-center gap-2.5">
                    <span class="material-symbols-rounded text-[22px]" aria-hidden="true">favorite</span>
                    <span><strong>Alerta de contención emocional:</strong> Se recomienda brindar primera respuesta empática prioritaria.</span>
                  </div>
                </div>
              ` : ""}

              <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-[13px] font-extrabold text-slate-800">
                      PIN ${esc(selected.id)}
                    </span>
                    <span class="rounded-full px-3 py-1 text-[12px] font-bold ${severityBadge(selected.severity)}">
                      Severidad ${esc(selected.severity)}
                    </span>
                    <span class="rounded-full px-3 py-1 text-[12px] font-bold ${statusBadge(selected.status)}">
                      ${esc(selected.status)}
                    </span>
                  </div>
                  <h2 class="mt-2 text-[20px] font-extrabold text-slate-800">${esc(selected.type)}</h2>
                  <p class="mt-0.5 text-[12px] text-slate-500">
                    Remitente: ${selected.anonymous ? "Anónimo (Alias protegido)" : "Identificado"} · Recibido ${esc(SafePulse.formatRelativeTime(selected.createdAt))}
                  </p>
                </div>

                <div class="flex flex-wrap gap-2">
                  <select
                    aria-label="Cambiar severidad"
                    onchange="StaffApp.changeSeverity('${esc(selected.id)}', this.value)"
                    class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold"
                  >
                    ${["Alta", "Media", "Baja"].map((s) => `<option ${selected.severity === s ? "selected" : ""}>${s}</option>`).join("")}
                  </select>
                  <select
                    aria-label="Cambiar estado"
                    onchange="StaffApp.changeStatus('${esc(selected.id)}', this.value)"
                    class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold"
                  >
                    ${["Pendiente", "En revisión", "Atendido", "Falso positivo"].map((st) => `<option ${selected.status === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </div>
              </div>

              <div>
                <h3 class="text-[14px] font-bold text-slate-700">Relato del incidente</h3>
                <p class="mt-2 rounded-xl bg-slate-50 p-4 text-[14px] leading-relaxed text-slate-700">
                  ${esc(selected.description)}
                </p>
              </div>

              ${selected.fileName ? `
                <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-[#e0f2fe] p-4">
                  <div class="flex items-center gap-3">
                    <span class="material-symbols-rounded text-[24px] text-[#0369a1]" aria-hidden="true">verified_user</span>
                    <div>
                      <p class="text-[13px] font-bold text-slate-800">${esc(selected.fileName)}</p>
                      <p class="text-[11px] text-[#0369a1]">Metadatos EXIF eliminados · Solo lectura auditada</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onclick="StaffApp.openEvidenceViewer('${esc(selected.id)}')"
                    class="h-10 rounded-xl bg-[#0369a1] px-4 text-[12px] font-bold text-white hover:bg-sky-900"
                  >
                    Abrir visor seguro
                  </button>
                </div>
              ` : ""}

              <div class="border-t border-slate-100 pt-4">
                <h3 class="text-[14px] font-bold text-slate-700">Canal anónimo por PIN (${esc(selected.id)})</h3>
                <div class="mt-3 max-h-56 space-y-2.5 overflow-y-auto rounded-xl bg-slate-50 p-3.5">
                  ${(selected.messages || []).length === 0 ? `
                    <p class="text-[12px] text-slate-400">Aún no hay mensajes en este hilo.</p>
                  ` : (selected.messages || []).map((m) => `
                    <div class="flex flex-col ${m.fromStaff ? "items-end" : "items-start"}">
                      <div class="max-w-[82%] rounded-2xl px-3.5 py-2 text-[13px] ${m.fromStaff ? "bg-[#0369a1] text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}">
                        ${esc(m.text)}
                      </div>
                      <span class="mt-0.5 text-[10px] text-slate-400">${m.fromStaff ? "Psicología" : "Estudiante"} · ${esc(m.time)}</span>
                    </div>
                  `).join("")}
                </div>

                <form
                  onsubmit="event.preventDefault(); StaffApp.sendReply('${esc(selected.id)}')"
                  class="mt-3 flex gap-2"
                >
                  <input
                    id="sp-staff-reply"
                    type="text"
                    value="${esc(state.replyInput)}"
                    oninput="StaffApp.setReplyInput(this.value)"
                    placeholder="Enviar orientación confidencial al estudiante..."
                    class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 text-[13px] outline-none focus:border-[#0369a1]"
                  />
                  <button
                    type="submit"
                    class="flex h-11 items-center gap-2 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
                  >
                    ${SafePulse.svg("send", 18)}
                    Responder
                  </button>
                </form>
              </div>

              <div class="grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                <div>
                  <label for="sp-staff-notes" class="block text-[14px] font-bold text-slate-700">
                    Notas clínicas / seguimiento interno
                  </label>
                  <textarea
                    id="sp-staff-notes"
                    oninput="StaffApp.setNotesDraft(this.value)"
                    placeholder="Registra observaciones de entrevista o acciones tutoriales..."
                    class="mt-2 h-28 w-full resize-none rounded-xl border border-slate-200 p-3 text-[13px] outline-none focus:border-[#0369a1]"
                  >${esc(state.notesDraft)}</textarea>
                  <button
                    type="button"
                    onclick="StaffApp.saveNotes('${esc(selected.id)}')"
                    class="mt-2 h-10 rounded-xl bg-[#334155] px-4 text-[12px] font-bold text-white hover:bg-slate-800"
                  >
                    Guardar notas
                  </button>
                </div>

                <div class="space-y-3">
                  <div>
                    <h3 class="text-[14px] font-bold text-slate-700">Citación a apoderado y derivación</h3>
                    <p class="mt-1 text-[12px] text-slate-500">Cita al apoderado vinculado o registra derivación externa.</p>
                    <div class="mt-2 flex gap-2">
                      <input
                        id="sp-staff-citation"
                        type="text"
                        value="${esc(state.citationDate)}"
                        oninput="StaffApp.setCitationDate(this.value)"
                        placeholder="AAAA-MM-DD · HH:MM"
                        aria-label="Fecha y hora de citación a apoderado"
                        class="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-[12px] font-semibold outline-none focus:border-[#0369a1]"
                      />
                      <button
                        type="button"
                        onclick="StaffApp.sendParentCitation('${esc(selected.id)}')"
                        class="h-10 shrink-0 rounded-xl bg-[#0369a1] px-3.5 text-[12px] font-bold text-white hover:bg-sky-900"
                      >
                        Citar padres
                      </button>
                    </div>
                  </div>

                  <div>
                    <select
                      aria-label="Entidad de derivación externa"
                      onchange="StaffApp.setReferralTarget(this.value)"
                      class="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-semibold"
                    >
                      <option ${state.referralTarget === "DEMUNA Distrital" ? "selected" : ""}>DEMUNA Distrital</option>
                      <option ${state.referralTarget === "Portal SíseVe - MINEDU" ? "selected" : ""}>Portal SíseVe - MINEDU</option>
                      <option ${state.referralTarget === "Línea 100 - MIMP" ? "selected" : ""}>Línea 100 - MIMP</option>
                    </select>
                    <button
                      type="button"
                      onclick="StaffApp.sendReferral('${esc(selected.id)}')"
                      class="mt-2 h-10 w-full rounded-xl border border-emerald-300 bg-[#d1fae5] px-4 text-[12px] font-bold text-[#047857] hover:bg-emerald-200"
                    >
                      Registrar derivación externa
                    </button>
                  </div>
                </div>
              </div>

              <div class="border-t border-slate-100 pt-4">
                <h3 class="text-[13px] font-bold text-slate-500">Bitácora de auditoría</h3>
                <ul class="mt-2 space-y-1.5 text-[12px] text-slate-600">
                  ${(selected.audit || []).map((a) => `
                    <li class="flex items-center gap-2">
                      <span class="font-bold text-slate-400">${esc(a.time)}</span>
                      <span>· ${esc(a.text)}</span>
                    </li>
                  `).join("")}
                </ul>
              </div>
            </section>
          ` : ""}
        </div>
      </main>
    `;
  }

  function renderCoordination() {
    const tasks = getCoordTasks();
    return `
      ${renderTopBar("Coordinación con docentes y tutores", "Acciones preventivas en aula sin revelar identidad del estudiante")}
      <main class="mx-auto w-full max-w-[1040px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 class="text-[17px] font-bold text-slate-800">Asignar acción preventiva tutorial</h2>
          <p class="mt-1 text-[12px] text-slate-500">Coordina talleres o acompañamiento grupal por salón preservando el anonimato.</p>

          <form onsubmit="event.preventDefault(); StaffApp.addCoordTask();" class="mt-4 grid gap-3 sm:grid-cols-3">
            <select
              aria-label="Grado y sección"
              onchange="StaffApp.setCoordField('coordGrade', this.value)"
              class="h-11 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-semibold"
            >
              <option ${state.coordGrade === "1.º Sec. · Sección A" ? "selected" : ""}>1.º Sec. · Sección A</option>
              <option ${state.coordGrade === "2.º Sec. · Sección A" ? "selected" : ""}>2.º Sec. · Sección A</option>
              <option ${state.coordGrade === "3.º Sec. · Sección B" ? "selected" : ""}>3.º Sec. · Sección B</option>
              <option ${state.coordGrade === "4.º Sec. · Sección A" ? "selected" : ""}>4.º Sec. · Sección A</option>
            </select>
            <input
              type="text"
              value="${esc(state.coordTeacher)}"
              oninput="StaffApp.setCoordField('coordTeacher', this.value)"
              placeholder="Docente tutor responsable"
              aria-label="Docente tutor responsable"
              class="h-11 rounded-xl border border-slate-200 px-3 text-[13px]"
            />
            <button
              type="submit"
              class="h-11 rounded-xl bg-[#0369a1] px-4 text-[13px] font-bold text-white hover:bg-sky-900"
            >
              Registrar coordinación
            </button>
            <input
              id="sp-coord-action"
              type="text"
              value="${esc(state.coordAction)}"
              oninput="StaffApp.setCoordField('coordAction', this.value)"
              placeholder="Descripción de la actividad preventiva en aula..."
              aria-label="Descripción de la actividad preventiva"
              class="h-11 rounded-xl border border-slate-200 px-3 text-[13px] sm:col-span-3"
            />
          </form>
        </section>

        <section class="space-y-3" aria-label="Seguimiento de coordinación docente">
          ${tasks.map((t) => `
            <article class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="rounded-lg bg-[#e0f2fe] px-2.5 py-0.5 text-[12px] font-bold text-[#0369a1]">${esc(t.grade)}</span>
                  <span class="text-[12px] font-semibold text-slate-500">${esc(t.teacher)}</span>
                </div>
                <p class="mt-2 text-[14px] font-bold text-slate-800">${esc(t.action)}</p>
              </div>
              <button
                type="button"
                onclick="StaffApp.toggleCoordStatus('${esc(t.id)}')"
                class="h-10 rounded-xl px-4 text-[12px] font-bold ${t.status === "Completado" ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}"
              >
                ${esc(t.status)}
              </button>
            </article>
          `).join("")}
        </section>
      </main>
    `;
  }

  function renderMetrics() {
    const reports = getReports();
    const total = reports.length;
    const attended = reports.filter((r) => r.status === "Atendido").length;
    const high = reports.filter((r) => r.severity === "Alta").length;
    const rows = state.gradeFilter === "all"
      ? GRADE_METRICS
      : GRADE_METRICS.filter((g) => g.id === state.gradeFilter);

    return `
      ${renderTopBar("Métricas preventivas", "Indicadores agregados por grado, edad y tipología")}
      <main class="mx-auto w-full max-w-[1040px] space-y-5 p-4 pb-28 sm:p-6 lg:p-8">
        <div class="grid gap-4 sm:grid-cols-3">
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-[12px] font-bold text-slate-500">Reportes recibidos</p>
            <strong class="mt-2 block text-[32px] font-extrabold text-slate-800">${total}</strong>
            <span class="mt-1 block text-[12px] text-[#047857]">100 % con protección de identidad</span>
          </article>
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-[12px] font-bold text-slate-500">Prioridad alta</p>
            <strong class="mt-2 block text-[32px] font-extrabold text-[#b91c1c]">${high}</strong>
            <span class="mt-1 block text-[12px] text-slate-500">Atención en menos de 15 min</span>
          </article>
          <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-[12px] font-bold text-slate-500">Casos atendidos</p>
            <strong class="mt-2 block text-[32px] font-extrabold text-[#0369a1]">${attended}</strong>
            <span class="mt-1 block text-[12px] text-slate-500">Con seguimiento tutorial</span>
          </article>
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-[17px] font-bold text-slate-800">Desglose preventivo por grado y rango de edad</h2>
              <p class="text-[12px] text-slate-500">Datos agregados anónimos para planificar tutorías por nivel</p>
            </div>
            <select
              aria-label="Filtrar métricas por grado y edad"
              onchange="StaffApp.setGradeFilter(this.value)"
              class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold"
            >
              <option value="all" ${state.gradeFilter === "all" ? "selected" : ""}>Todos los grados (12–17 años)</option>
              <option value="1sec" ${state.gradeFilter === "1sec" ? "selected" : ""}>1.º Secundaria (12–13 años)</option>
              <option value="2sec" ${state.gradeFilter === "2sec" ? "selected" : ""}>2.º Secundaria (13–14 años)</option>
              <option value="3sec" ${state.gradeFilter === "3sec" ? "selected" : ""}>3.º Secundaria (14–15 años)</option>
              <option value="4sec" ${state.gradeFilter === "4sec" ? "selected" : ""}>4.º–5.º Secundaria (15–17 años)</option>
            </select>
          </div>

          <div class="mt-4 overflow-x-auto">
            <table class="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr class="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <th class="py-2.5 pr-3">Grado escolar</th>
                  <th class="py-2.5 pr-3">Grupo etario</th>
                  <th class="py-2.5 pr-3">Incidentes</th>
                  <th class="py-2.5 pr-3">Tipología predominante</th>
                  <th class="py-2.5">Nivel de alerta</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${rows.map((row) => `
                  <tr>
                    <td class="py-3 pr-3 font-bold text-slate-800">${esc(row.grade)}</td>
                    <td class="py-3 pr-3 text-slate-600">${esc(row.ageRange)}</td>
                    <td class="py-3 pr-3 font-extrabold text-[#0369a1]">${row.reports} (${row.active} activos)</td>
                    <td class="py-3 pr-3 text-slate-600">${esc(row.mainType)}</td>
                    <td class="py-3">
                      <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${row.risk === "Alto" ? "bg-[#fee2e2] text-[#b91c1c]" : "bg-amber-100 text-amber-800"}">
                        ${esc(row.risk)}
                      </span>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-[17px] font-bold text-slate-800">Distribución por tipología</h2>
              <p class="text-[12px] text-slate-500">Base para talleres preventivos de tutoría</p>
            </div>
            <button
              type="button"
              onclick="window.print()"
              class="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-[12px] font-bold text-slate-700 hover:bg-slate-50"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">print</span>
              Imprimir resumen
            </button>
          </div>

          <div class="mt-5 space-y-3 text-[13px]">
            ${[
              { label: "Ciberacoso por mensajería", pct: 45, color: "bg-[#0284c7]" },
              { label: "Exclusión en grupos digitales", pct: 30, color: "bg-[#059669]" },
              { label: "Difusión no consentida de imágenes", pct: 25, color: "bg-amber-500" }
            ].map((bar) => `
              <div>
                <div class="mb-1 flex justify-between font-bold">
                  <span>${bar.label}</span>
                  <span>${bar.pct}%</span>
                </div>
                <div class="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div class="h-full rounded-full ${bar.color}" style="width: ${bar.pct}%"></div>
                </div>
              </div>
            `).join("")}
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
      if (state.view === "coordination") bodyHTML = renderCoordination();
      else if (state.view === "metrics") bodyHTML = renderMetrics();
      else bodyHTML = renderInbox();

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

  window.StaffApp = {
    applyPendingSync() {
      state.pendingExternalSync = false;
      render();
    },
    setLoginField(field, val) {
      state[field] = val;
      state.loginError = "";
    },
    demoLogin(roleType) {
      if (roleType === "tutor") {
        SafePulse.setSession("staff", {
          name: "Prof. Diego Morales",
          role: "Docente Tutor · 3.º Secundaria"
        });
        SafePulse.showToast("Sesión iniciada como Tutor");
      } else {
        SafePulse.setSession("staff", {
          name: "Dra. Valeria Torres",
          role: "Psicología Escolar · C.Ps.P. 41890"
        });
        SafePulse.showToast("Sesión iniciada como Psicóloga");
      }
      state.view = "inbox";
      render();
    },

    submitLogin() {
      const email = state.loginEmail.trim().toLowerCase();
      if (!email || !state.loginPassword.trim()) {
        state.loginError = "Ingresa tu correo institucional y contraseña.";
        render();
        return;
      }
      const account = STAFF_ACCOUNTS[email];
      if (!account) {
        state.loginError = "Correo institucional no reconocido. Usa un correo del colegio.";
        render();
        return;
      }
      if (state.loginPassword !== DEMO_PASSWORD) {
        state.loginError = "Contraseña incorrecta.";
        render();
        return;
      }
      SafePulse.setSession("staff", account);
      state.view = "inbox";
      SafePulse.showToast(`Sesión iniciada como ${account.name}`);
      render();
    },

    logout() {
      state.sidebarOpen = false;
      state.evidenceModalOpen = false;
      state.pendingExternalSync = false;
      state.view = "inbox";
      clearStaffSession();
      SafePulse.showToast("Sesión institucional cerrada");
      render();
    },
    toggleSidebar() {
      state.sidebarOpen = !state.sidebarOpen;
      render();
    },
    setView(v) {
      state.sidebarOpen = false;
      state.view = v;
      render();
    },
    setFilter(f) {
      state.filter = f;
      render();
    },
    setSearch(q) {
      state.search = q;
      render();
    },
    selectReport(id) {
      state.selectedId = id;
      state.notesDirtyId = null;
      render();
    },
    openEvidenceViewer(id) {
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      const staffName = (getSession() && getSession().name) || "Psicología Escolar";
      SafePulse.updateReport(id, (r) => ({
        audit: [{ time: timeStr, text: `Evidencia inspeccionada en visor seguro por ${staffName}` }, ...(r.audit || [])]
      }), { source: "staff" });
      state.evidenceModalOpen = true;
      state.evidenceZoom = 100;
      render();
    },
    toggleEvidenceModal(open) {
      state.evidenceModalOpen = Boolean(open);
      if (open) state.evidenceZoom = 100;
      render();
    },
    adjustZoom(delta) {
      state.evidenceZoom = Math.max(70, Math.min(145, state.evidenceZoom + delta));
      render();
    },
    changeSeverity(id, severity) {
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        severity,
        featured: severity === "Alta" ? "Atención Emocional" : r.featured,
        audit: [{ time: timeStr, text: `Severidad actualizada a: ${severity}` }, ...(r.audit || [])]
      }), { source: "staff" });
      SafePulse.showToast(`Severidad de ${id} actualizada a ${severity}`);
      render();
    },
    changeStatus(id, status) {
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        status,
        audit: [{ time: timeStr, text: `Estado cambiado a: ${status}` }, ...(r.audit || [])]
      }), { source: "staff" });
      SafePulse.showToast(`Estado de ${id}: ${status}`);
      render();
    },
    setNotesDraft(val) {
      state.notesDraft = val;
    },
    saveNotes(id) {
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        notes: state.notesDraft.trim(),
        audit: [{ time: timeStr, text: "Notas clínicas actualizadas" }, ...(r.audit || [])]
      }), { source: "staff" });
      SafePulse.showToast("Notas guardadas");
      render();
    },
    setCitationDate(val) {
      state.citationDate = val;
    },
    sendParentCitation(id) {
      const dateStr = state.citationDate.trim();
      if (!dateStr) {
        SafePulse.showToast("Ingresa fecha y hora para la citación");
        return;
      }
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      const db = SafePulse.getDB();
      const staffName = (getSession() && getSession().name) || "Dra. Valeria Torres";
      db.guardianCitation = {
        reportId: id,
        reason: `Entrevista de orientación por caso ${id}`,
        date: dateStr,
        issuedBy: staffName,
        confirmed: false
      };
      SafePulse.saveDB(db, { source: "staff" });
      SafePulse.updateReport(id, (r) => ({
        audit: [{ time: timeStr, text: `Citación enviada a apoderado (${dateStr})` }, ...(r.audit || [])]
      }), { source: "staff" });
      SafePulse.showToast("Citación enviada al portal del apoderado");
      render();
    },
    setReferralTarget(val) {
      state.referralTarget = val;
    },
    sendReferral(id) {
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        audit: [{ time: timeStr, text: `Derivación externa registrada: ${state.referralTarget}` }, ...(r.audit || [])]
      }), { source: "staff" });
      SafePulse.showToast(`Derivación registrada a ${state.referralTarget}`);
      render();
    },
    setReplyInput(val) {
      state.replyInput = val;
    },
    sendReply(id) {
      const text = state.replyInput.trim();
      if (!text) return;
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        status: r.status === "Pendiente" ? "En revisión" : r.status,
        messages: [...(r.messages || []), { text, fromStaff: true, time: timeStr }],
        audit: [{ time: timeStr, text: "Respuesta enviada por canal anónimo PIN" }, ...(r.audit || [])]
      }), { source: "staff" });
      state.replyInput = "";
      SafePulse.showToast("Respuesta enviada al hilo del PIN");
      render();
    },
    setCoordField(field, val) {
      state[field] = val;
    },
    addCoordTask() {
      const action = state.coordAction.trim();
      if (!action) {
        SafePulse.showToast("Escribe la actividad preventiva en aula");
        return;
      }
      const db = SafePulse.getDB();
      const current = getCoordTasks();
      const nextTask = {
        id: `CT-${String(current.length + 1).padStart(2, "0")}`,
        grade: state.coordGrade,
        teacher: state.coordTeacher.trim() || "Docente Tutor",
        action,
        status: "En curso"
      };
      db.teacherTasks = [nextTask, ...current];
      SafePulse.saveDB(db, { source: "staff" });
      state.coordAction = "";
      SafePulse.showToast("Coordinación tutorial registrada");
      render();
    },
    toggleCoordStatus(taskId) {
      const db = SafePulse.getDB();
      const current = getCoordTasks().map((t) =>
        t.id === taskId ? { ...t, status: t.status === "Completado" ? "En curso" : "Completado" } : t
      );
      db.teacherTasks = current;
      SafePulse.saveDB(db, { source: "staff" });
      SafePulse.showToast("Estado de coordinación actualizado");
      render();
    },
    setGradeFilter(val) {
      state.gradeFilter = val;
      render();
    }
  };

  render();
})();