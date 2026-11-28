(function () {
  const root = document.getElementById("staff-root");
  const esc = SafePulse.escapeHTML;
  const initialSession = SafePulse.getSession("staff");

  const state = {
    session: initialSession,
    loginEmail: initialSession?.email || "lucia.rojas@colegio.edu.pe",
    loginPassword: "••••••••",
    loginRoleTitle: initialSession?.roleTitle || "Psicología Escolar",
    loginName: initialSession?.name || "Lic. Lucía Rojas",

    view: "inbox",
    selectedId: "SP-2041",
    search: "",
    casesSearch: "",
    severityFilter: "all",
    statusFilter: "all",
    detailTab: "summary",
    replyText: "",
    evidenceModalOpen: false,
    modalNotice: "",
    mobileDrawerOpen: false,
    exportNotice: "",
    metricsPeriod: "30d",
    metricsGrade: "all"
  };

  function handleDBSync() {
    if (state.session) {
      render();
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1") {
      handleDBSync();
    }
  });

  window.addEventListener("safepulse-db-updated", handleDBSync);

  function renderLogin() {
    return `
      <div class="min-h-screen bg-gradient-to-br from-sky-100 via-white to-emerald-100 px-4 py-6 text-slate-700 sm:grid sm:place-items-center">
        <section class="mx-auto w-full max-w-[470px] rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-[#334155] text-white">
                ${SafePulse.svg("shield", 24)}
              </span>
              <div>
                <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">SafePulse Institucional</p>
                <h1 class="text-[20px] font-extrabold text-slate-800">Acceso Psicólogo / Tutor</h1>
              </div>
            </div>
            <a href="../index.html" class="rounded-xl border border-slate-200 px-3 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-50">
              Roles
            </a>
          </div>

          <p class="mt-4 rounded-2xl bg-[#e0f2fe] p-3.5 text-[13px] leading-relaxed text-[#0369a1]">
            Ingresa con tu cuenta institucional verificada para gestionar alertas anonimizadas, evidencias sin EXIF y seguimiento preventivo.
          </p>

          <form onsubmit="event.preventDefault(); StaffApp.submitLogin()" class="mt-5 space-y-4">
            <div>
              <label for="sp-staff-email" class="block text-[13px] font-bold text-slate-700">
                Correo institucional
              </label>
              <input
                id="sp-staff-email"
                type="email"
                required
                value="${esc(state.loginEmail)}"
                oninput="StaffApp.setLoginField('email', this.value)"
                placeholder="lucia.rojas@colegio.edu.pe"
                class="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[14px] font-semibold text-slate-800 outline-none focus:border-[#0284c7]"
              />
            </div>

            <div>
              <label for="sp-staff-pass" class="block text-[13px] font-bold text-slate-700">
                Contraseña institucional
              </label>
              <input
                id="sp-staff-pass"
                type="password"
                required
                value="${esc(state.loginPassword)}"
                oninput="StaffApp.setLoginField('password', this.value)"
                placeholder="••••••••"
                class="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[14px] font-semibold text-slate-800 outline-none focus:border-[#0284c7]"
              />
            </div>

            <button
              type="submit"
              class="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#334155] text-[14px] font-bold text-white shadow-md hover:bg-slate-800"
            >
              Iniciar sesión institucional
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">arrow_forward</span>
            </button>

            <div class="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onclick="StaffApp.quickDemoLogin('psicologa')"
                class="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-emerald-300 bg-[#d1fae5] px-3 text-[12px] font-bold text-[#047857] hover:bg-emerald-200"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">bolt</span>
                Demo Psicóloga
              </button>
              <button
                type="button"
                onclick="StaffApp.quickDemoLogin('tutor')"
                class="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-[#e0f2fe] px-3 text-[12px] font-bold text-[#0369a1] hover:bg-sky-200"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">school</span>
                Demo Tutor
              </button>
            </div>
          </form>

          <div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-[12px]">
            <span class="text-slate-500">Bitácora de auditoría activa</span>
            <button type="button" onclick="SafePulse.resetDemo()" class="font-bold text-amber-700 hover:underline">
              Reiniciar demo
            </button>
          </div>
        </section>
      </div>
    `;
  }

  function getReports() {
    return SafePulse.getDB().reports || [];
  }

  function getSelectedReport() {
    const list = getReports();
    return list.find((r) => r.id === state.selectedId) || list[0] || null;
  }

  function getFilteredReports() {
    const q = state.search.trim().toLowerCase();
    return getReports().filter((r) => {
      const matchesSearch = !q ||
        r.id.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q);
      const matchesSev = state.severityFilter === "all" || r.severity === state.severityFilter;
      const matchesStatus = state.statusFilter === "all" || r.status === state.statusFilter;
      return matchesSearch && matchesSev && matchesStatus;
    });
  }

  function severityBadge(sev) {
    if (sev === "Alta") return "bg-[#fee2e2] text-[#b91c1c]";
    if (sev === "Media") return "bg-amber-100 text-amber-800";
    return "bg-slate-100 text-slate-600";
  }

  function statusBadge(st) {
    if (st === "Atendido") return "bg-[#d1fae5] text-[#047857]";
    if (st === "En revisión") return "bg-[#e0f2fe] text-[#0369a1]";
    return "bg-slate-100 text-slate-600";
  }

  function renderSidebar() {
    const pendingCount = getReports().filter((r) => r.status === "Pendiente").length;
    const staffName = (state.session && state.session.name) || "Lic. Lucía Rojas";
    const staffRole = (state.session && state.session.roleTitle) || "Psicología Escolar";
    const navItems = [
      { id: "inbox", label: "Buzón de alertas", icon: "inbox", badge: pendingCount },
      { id: "cases", label: "Casos y seguimiento", icon: "folder" },
      { id: "metrics", label: "Métricas preventivas", icon: "chart" }
    ];

    return `
      <aside class="w-[260px] shrink-0 border-r border-slate-200 bg-white p-5">
        <div class="flex items-center gap-3 px-2 py-2">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#0284c7] text-white">
            ${SafePulse.svg("shield", 22)}
          </span>
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">SafePulse</p>
            <p class="text-[15px] font-extrabold text-slate-800">Panel Institucional</p>
          </div>
        </div>

        <nav class="mt-6 space-y-1.5" aria-label="Navegación principal">
          ${navItems.map((item) => {
            const active = state.view === item.id;
            return `
              <button
                type="button"
                onclick="StaffApp.setView('${item.id}')"
                class="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-4 text-left text-[13px] font-bold transition-colors ${active ? "bg-[#e0f2fe] text-[#0284c7]" : "text-slate-600 hover:bg-slate-50"}"
              >
                ${SafePulse.svg(item.icon, 20)}
                <span class="flex-1">${item.label}</span>
                ${item.badge ? `<span class="rounded-full bg-[#fee2e2] px-2 py-0.5 text-[11px] font-extrabold text-[#b91c1c]">${item.badge}</span>` : ""}
              </button>
            `;
          }).join("")}
        </nav>

        <div class="mt-8 rounded-2xl bg-[#d1fae5] p-3.5 text-[#047857]">
          <p class="text-[13px] font-extrabold">${esc(staffName)}</p>
          <p class="mt-0.5 text-[11px]">${esc(staffRole)} · Institución Educativa</p>
          <div class="mt-3 border-t border-emerald-200 pt-2.5 text-[#334155]">
            <p class="mb-1 text-[12px] font-extrabold">Accesibilidad</p>
            ${SafePulse.renderDarkModeSwitch()}
          </div>
          <a
            href="../index.html"
            class="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white/80 text-[12px] font-bold text-[#047857] hover:bg-white"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">switch_account</span>
            Cambiar de rol
          </a>
          <button
            type="button"
            onclick="StaffApp.logout()"
            class="mt-2 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#fee2e2] text-[12px] font-bold text-[#b91c1c] hover:bg-rose-200"
          >
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">logout</span>
            Cerrar sesión
          </button>
        </div>
      </aside>
    `;
  }

  function renderInbox() {
    const reports = getFilteredReports();
    const sel = getSelectedReport();
    const allReports = getReports();

    const kpis = [
      { label: "Total reportes", value: allReports.length, tone: "bg-white text-slate-800" },
      { label: "Severidad Alta", value: allReports.filter((r) => r.severity === "Alta").length, tone: "bg-[#fee2e2] text-[#b91c1c]" },
      { label: "En revisión", value: allReports.filter((r) => r.status === "En revisión").length, tone: "bg-[#e0f2fe] text-[#0369a1]" },
      { label: "Atendidos", value: allReports.filter((r) => r.status === "Atendido").length, tone: "bg-[#d1fae5] text-[#047857]" }
    ];

    return `
      <div class="grid gap-5 xl:grid-cols-12">
        <div class="space-y-4 xl:col-span-7">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            ${kpis.map((k) => `
              <div class="rounded-2xl border border-slate-200 p-3.5 shadow-sm ${k.tone}">
                <p class="text-[11px] font-bold uppercase tracking-[0.08em] opacity-80">${k.label}</p>
                <p class="mt-1 text-[24px] font-extrabold leading-none">${k.value}</p>
              </div>
            `).join("")}
          </div>

          <section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div class="flex flex-wrap items-center gap-2.5">
              <div class="relative min-w-[200px] flex-1">
                <input
                  id="sp-staff-search"
                  type="search"
                  value="${esc(state.search)}"
                  oninput="StaffApp.setSearch(this.value)"
                  placeholder="Buscar por código (#SP-2041) o tipo..."
                  aria-label="Buscar reportes"
                  class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-9 text-[13px] outline-none focus:border-[#0284c7]"
                />
              </div>
              <select
                onchange="StaffApp.setSeverityFilter(this.value)"
                aria-label="Filtrar por severidad"
                class="h-11 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold text-slate-700"
              >
                <option value="all" ${state.severityFilter === "all" ? "selected" : ""}>Severidad: Todas</option>
                <option value="Alta" ${state.severityFilter === "Alta" ? "selected" : ""}>Alta</option>
                <option value="Media" ${state.severityFilter === "Media" ? "selected" : ""}>Media</option>
                <option value="Baja" ${state.severityFilter === "Baja" ? "selected" : ""}>Baja</option>
              </select>
              <select
                onchange="StaffApp.setStatusFilter(this.value)"
                aria-label="Filtrar por estado"
                class="h-11 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold text-slate-700"
              >
                <option value="all" ${state.statusFilter === "all" ? "selected" : ""}>Estado: Todos</option>
                <option value="Pendiente" ${state.statusFilter === "Pendiente" ? "selected" : ""}>Pendiente</option>
                <option value="En revisión" ${state.statusFilter === "En revisión" ? "selected" : ""}>En revisión</option>
                <option value="Atendido" ${state.statusFilter === "Atendido" ? "selected" : ""}>Atendido</option>
              </select>
            </div>

            <div class="mt-4 space-y-2.5">
              ${reports.length === 0 ? `
                <p class="rounded-xl bg-slate-50 p-6 text-center text-[13px] text-slate-500">No hay reportes que coincidan con el filtro.</p>
              ` : reports.map((r) => {
                const isSel = sel && sel.id === r.id;
                return `
                  <article
                    onclick="StaffApp.selectReport('${esc(r.id)}')"
                    class="cursor-pointer rounded-2xl border p-4 transition-all ${isSel ? "border-[#0284c7] bg-sky-50/50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"}"
                  >
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="text-[13px] font-extrabold text-[#0284c7]">#${esc(r.id)}</span>
                        <span class="text-[14px] font-bold text-slate-800">${esc(r.type)}</span>
                        ${r.featured ? `<span class="rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[11px] font-bold text-[#0369a1]">${esc(r.featured)}</span>` : ""}
                      </div>
                      <div class="flex items-center gap-1.5">
                        <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${severityBadge(r.severity)}">${esc(r.severity)}</span>
                        <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(r.status)}">${esc(r.status)}</span>
                      </div>
                    </div>
                    <p class="mt-2 line-clamp-2 text-[13px] leading-relaxed text-slate-600">${esc(r.description)}</p>
                    <div class="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>${r.anonymous ? "Identidad protegida (Anónimo)" : "Identificado"}</span>
                      <span>${SafePulse.formatRelativeTime(r.createdAt)}</span>
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          </section>
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-5">
          ${sel ? renderReportDetail(sel) : `<p class="text-[13px] text-slate-500">Selecciona un reporte.</p>`}
        </section>
      </div>
    `;
  }

  function renderReportDetail(r) {
    return `
      <div class="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0284c7]">Caso #${esc(r.id)}</span>
          <h2 class="mt-0.5 text-[18px] font-extrabold text-slate-800">${esc(r.type)}</h2>
          <p class="mt-0.5 text-[12px] text-slate-500">Recibido ${SafePulse.formatRelativeTime(r.createdAt)} · Canal anónimo cifrado</p>
        </div>
        <span class="rounded-full px-3 py-1 text-[11px] font-bold ${statusBadge(r.status)}">${esc(r.status)}</span>
      </div>

      <div class="mt-4 flex gap-1.5 rounded-xl bg-slate-100 p-1">
        <button type="button" onclick="StaffApp.setDetailTab('summary')" class="h-9 flex-1 rounded-lg text-[12px] font-bold ${state.detailTab === "summary" ? "bg-white text-[#0284c7] shadow-sm" : "text-slate-600"}">Resumen</button>
        <button type="button" onclick="StaffApp.setDetailTab('messages')" class="h-9 flex-1 rounded-lg text-[12px] font-bold ${state.detailTab === "messages" ? "bg-white text-[#0284c7] shadow-sm" : "text-slate-600"}">Mensajes (${(r.messages || []).length})</button>
        <button type="button" onclick="StaffApp.setDetailTab('audit')" class="h-9 flex-1 rounded-lg text-[12px] font-bold ${state.detailTab === "audit" ? "bg-white text-[#0284c7] shadow-sm" : "text-slate-600"}">Auditoría</button>
      </div>

      ${state.detailTab === "summary" ? `
        <div class="mt-4 space-y-4">
          <div class="rounded-xl bg-slate-50 p-4 text-[13px] leading-relaxed text-slate-700">
            ${esc(r.description)}
          </div>

          <div class="grid grid-cols-2 gap-3">
            <label class="block text-[12px] font-bold text-slate-600">
              Severidad
              <select onchange="StaffApp.updateSeverity('${esc(r.id)}', this.value)" class="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px]">
                <option ${r.severity === "Alta" ? "selected" : ""}>Alta</option>
                <option ${r.severity === "Media" ? "selected" : ""}>Media</option>
                <option ${r.severity === "Baja" ? "selected" : ""}>Baja</option>
              </select>
            </label>
            <label class="block text-[12px] font-bold text-slate-600">
              Estado del caso
              <select onchange="StaffApp.updateStatus('${esc(r.id)}', this.value)" class="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px]">
                <option ${r.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
                <option ${r.status === "En revisión" ? "selected" : ""}>En revisión</option>
                <option ${r.status === "Atendido" ? "selected" : ""}>Atendido</option>
              </select>
            </label>
          </div>

          <div class="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
            <div class="flex items-center justify-between gap-2">
              <div>
                <p class="text-[12px] font-extrabold text-[#0369a1]">Visor de evidencia protegido (sin EXIF)</p>
                <p class="text-[11px] text-slate-600">${esc(r.fileName || "captura_evidencia_anonima.png")} · Descarga bloqueada</p>
              </div>
              <button
                type="button"
                onclick="StaffApp.openEvidenceModal()"
                class="h-10 rounded-xl bg-[#0284c7] px-3.5 text-[12px] font-bold text-white hover:bg-sky-700"
              >
                Abrir visor
              </button>
            </div>
          </div>

          <label class="block text-[12px] font-bold text-slate-600">
            Notas clínicas / Plan de acompañamiento
            <textarea
              id="sp-staff-notes"
              rows="3"
              onblur="StaffApp.saveNotes('${esc(r.id)}', this.value)"
              placeholder="Registra observaciones de entrevista o derivación..."
              class="mt-1 w-full rounded-xl border border-slate-200 p-3 text-[13px] font-normal text-slate-700 outline-none focus:border-[#0284c7]"
            >${esc(r.notes || "")}</textarea>
          </label>
        </div>
      ` : state.detailTab === "messages" ? `
        <div class="mt-4 flex flex-col space-y-3">
          <div class="max-h-[260px] space-y-2 overflow-y-auto rounded-xl bg-slate-50 p-3">
            ${(r.messages || []).length === 0 ? `
              <p class="text-center text-[12px] text-slate-400">Sin mensajes aún en este caso.</p>
            ` : (r.messages || []).map((m) => `
              <div class="rounded-xl p-3 text-[12px] ${m.fromStaff ? "bg-[#e0f2fe] text-[#0369a1]" : "bg-white text-slate-700 ring-1 ring-slate-200"}">
                <p class="font-semibold">${m.fromStaff ? "Psicología escolar" : "Estudiante (Alias)"} · <span class="font-normal opacity-75">${esc(m.time)}</span></p>
                <p class="mt-1">${esc(m.text)}</p>
              </div>
            `).join("")}
          </div>
          <form onsubmit="event.preventDefault(); StaffApp.sendReply('${esc(r.id)}')" class="flex gap-2">
            <input
              id="sp-staff-reply"
              type="text"
              value="${esc(state.replyText)}"
              oninput="StaffApp.setReplyText(this.value)"
              placeholder="Responder de forma segura..."
              class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-[13px] outline-none focus:border-[#0284c7]"
            />
            <button type="submit" class="h-11 rounded-xl bg-[#0284c7] px-4 text-[12px] font-bold text-white">Enviar</button>
          </form>
        </div>
      ` : `
        <div class="mt-4 space-y-2">
          ${(r.audit || []).map((a) => `
            <div class="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px]">
              <span class="font-semibold text-slate-700">${esc(a.text)}</span>
              <span class="text-[11px] font-bold text-slate-400">${esc(a.time)}</span>
            </div>
          `).join("")}
        </div>
      `}
    `;
  }

  function renderCases() {
    const alias = SafePulse.getDB().studentAlias || "Colibrí Azul";
    const q = state.casesSearch.trim().toLowerCase();
    const reports = getReports().filter((r) => {
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        alias.toLowerCase().includes(q) ||
        "anónimo".includes(q) ||
        "anonimo".includes(q)
      );
    });

    return `
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-[18px] font-extrabold text-slate-800">Casos y seguimiento institucional</h2>
            <p class="text-[12px] text-slate-500">Vista consolidada de incidentes registrados y estados de intervención.</p>
          </div>
          <button
            type="button"
            onclick="StaffApp.exportSummary()"
            class="h-10 rounded-xl bg-[#0284c7] px-4 text-[12px] font-bold text-white hover:bg-sky-700"
          >
            Exportar reporte anonimizado
          </button>
        </div>

        <div class="mt-4">
          <input
            id="sp-cases-search"
            type="search"
            value="${esc(state.casesSearch)}"
            oninput="StaffApp.setCasesSearch(this.value)"
            placeholder="Filtrar por código, tipo, alias o descripción..."
            aria-label="Filtrar casos"
            class="h-11 w-full max-w-[380px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[13px] outline-none focus:border-[#0284c7]"
          />
        </div>

        ${state.exportNotice ? `<p class="mt-3 rounded-xl bg-[#d1fae5] px-4 py-2.5 text-[12px] font-bold text-[#047857]">${esc(state.exportNotice)}</p>` : ""}

        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-[13px]">
            <thead>
              <tr class="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                <th class="py-2.5 pr-3">Código</th>
                <th class="py-2.5 pr-3">Tipo</th>
                <th class="py-2.5 pr-3">Alias</th>
                <th class="py-2.5 pr-3">Severidad</th>
                <th class="py-2.5 pr-3">Estado</th>
                <th class="py-2.5">Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${reports.length === 0 ? `
                <tr>
                  <td colspan="6" class="py-6 text-center text-[13px] text-slate-500">No hay casos que coincidan con la búsqueda.</td>
                </tr>
              ` : reports.map((r) => `
                <tr>
                  <td class="py-3 pr-3 font-extrabold text-[#0284c7]">#${esc(r.id)}</td>
                  <td class="py-3 pr-3 font-semibold text-slate-700">${esc(r.type)}</td>
                  <td class="py-3 pr-3 text-slate-600">${r.anonymous ? `${esc(alias)} (Anónimo)` : "Identificado"}</td>
                  <td class="py-3 pr-3"><span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${severityBadge(r.severity)}">${esc(r.severity)}</span></td>
                  <td class="py-3 pr-3"><span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(r.status)}">${esc(r.status)}</span></td>
                  <td class="py-3">
                    <button type="button" onclick="StaffApp.openReportFromTable('${esc(r.id)}')" class="rounded-lg bg-[#e0f2fe] px-3 py-1.5 text-[11px] font-bold text-[#0369a1]">Gestionar</button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderMetrics() {
    const bars = state.metricsPeriod === "bim"
      ? [
          { label: "3.º Secundaria A", val: 36 },
          { label: "3.º Secundaria B", val: 52 },
          { label: "4.º Secundaria A", val: 29 },
          { label: "5.º Secundaria A", val: 21 }
        ]
      : [
          { label: "3.º Secundaria A", val: 28 },
          { label: "3.º Secundaria B", val: 44 },
          { label: "4.º Secundaria A", val: 19 },
          { label: "5.º Secundaria A", val: 12 }
        ];

    return `
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-[18px] font-extrabold text-slate-800">Métricas preventivas de convivencia</h2>
            <p class="text-[12px] text-slate-500">Indicadores agregados y anónimos para planificación tutorial.</p>
          </div>
          <div class="flex gap-2">
            <select onchange="StaffApp.setMetricsPeriod(this.value)" class="h-10 rounded-xl border border-slate-200 px-3 text-[12px] font-bold">
              <option value="30d" ${state.metricsPeriod === "30d" ? "selected" : ""}>Últimos 30 días</option>
              <option value="bim" ${state.metricsPeriod === "bim" ? "selected" : ""}>Bimestre actual</option>
            </select>
          </div>
        </div>

        <div class="mt-6 space-y-3.5">
          ${bars.map((b) => `
            <div>
              <div class="flex justify-between text-[12px] font-bold text-slate-700">
                <span>${esc(b.label)}</span>
                <span>${b.val}% de participación preventiva</span>
              </div>
              <div class="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full rounded-full bg-[#0284c7]" style="width: ${b.val}%"></div>
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderEvidenceModal(sel) {
    if (!state.evidenceModalOpen || !sel) return "";
    return `
      <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-5 backdrop-blur-sm">
        <section class="w-full max-w-[480px] rounded-2xl bg-white p-6 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-[17px] font-extrabold text-slate-800">Visor seguro · Caso #${esc(sel.id)}</h3>
            <button type="button" onclick="StaffApp.closeEvidenceModal()" aria-label="Cerrar visor" class="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100">
              <span class="material-symbols-rounded" aria-hidden="true">close</span>
            </button>
          </div>
          <div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
            <span class="material-symbols-rounded text-[42px] text-[#0284c7]" aria-hidden="true">verified_user</span>
            <p class="mt-2 text-[14px] font-bold text-slate-800">${esc(sel.fileName || "captura_evidencia_anonima.png")}</p>
            <p class="mt-1 text-[12px] text-slate-500">Metadatos EXIF eliminados · Sin datos personales del remitente</p>
          </div>
          ${state.modalNotice ? `<p class="mt-3 rounded-xl bg-amber-100 px-3.5 py-2 text-[12px] font-bold text-amber-800">${esc(state.modalNotice)}</p>` : ""}
          <div class="mt-4 flex gap-2">
            <button type="button" onclick="StaffApp.blockDownload()" class="h-11 flex-1 rounded-xl border border-slate-200 text-[12px] font-bold text-slate-600">Intentar descarga</button>
            <button type="button" onclick="StaffApp.closeEvidenceModal()" class="h-11 flex-1 rounded-xl bg-[#0284c7] text-[12px] font-bold text-white">Cerrar</button>
          </div>
        </section>
      </div>
    `;
  }

  function render() {
    if (!state.session) {
      root.innerHTML = renderLogin();
      return;
    }

    const activeEl = document.activeElement;
    const activeId = activeEl && activeEl.id ? activeEl.id : null;
    const selStart = activeEl && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;
    const selEnd = activeEl && typeof activeEl.selectionEnd === "number" ? activeEl.selectionEnd : null;

    const sel = getSelectedReport();
    let content = "";
    if (state.view === "inbox") content = renderInbox();
    else if (state.view === "cases") content = renderCases();
    else content = renderMetrics();

    root.innerHTML = `
      <div class="flex min-h-screen bg-[#f8fafc] text-[#334155]">
        <div class="hidden lg:flex">${renderSidebar()}</div>

        ${state.mobileDrawerOpen ? `
          <div class="fixed inset-0 z-40 flex lg:hidden">
            <div class="fixed inset-0 bg-slate-900/40" onclick="StaffApp.toggleMobileDrawer(false)"></div>
            <div class="relative z-10 flex">${renderSidebar()}</div>
          </div>
        ` : ""}

        <div class="flex min-w-0 flex-1 flex-col">
          <header class="flex h-[68px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
            <div class="flex items-center gap-3">
              <button type="button" onclick="StaffApp.toggleMobileDrawer(true)" aria-label="Abrir menú" class="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 lg:hidden">
                ${SafePulse.svg("menu", 20)}
              </button>
              <h1 class="text-[18px] font-extrabold text-slate-800 lg:text-[21px]">
                ${state.view === "inbox" ? "Buzón de alertas anonimizadas" : state.view === "cases" ? "Casos y seguimiento" : "Métricas preventivas"}
              </h1>
            </div>
            <div class="flex items-center gap-2">
              <span class="hidden rounded-full bg-[#d1fae5] px-3 py-1 text-[11px] font-bold text-[#047857] sm:inline">Modo confidencial activo</span>
              <button
                type="button"
                onclick="StaffApp.logout()"
                class="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">logout</span>
                <span class="hidden sm:inline">Cerrar sesión</span>
              </button>
            </div>
          </header>

          <main class="flex-1 p-4 lg:p-8">
            ${content}
          </main>
        </div>
      </div>
      ${renderEvidenceModal(sel)}
    `;

    if (activeId) {
      const nextEl = document.getElementById(activeId);
      if (nextEl && typeof nextEl.focus === "function") {
        nextEl.focus({ preventScroll: true });
        if (selStart !== null && selEnd !== null && typeof nextEl.setSelectionRange === "function") {
          try {
            nextEl.setSelectionRange(selStart, selEnd);
          } catch {}
        }
      }
    }
  }

  window.StaffApp = {
    setLoginField(field, val) {
      if (field === "email") state.loginEmail = val;
      else state.loginPassword = val;
    },
    submitLogin() {
      const email = state.loginEmail.trim() || "lucia.rojas@colegio.edu.pe";
      const isTutor = /diego|tutor/i.test(email);
      const name = isTutor ? "Prof. Diego Morales" : "Lic. Lucía Rojas";
      const roleTitle = isTutor ? "Docente Tutor · 3.º B" : "Psicología Escolar";
      state.session = SafePulse.setSession("staff", { email, name, roleTitle });
      SafePulse.showToast(`Sesión iniciada como ${name}`);
      render();
    },
    quickDemoLogin(preset) {
      if (preset === "tutor") {
        state.loginEmail = "diego.morales@colegio.edu.pe";
        state.loginPassword = "••••••••";
        state.session = SafePulse.setSession("staff", {
          email: state.loginEmail,
          name: "Prof. Diego Morales",
          roleTitle: "Docente Tutor · 3.º B"
        });
      } else {
        state.loginEmail = "lucia.rojas@colegio.edu.pe";
        state.loginPassword = "••••••••";
        state.session = SafePulse.setSession("staff", {
          email: state.loginEmail,
          name: "Lic. Lucía Rojas",
          roleTitle: "Psicología Escolar"
        });
      }
      SafePulse.showToast(`Sesión iniciada como ${state.session.name}`);
      render();
    },
    logout() {
      SafePulse.clearSession("staff");
      state.session = null;
      state.mobileDrawerOpen = false;
      SafePulse.showToast("Sesión institucional cerrada");
      render();
    },
    setView(v) {
      state.view = v;
      state.mobileDrawerOpen = false;
      render();
    },
    toggleMobileDrawer(open) {
      state.mobileDrawerOpen = open;
      render();
    },
    selectReport(id) {
      state.selectedId = id;
      state.detailTab = "summary";
      render();
    },
    openReportFromTable(id) {
      state.selectedId = id;
      state.view = "inbox";
      state.detailTab = "summary";
      render();
    },
    setSearch(val) {
      state.search = val;
      render();
    },
    setCasesSearch(val) {
      state.casesSearch = val;
      render();
    },
    setSeverityFilter(val) {
      state.severityFilter = val;
      render();
    },
    setStatusFilter(val) {
      state.statusFilter = val;
      render();
    },
    setDetailTab(tab) {
      state.detailTab = tab;
      render();
    },
    updateSeverity(id, severity) {
      const time = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        severity,
        audit: [{ time, text: `Severidad actualizada a: ${severity}` }, ...(r.audit || [])]
      }));
      SafePulse.showToast(`Severidad actualizada a ${severity}`);
    },
    updateStatus(id, status) {
      const time = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        status,
        audit: [{ time, text: `Estado cambiado a: ${status}` }, ...(r.audit || [])]
      }));
      SafePulse.showToast(`Estado actualizado a ${status}`);
    },
    saveNotes(id, notes) {
      SafePulse.updateReport(id, () => ({ notes }), { silent: true });
      SafePulse.showToast("Notas guardadas");
    },
    setReplyText(val) {
      state.replyText = val;
    },
    sendReply(id) {
      const text = state.replyText.trim();
      if (!text) return;
      const time = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(id, (r) => ({
        messages: [...(r.messages || []), { text, fromStaff: true, time }]
      }));
      state.replyText = "";
      SafePulse.showToast("Mensaje enviado al canal anónimo");
      render();
    },
    openEvidenceModal() {
      const sel = getSelectedReport();
      state.modalNotice = "";
      state.evidenceModalOpen = true;
      if (sel) {
        const time = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
        SafePulse.updateReport(sel.id, (r) => ({
          audit: [{ time, text: "Evidencia abierta en visor seguro" }, ...(r.audit || [])]
        }));
      }
      render();
    },
    closeEvidenceModal() {
      state.evidenceModalOpen = false;
      state.modalNotice = "";
      render();
    },
    blockDownload() {
      state.modalNotice = "Descarga local bloqueada por protocolo de protección de datos.";
      render();
    },
    exportSummary() {
      const reports = getReports();
      const byStatus = {
        Pendiente: reports.filter((r) => r.status === "Pendiente").length,
        "En revisión": reports.filter((r) => r.status === "En revisión").length,
        Atendido: reports.filter((r) => r.status === "Atendido").length
      };
      const payload = [
        "SafePulse - Resumen Estadístico Anonimizado",
        `Total de casos: ${reports.length}`,
        `Pendientes: ${byStatus.Pendiente} | En revisión: ${byStatus["En revisión"]} | Atendidos: ${byStatus.Atendido}`,
        "",
        ...reports.map((r) => `#${r.id} | ${r.type} | Severidad: ${r.severity} | Estado: ${r.status}`)
      ].join("\n");

      try {
        const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "safepulse-resumen-anonimizado.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {}

      state.exportNotice = "Reporte estadístico anonimizado descargado sin datos identificatorios.";
      SafePulse.showToast("Reporte anonimizado listo");
      render();
    },
    setMetricsPeriod(val) {
      state.metricsPeriod = val;
      render();
    }
  };

  render();
})();