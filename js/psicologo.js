(function () {
  const root = document.getElementById("staff-root");

  const state = {
    authenticated: false,
    email: "lucia.rojas@institucion.edu.pe",
    password: "••••••••••",
    staffRole: "Psicólogo/a escolar",
    loginError: false,
    activeSection: "Panel general",
    searchQuery: "",
    filterSeverity: "Todas",
    selectedReportId: "SP-2041",
    ticketChatInput: "",
    mobileTab: "Alertas",
    mobileSeverity: "Todas"
  };

  function getReports() {
    return SafePulse.getDB().reports || [];
  }

  function getSelectedReport() {
    const reports = getReports();
    return reports.find((r) => r.id === state.selectedReportId) || reports[0];
  }

  setInterval(() => {
    if (!state.authenticated) return;
    document.querySelectorAll("[data-rel-time]").forEach((el) => {
      const ts = Number(el.getAttribute("data-rel-time"));
      if (ts) el.textContent = SafePulse.formatRelativeTime(ts);
    });
  }, 15000);

  window.addEventListener("storage", (e) => {
    if (e.key === "safepulse_db_v1" && state.authenticated) {
      render();
    }
  });

  function renderLogin() {
    return `
      <main class="min-h-screen bg-[#f8fafc] text-[#334155] lg:grid lg:grid-cols-2">
        <section class="relative flex min-h-screen w-full flex-col justify-center bg-white p-6 lg:px-[9vw]">
          <a
            href="../index.html"
            class="absolute left-6 top-6 flex min-h-11 items-center gap-2 text-[13px] font-semibold text-slate-500 transition-colors hover:text-[#0284c7] lg:left-10"
          >
            <span class="material-symbols-rounded text-[20px]" aria-hidden="true">arrow_back</span>
            Volver a roles
          </a>

          <div class="flex items-center gap-3">
            <span class="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#20a7df] text-white">
              ${SafePulse.svg("shield", 22)}
            </span>
            <span class="text-[25px] font-bold tracking-[-0.03em] text-slate-700">SafePulse</span>
          </div>

          <div class="mt-8">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-3 py-1.5 text-[11px] font-bold text-[#0284c7]">
              <span class="material-symbols-rounded text-[16px]" aria-hidden="true">domain</span>
              ACCESO INSTITUCIONAL · CONVIVENCIA ESCOLAR
            </span>
            <h1 class="mt-4 text-[29px] font-extrabold tracking-[-0.04em] text-slate-700">
              Psicólogo/Tutor
            </h1>
            <p class="mt-2 text-[14px] leading-relaxed text-slate-500">
              Ingresa con tus credenciales institucionales para acceder al panel de convivencia escolar.
            </p>
          </div>

          <form class="mt-7 space-y-4" onsubmit="StaffApp.submitLogin(event)">
            <label class="block">
              <span class="text-[13px] font-bold text-slate-700">Correo institucional</span>
              <span class="mt-2 flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 focus-within:border-sky-400 focus-within:bg-white">
                <span class="material-symbols-rounded text-[20px] text-slate-400" aria-hidden="true">mail</span>
                <input
                  type="email"
                  value="${state.email}"
                  oninput="StaffApp.setEmail(this.value)"
                  placeholder="nombre@institucion.edu.pe"
                  class="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
                />
              </span>
            </label>

            <label class="block">
              <span class="text-[13px] font-bold text-slate-700">Contraseña</span>
              <span class="mt-2 flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 focus-within:border-sky-400 focus-within:bg-white">
                <span class="material-symbols-rounded text-[20px] text-slate-400" aria-hidden="true">lock</span>
                <input
                  type="password"
                  value="${state.password}"
                  oninput="StaffApp.setPassword(this.value)"
                  placeholder="Ingresa tu contraseña"
                  class="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
                />
              </span>
            </label>

            <label class="block">
              <span class="text-[13px] font-bold text-slate-700">Rol institucional</span>
              <select
                onchange="StaffApp.setStaffRole(this.value)"
                class="mt-2 h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-semibold outline-none focus:border-sky-400"
              >
                <option value="Psicólogo/a escolar" ${state.staffRole === "Psicólogo/a escolar" ? "selected" : ""}>Psicólogo/a escolar</option>
                <option value="Docente tutor/a" ${state.staffRole === "Docente tutor/a" ? "selected" : ""}>Docente tutor/a</option>
              </select>
            </label>

            ${state.loginError ? `
              <p class="rounded-xl bg-rose-50 px-4 py-3 text-[12px] font-medium text-rose-700">
                Completa correo institucional, contraseña y rol.
              </p>
            ` : ""}

            <button
              type="submit"
              class="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#0284c7] text-[14px] font-bold text-white shadow-md shadow-sky-200 transition-colors hover:bg-sky-700"
            >
              Ingresar al panel
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">arrow_forward</span>
            </button>
          </form>
        </section>

        <aside class="hidden min-h-screen flex-col justify-center bg-gradient-to-br from-[#e0f2fe] to-[#d1fae5] p-[8vw] lg:flex">
          <span class="grid h-16 w-16 place-items-center rounded-2xl bg-white text-[#0284c7] shadow-sm">
            <span class="material-symbols-rounded text-[34px]" aria-hidden="true">verified_user</span>
          </span>
          <h2 class="mt-7 text-[28px] font-extrabold text-slate-800">
            Un acceso seguro para cuidar a tu comunidad
          </h2>
          <p class="mt-4 text-[16px] leading-7 text-slate-600">
            La identidad de los estudiantes permanece oculta mediante alias y códigos PIN. Cada acceso, cambio de estado y visualización de evidencia queda auditado.
          </p>
          <div class="mt-8 rounded-2xl bg-white/80 p-5">
            <p class="font-bold text-[#0369a1]">Privacidad institucional · Bienestar Estudiantil</p>
            <p class="mt-2 text-[13px] leading-5 text-slate-600">
              Solo personal de psicología y tutoría autorizado puede gestionar las alertas anonimizadas.
            </p>
          </div>
        </aside>
      </main>
    `;
  }

  function renderMobileTriage() {
    const reports = getReports();
    const filteredMobile = reports.filter(
      (r) => state.mobileSeverity === "Todas" || r.severity === state.mobileSeverity
    );
    const priorityReport = filteredMobile[0];
    const selectedReport = getSelectedReport();
    const tabs = [
      { id: "Alertas", icon: "notifications" },
      { id: "Casos", icon: "folder_open" },
      { id: "Analítica", icon: "monitoring" },
      { id: "Perfil", icon: "person" }
    ];

    let content = "";
    if (state.mobileTab === "Alertas") {
      content = `
        <div class="space-y-3">
          <div class="flex gap-1.5 overflow-x-auto pb-1">
            ${["Todas", "Alta", "Media", "Baja"].map((sev) => `
              <button
                type="button"
                onclick="StaffApp.setMobileSeverity('${sev}')"
                class="h-9 shrink-0 rounded-full px-3.5 text-[12px] font-bold ${state.mobileSeverity === sev ? "bg-[#0284c7] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}"
              >
                ${sev === "Todas" ? "Todas" : `Severidad ${sev}`}
              </button>
            `).join("")}
          </div>

          ${priorityReport ? `
            <section onclick="StaffApp.openMobileCase('${priorityReport.id}')" class="cursor-pointer rounded-2xl bg-[#fee2e2] p-4 ring-1 ring-rose-200">
              <span class="rounded-full bg-[#b91c1c] px-3 py-1 text-[11px] font-bold text-white">
                Más reciente · #${priorityReport.id}
              </span>
              <h2 class="mt-2.5 text-[16px] font-bold text-slate-800">${priorityReport.type}</h2>
              <p class="mt-1 text-[12px] text-[#b91c1c]">
                Severidad ${priorityReport.severity} · <span data-rel-time="${priorityReport.createdAt}">${SafePulse.formatRelativeTime(priorityReport.createdAt)}</span>
              </p>
            </section>
          ` : ""}
          ${filteredMobile.map((r) => `
            <article onclick="StaffApp.openMobileCase('${r.id}')" class="cursor-pointer rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <div class="flex justify-between gap-3">
                <div class="min-w-0">
                  <p class="font-bold text-slate-800">#${r.id} · <span data-rel-time="${r.createdAt}" class="text-[11px] font-normal text-slate-400">${SafePulse.formatRelativeTime(r.createdAt)}</span></p>
                  <p class="mt-1 truncate text-[12px] text-slate-500">${r.type}</p>
                </div>
                <span class="h-fit shrink-0 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">${r.severity}</span>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    } else if (state.mobileTab === "Casos" && selectedReport) {
      content = `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-[17px] font-bold">Caso #${selectedReport.id}</h2>
            <select
              onchange="StaffApp.setTicketStatus(this.value)"
              class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold"
            >
              <option ${selectedReport.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
              <option ${selectedReport.status === "En revisión" ? "selected" : ""}>En revisión</option>
              <option ${selectedReport.status === "Atendido" ? "selected" : ""}>Atendido</option>
            </select>
          </div>
          <section class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <p class="text-[12px] font-bold text-[#0284c7]">${selectedReport.type}</p>
            <p class="mt-2 text-[13px] leading-relaxed text-slate-700">${selectedReport.description}</p>
            <div class="mt-3 grid h-32 place-items-center rounded-xl bg-[#e0f2fe] text-center font-bold text-slate-500">
              ${selectedReport.fileName ? `📎 ${selectedReport.fileName}<br><span class="text-[11px] font-normal">EXIF eliminado</span>` : "Sin archivo adjunto"}
            </div>
          </section>
          <section class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h3 class="text-[14px] font-bold">Chat seguro con estudiante</h3>
            <div class="mt-2 flex flex-col gap-2">
              ${(selectedReport.messages || []).map((m) => `
                <div class="w-fit max-w-[85%] rounded-xl px-3 py-2 text-[12px] ${m.fromStaff ? "ml-auto bg-sky-100 text-sky-900" : "bg-slate-100 text-slate-700"}">
                  ${m.text}
                </div>
              `).join("")}
            </div>
            <div class="mt-3 flex gap-2">
              <input
                value="${state.ticketChatInput}"
                oninput="StaffApp.setTicketChatInput(this.value)"
                placeholder="Responder..."
                class="h-11 flex-1 rounded-xl border border-slate-200 px-3 text-[13px] outline-none"
              />
              <button type="button" onclick="StaffApp.sendTicketMessage()" class="h-11 rounded-xl bg-[#0284c7] px-4 font-bold text-white">
                Enviar
              </button>
            </div>
          </section>
        </div>
      `;
    } else if (state.mobileTab === "Analítica") {
      const pendingCount = reports.filter((r) => r.status === "Pendiente").length;
      const reviewCount = reports.filter((r) => r.status === "En revisión").length;
      content = `
        <div class="space-y-3">
          ${[
            ["Total reportes activos", String(reports.length)],
            ["Pendientes de triaje", String(pendingCount)],
            ["En revisión", String(reviewCount)]
          ].map(([l, v]) => `
            <article class="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <p class="text-[12px] text-slate-500">${l}</p>
              <strong class="mt-2 block text-[28px] text-slate-800">${v}</strong>
            </article>
          `).join("")}
        </div>
      `;
    } else {
      content = `
        <div class="space-y-3">
          <section class="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h2 class="font-bold text-slate-800">Perfil institucional</h2>
            <p class="mt-1 text-[12px] text-slate-500">Lucía Rojas · ${state.staffRole}</p>
          </section>
          <div class="rounded-2xl bg-white px-4 py-2 ring-1 ring-slate-200">
            ${SafePulse.renderDarkModeSwitch()}
          </div>
          <a
            href="../index.html"
            class="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-bold text-slate-700"
          >
            <span class="material-symbols-rounded text-[19px]" aria-hidden="true">switch_account</span>
            Cambiar de rol
          </a>
          <button
            type="button"
            onclick="StaffApp.logout()"
            class="h-12 w-full rounded-xl bg-[#fee2e2] font-bold text-[#b91c1c]"
          >
            Cerrar sesión segura
          </button>
        </div>
      `;
    }

    return `
      <div class="flex min-h-[100svh] flex-col bg-[#f8fafc] text-[#334155] lg:hidden">
        <header class="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-[#0284c7] text-white">
            ${SafePulse.svg("shield", 21)}
          </span>
          <div>
            <p class="text-[11px] font-bold text-[#0284c7]">SafePulse · Bienestar Estudiantil</p>
            <h1 class="font-extrabold">Triaje escolar</h1>
          </div>
        </header>
        <main class="min-h-0 flex-1 overflow-y-auto p-4 pb-6">
          ${content}
        </main>
        <nav class="grid h-[76px] shrink-0 grid-cols-4 border-t border-slate-200 bg-white px-1">
          ${tabs.map((t) => `
            <button
              type="button"
              ${state.mobileTab === t.id ? 'aria-current="page"' : ""}
              onclick="StaffApp.setMobileTab('${t.id}')"
              class="flex flex-col items-center justify-center gap-1 rounded-xl text-[12px] font-bold ${state.mobileTab === t.id ? "text-[#0284c7]" : "text-slate-400"}"
            >
              <span class="material-symbols-rounded" aria-hidden="true">${t.icon}</span>
              ${t.id}
            </button>
          `).join("")}
        </nav>
      </div>
    `;
  }

  function renderDesktopDashboard() {
    const reports = getReports();
    const selectedReport = getSelectedReport();

    const navItems = [
      { label: "Panel general", icon: "dashboard" },
      { label: "Buzón de alertas", icon: "inbox", count: reports.length },
      { label: "Gestión de tickets", icon: "ticket" },
      { label: "Métricas preventivas", icon: "chart" },
      { label: "Configuración", icon: "settings" }
    ];

    const filteredOverview = reports.filter((r) => {
      const q = state.searchQuery.trim().toLowerCase();
      return !q || r.id.toLowerCase().includes(q) || r.type.toLowerCase().includes(q);
    });

    let sectionHtml = "";

    if (state.activeSection === "Buzón de alertas") {
      const visibleInbox = reports.filter((r) => {
        const q = state.searchQuery.trim().toLowerCase();
        return (state.filterSeverity === "Todas" || r.severity === state.filterSeverity) &&
          (!q || r.id.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
      });

      const sevBadge = {
        Alta: "bg-rose-100 text-rose-600",
        Media: "bg-amber-100 text-amber-700",
        Baja: "bg-emerald-100 text-emerald-700"
      };

      sectionHtml = `
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div class="flex items-center gap-3">
            <h2 class="text-[18px] font-bold text-slate-800">Bandeja principal de reportes</h2>
            <span class="rounded-full bg-sky-100 px-3 py-1 text-[12px] font-bold text-[#0284c7]">${visibleInbox.length} casos</span>
          </div>
          <select
            onchange="StaffApp.setFilterSeverity(this.value)"
            class="h-[46px] min-w-[180px] rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-slate-700 outline-none"
          >
            <option value="Todas" ${state.filterSeverity === "Todas" ? "selected" : ""}>Severidad: Todas</option>
            <option value="Alta" ${state.filterSeverity === "Alta" ? "selected" : ""}>Alta</option>
            <option value="Media" ${state.filterSeverity === "Media" ? "selected" : ""}>Media</option>
            <option value="Baja" ${state.filterSeverity === "Baja" ? "selected" : ""}>Baja</option>
          </select>
        </div>

        <section class="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table class="w-full min-w-[780px] border-collapse text-left">
            <thead class="h-11 bg-slate-50 text-[12px] font-semibold uppercase tracking-[0.02em] text-slate-500">
              <tr>
                <th class="px-5">Código PIN</th>
                <th>Remitente</th>
                <th>Tipología</th>
                <th>Severidad</th>
                <th>Recibido</th>
                <th>Estado</th>
                <th class="px-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              ${visibleInbox.map((r, idx) => `
                <tr class="h-[80px] border-t border-slate-200 text-[14px] ${idx === 0 && r.severity === "Alta" ? "bg-rose-50/60" : "bg-white"}">
                  <td class="px-5">
                    <span class="font-bold text-slate-800">#${r.id}</span>
                    ${r.featured ? `<span class="mt-1 block w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold ${r.featured === "Atención Emocional" ? "bg-rose-600 text-white" : "bg-amber-100 text-amber-700"}">${r.featured}</span>` : ""}
                  </td>
                  <td class="text-slate-500">${r.anonymous ? "Identidad oculta" : "Colibrí Azul"}</td>
                  <td class="font-medium text-slate-800">${r.type}</td>
                  <td><span class="rounded-full px-3 py-1 text-[12px] font-semibold ${sevBadge[r.severity] || sevBadge.Media}">${r.severity}</span></td>
                  <td class="font-medium text-slate-500" data-rel-time="${r.createdAt}">${SafePulse.formatRelativeTime(r.createdAt)}</td>
                  <td><span class="rounded-full bg-slate-100 px-3 py-1 text-[12px] font-medium text-slate-600">${r.status}</span></td>
                  <td class="px-5 text-right">
                    <button
                      type="button"
                      onclick="StaffApp.openTicket('${r.id}')"
                      class="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#0284c7] px-3.5 text-[13px] font-semibold text-[#0284c7] hover:bg-[#0284c7] hover:text-white"
                    >
                      Revisar ${SafePulse.svg("arrow", 16)}
                    </button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          ${visibleInbox.length === 0 ? `<div class="grid min-h-[200px] place-items-center text-slate-500">No hay reportes que coincidan con el filtro.</div>` : ""}
        </section>
      `;
    } else if (state.activeSection === "Gestión de tickets" && selectedReport) {
      sectionHtml = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-[14px] text-slate-500">Gestión de tickets › Caso #${selectedReport.id}</p>
          <select
            onchange="StaffApp.openTicket(this.value)"
            class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-bold text-slate-700"
          >
            ${reports.map((r) => `<option value="${r.id}" ${r.id === selectedReport.id ? "selected" : ""}>Caso #${r.id} · ${r.type}</option>`).join("")}
          </select>
        </div>

        <div class="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3">
            <h2 class="text-[25px] font-bold text-slate-800">Caso #${selectedReport.id}</h2>
            <span class="rounded-full bg-rose-100 px-3 py-1 text-[12px] font-semibold text-rose-600">${selectedReport.severity}</span>
            ${selectedReport.featured ? `
              <span class="flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1.5 text-[12px] font-semibold text-white">
                ${SafePulse.svg("heart", 13, "", true)} ${selectedReport.featured}
              </span>
            ` : ""}
            <span class="text-[14px] text-slate-500">
              Recibido <span data-rel-time="${selectedReport.createdAt}">${SafePulse.formatRelativeTime(selectedReport.createdAt)}</span>
            </span>
          </div>
          <div class="flex flex-wrap gap-3">
            <select
              onchange="StaffApp.setTicketStatus(this.value)"
              class="h-[44px] rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-slate-700"
            >
              <option ${selectedReport.status === "Pendiente" ? "selected" : ""}>Pendiente</option>
              <option ${selectedReport.status === "En revisión" ? "selected" : ""}>En revisión</option>
              <option ${selectedReport.status === "Atendido" ? "selected" : ""}>Atendido</option>
            </select>
            <button
              type="button"
              onclick="StaffApp.logTicketAction('Citación institucional preparada para apoderados')"
              class="flex h-[44px] items-center gap-2 rounded-xl border-2 border-[#0284c7] bg-white px-5 text-[14px] font-semibold text-[#0284c7] hover:bg-sky-50"
            >
              ${SafePulse.svg("calendar", 18)} Citar apoderados
            </button>
            <button
              type="button"
              onclick="StaffApp.logTicketAction('Caso derivado al docente tutor de aula')"
              class="flex h-[44px] items-center gap-2 rounded-xl bg-[#0284c7] px-5 text-[14px] font-semibold text-white shadow-sm hover:bg-sky-700"
            >
              ${SafePulse.svg("mail", 18)} Derivar al docente tutor
            </button>
          </div>
        </div>

        <div class="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(340px,1fr)]">
          <div class="space-y-4">
            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div class="flex items-center justify-between">
                <h3 class="text-[18px] font-bold text-slate-800">Descripción del reporte</h3>
                <span class="rounded-full bg-sky-50 px-3 py-1 text-[12px] font-bold text-[#0284c7]">${selectedReport.type}</span>
              </div>
              <p class="mt-3 text-[15px] leading-6 text-slate-700">
                ${selectedReport.description}
              </p>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[18px] font-bold text-slate-800">Evidencia · Visor seguro</h3>
              <div class="mt-3 rounded-xl bg-gradient-to-br from-sky-100 via-sky-50 to-emerald-100 p-5">
                <div class="grid h-[150px] place-items-center rounded-xl border border-white/80 bg-white/50 text-center">
                  <div>
                    <span class="block text-[20px] font-bold text-slate-600">
                      ${selectedReport.fileName ? `Archivo adjunto: ${selectedReport.fileName}` : "SafePulse · Sin archivo adjunto"}
                    </span>
                    <span class="mt-1 block text-[12px] text-slate-500">Marca de agua dinámica · Visor protegido</span>
                  </div>
                </div>
              </div>
              <div class="mt-3 flex flex-wrap gap-2">
                <span class="rounded-full bg-slate-100 px-3 py-1 text-[12px] text-slate-500">🔒 Descarga bloqueada</span>
                <span class="rounded-full bg-slate-100 px-3 py-1 text-[12px] text-slate-500">Metadatos EXIF eliminados</span>
              </div>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[18px] font-bold text-slate-800">Chat asíncrono con el denunciante</h3>
              <p class="mt-1 text-[12px] text-slate-500">Conversación protegida · Código PIN #${selectedReport.id}</p>
              <div class="mt-3 flex flex-col gap-2">
                ${(selectedReport.messages || []).map((m) => `
                  <div class="w-fit max-w-[80%] rounded-2xl px-4 py-2.5 text-[14px] ${m.fromStaff ? "ml-auto bg-sky-100 text-sky-900" : "bg-slate-100 text-slate-700"}">
                    <p>${m.text}</p>
                    <span class="mt-1 block text-right text-[10px] opacity-60">${m.time || ""}</span>
                  </div>
                `).join("")}
              </div>
              <div class="mt-3 flex gap-3">
                <input
                  value="${state.ticketChatInput}"
                  oninput="StaffApp.setTicketChatInput(this.value)"
                  onkeydown="if(event.key==='Enter') StaffApp.sendTicketMessage()"
                  placeholder="Escribe un mensaje de acompañamiento..."
                  class="h-[44px] flex-1 rounded-full border border-slate-200 px-5 text-[14px] outline-none focus:border-sky-400"
                />
                <button
                  type="button"
                  onclick="StaffApp.sendTicketMessage()"
                  aria-label="Enviar mensaje"
                  class="grid h-[44px] w-[62px] place-items-center rounded-full bg-[#0284c7] text-white"
                >
                  ${SafePulse.svg("send", 20)}
                </button>
              </div>
            </section>
          </div>

          <div class="space-y-4">
            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[18px] font-bold text-slate-800">Notas clínicas privadas</h3>
              <textarea
                oninput="StaffApp.setClinicalNotes(this.value)"
                placeholder="Escribe observaciones clínicas confidenciales..."
                class="mt-3 h-[160px] w-full resize-none rounded-xl border border-slate-200 p-4 text-[14px] leading-6 text-slate-700 outline-none focus:border-sky-400"
              >${selectedReport.notes || ""}</textarea>
              <p class="mt-2 flex items-center gap-1.5 text-[12px] text-slate-500">
                ${SafePulse.svg("cloud", 15, "text-emerald-600")}
                Autoguardado · Solo visible para Psicología escolar
              </p>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[18px] font-bold text-slate-800">Bitácora de auditoría</h3>
              <ol class="mt-4 space-y-3 text-[14px]">
                ${(selectedReport.audit || []).map((a) => `
                  <li class="flex gap-3">
                    <span class="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0284c7]"></span>
                    <div>
                      <p class="text-[12px] text-slate-400">${a.time}</p>
                      <p>${a.text}</p>
                    </div>
                  </li>
                `).join("")}
              </ol>
            </section>
          </div>
        </div>
      `;
    } else if (state.activeSection === "Métricas preventivas") {
      const grades = [
        ["1.º secundaria", 34],
        ["2.º secundaria", 49],
        ["3.º secundaria", 68],
        ["4.º secundaria", 42],
        ["5.º secundaria", 27]
      ];
      sectionHtml = `
        <div class="space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-[22px] font-bold text-slate-800">Métricas preventivas · Convivencia Escolar</h2>
              <p class="mt-1 text-[13px] text-slate-500">Datos agregados y anonimizados del periodo escolar 2026</p>
            </div>
            <div class="flex gap-2">
              <button type="button" onclick="window.print()" class="h-11 rounded-xl border border-sky-200 bg-white px-4 text-[13px] font-bold text-[#0284c7]">
                Exportar PDF
              </button>
              <button type="button" onclick="StaffApp.exportCSV()" class="h-11 rounded-xl bg-[#0284c7] px-4 text-[13px] font-bold text-white">
                Exportar Excel (CSV)
              </button>
            </div>
          </div>

          <div class="grid gap-5 xl:grid-cols-2">
            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[17px] font-bold">Alertas por grado (Secundaria)</h3>
              <div class="mt-5 space-y-4">
                ${grades.map(([g, val], i) => `
                  <div>
                    <div class="flex justify-between text-[13px] font-semibold">
                      <span>${g}</span>
                      <span>${12 + i} años · ${val} reportes</span>
                    </div>
                    <div class="mt-2 h-3 rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-[#0284c7]" style="width: ${val}%"></div>
                    </div>
                  </div>
                `).join("")}
              </div>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 class="text-[17px] font-bold">Mapa de calor horario</h3>
              <p class="mt-1 text-[13px] text-slate-500">Concentración de alertas por franja horaria</p>
              <div class="mt-5 grid grid-cols-6 gap-2">
                ${Array.from({ length: 24 }, (_, i) => `
                  <span class="h-12 rounded-xl ${i % 7 === 0 ? "bg-[#b91c1c]" : i % 4 === 0 ? "bg-amber-400" : i % 3 === 0 ? "bg-sky-400" : "bg-sky-100"}"></span>
                `).join("")}
              </div>
              <div class="mt-4 flex justify-between text-[12px] text-slate-500">
                <span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span>
              </div>
            </section>
          </div>
        </div>
      `;
    } else if (state.activeSection === "Configuración") {
      sectionHtml = `
        <section class="max-w-[680px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 class="text-[22px] font-bold text-slate-800">Configuración institucional</h2>
          <p class="mt-1 text-[14px] text-slate-500">
            Ajustes de visualización y sesión para <strong>Lucía Rojas</strong> (${state.staffRole}).
          </p>
          <div class="mt-5 rounded-xl bg-slate-50 px-4 py-2">
            ${SafePulse.renderDarkModeSwitch()}
          </div>
          <div class="mt-5 flex flex-wrap gap-3 border-t border-slate-200 pt-5">
            <a
              href="../index.html"
              class="flex h-11 items-center gap-2 rounded-xl bg-[#0284c7] px-5 text-[14px] font-bold text-white shadow-sm hover:bg-sky-700"
            >
              <span class="material-symbols-rounded text-[19px]" aria-hidden="true">switch_account</span>
              Cambiar de rol
            </a>
            <button
              type="button"
              onclick="StaffApp.logout()"
              class="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-[14px] font-bold text-slate-700 hover:bg-slate-50"
            >
              <span class="material-symbols-rounded text-[19px]" aria-hidden="true">logout</span>
              Cerrar sesión
            </button>
          </div>
        </section>
      `;
    } else {
      const priorityBadge = {
        Alta: "bg-rose-100 text-rose-600",
        Media: "bg-amber-100 text-amber-700",
        Baja: "bg-emerald-100 text-emerald-700"
      };

      const totalCases = 38 + reports.length;
      const pendingCases = reports.filter((r) => r.status === "Pendiente").length;
      const inReviewCases = reports.filter((r) => r.status === "En revisión").length;
      const closedCases = 33 + reports.filter((r) => r.status === "Atendido").length;

      sectionHtml = `
        <section class="grid gap-5 md:grid-cols-3">
          <article class="flex min-h-[120px] items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm">
            <span class="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-2xl bg-[#e0f2fe] text-[#0284c7]">
              ${SafePulse.svg("folder", 28)}
            </span>
            <div>
              <p class="text-[15px] text-slate-500">Total de casos</p>
              <p class="text-[36px] font-bold leading-none text-slate-800">${totalCases}</p>
              <p class="mt-1 text-[13px] text-slate-500">Sincronizado en tiempo real</p>
            </div>
          </article>
          <article class="flex min-h-[120px] items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm">
            <span class="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
              ${SafePulse.svg("alert", 28)}
            </span>
            <div>
              <p class="text-[15px] text-slate-500">Pendientes</p>
              <p class="text-[36px] font-bold leading-none text-slate-800">${pendingCases}</p>
              <p class="mt-1 text-[13px] text-slate-500">Requieren atención inicial</p>
            </div>
          </article>
          <article class="flex min-h-[120px] items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 shadow-sm">
            <span class="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-2xl bg-[#d1fae5] text-[#059669]">
              ${SafePulse.svg("check", 28)}
            </span>
            <div>
              <p class="text-[15px] text-slate-500">Cerrados</p>
              <p class="text-[36px] font-bold leading-none text-slate-800">${closedCases}</p>
              <p class="mt-1 text-[13px] text-slate-500">Seguimiento completado</p>
            </div>
          </article>
        </section>

        <div class="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,2.08fr)_minmax(320px,1fr)]">
          <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="text-[20px] font-bold text-slate-800">Alertas prioritarias en tiempo real</h2>
              <button
                type="button"
                onclick="StaffApp.setSection('Buzón de alertas')"
                class="flex min-h-11 items-center gap-1 text-[14px] font-semibold text-[#0284c7] hover:underline"
              >
                Ver todas ${SafePulse.svg("arrow", 15)}
              </button>
            </div>
            <div class="space-y-3">
              ${filteredOverview.slice(0, 5).map((r, idx) => `
                <article class="flex min-h-[108px] items-center gap-4 rounded-2xl border px-5 py-4 ${idx === 0 && r.severity === "Alta" ? "border-rose-200 bg-rose-50/60" : "border-slate-200 bg-white"}">
                  <span class="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#e0f2fe] text-[#0284c7]">
                    ${SafePulse.svg("eyeOff", 24)}
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="text-[16px] text-slate-500"><strong class="font-bold text-slate-800">Reporte #${r.id}</strong> · Anónimo</p>
                    <p class="truncate text-[14px] text-slate-500">${r.type} · <span data-rel-time="${r.createdAt}">${SafePulse.formatRelativeTime(r.createdAt)}</span></p>
                    <div class="mt-1.5 flex flex-wrap gap-2">
                      <span class="rounded-full px-3 py-1 text-[12px] font-semibold ${priorityBadge[r.severity] || priorityBadge.Media}">${r.severity}</span>
                      ${r.featured ? `<span class="flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-[12px] font-semibold text-white">${SafePulse.svg("heart", 12, "", true)} ${r.featured}</span>` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    onclick="StaffApp.openTicket('${r.id}')"
                    class="flex min-h-11 min-w-[120px] items-center justify-center gap-2 rounded-xl border-2 border-[#0284c7] px-4 text-[14px] font-semibold text-[#0284c7] hover:bg-[#0284c7] hover:text-white"
                  >
                    Revisar ${SafePulse.svg("arrow", 17)}
                  </button>
                </article>
              `).join("")}
            </div>
          </section>

          <div class="space-y-6">
            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="text-[20px] font-bold text-slate-800">Casos por estado</h2>
              <div class="mt-5 grid grid-cols-3 items-end gap-4">
                ${[
                  ["Pendiente", pendingCases, "bg-amber-400"],
                  ["En revisión", inReviewCases, "bg-[#0284c7]"],
                  ["Atendido", closedCases, "bg-[#059669]"]
                ].map(([lbl, val, col]) => `
                  <div class="text-center">
                    <strong class="text-[18px]">${val}</strong>
                    <div class="mt-2 flex h-28 items-end rounded-xl bg-slate-50 p-2">
                      <span class="w-full rounded-lg ${col}" style="height: ${Math.min(100, Math.max(12, Number(val) * 3))}%"></span>
                    </div>
                    <p class="mt-2 text-[12px] font-semibold text-slate-500">${lbl}</p>
                  </div>
                `).join("")}
              </div>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 class="mb-4 text-[20px] font-bold text-slate-800">Accesos rápidos</h2>
              <div class="space-y-3">
                ${[
                  ["Ir al Buzón de alertas", "inbox", "Buzón de alertas"],
                  ["Ir a Gestión de tickets", "ticket", "Gestión de tickets"],
                  ["Ver métricas preventivas", "chart", "Métricas preventivas"]
                ].map(([lbl, ic, target]) => `
                  <button
                    type="button"
                    onclick="StaffApp.setSection('${target}')"
                    class="flex h-[51px] w-full items-center gap-3 rounded-xl border border-slate-200 px-5 text-left text-[15px] font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50"
                  >
                    ${SafePulse.svg(ic, 20, "text-[#0284c7]")}
                    ${lbl}
                  </button>
                `).join("")}
              </div>
            </section>
          </div>
        </div>
      `;
    }

    return `
      <div class="hidden min-h-screen bg-[#f8fafc] text-slate-700 lg:block">
        <aside class="fixed inset-y-0 left-0 z-40 flex w-[235px] flex-col border-r border-slate-200 bg-white px-4 py-6">
          <div class="flex items-center gap-3 px-2">
            <span class="grid h-[42px] w-[42px] place-items-center rounded-xl bg-[#20a7df] text-white">
              ${SafePulse.svg("shield", 22)}
            </span>
            <span class="text-[25px] font-bold tracking-[-0.03em] text-slate-700">SafePulse</span>
          </div>

          <nav class="mt-9 space-y-2" aria-label="Navegación institucional">
            ${navItems.map((item) => {
              const selected = state.activeSection === item.label;
              return `
                <button
                  type="button"
                  ${selected ? 'aria-current="page"' : ""}
                  onclick="StaffApp.setSection('${item.label}')"
                  class="flex h-[52px] w-full items-center gap-3.5 rounded-xl px-4 text-left text-[15px] font-medium transition-colors ${selected ? "bg-[#e0f2fe] font-semibold text-[#036b9d]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}"
                >
                  ${SafePulse.svg(item.icon, 20)}
                  <span class="flex-1">${item.label}</span>
                  ${item.count !== undefined ? `<span class="grid h-6 min-w-6 place-items-center rounded-full bg-[#0284c7] px-1.5 text-[12px] font-bold text-white">${item.count}</span>` : ""}
                </button>
              `;
            }).join("")}
          </nav>

          <div class="mt-auto rounded-xl bg-slate-50 p-3">
            <div class="flex items-center gap-3 p-1">
              <span class="grid h-11 w-11 place-items-center rounded-full bg-[#d1fae5] text-[15px] font-bold text-emerald-700">LR</span>
              <div class="min-w-0">
                <p class="truncate text-[14px] font-bold text-slate-700">Lucía Rojas</p>
                <p class="truncate text-[12px] text-slate-500">${state.staffRole}</p>
              </div>
            </div>
            <div class="mt-3 grid gap-1 border-t border-slate-200 pt-2">
              <a
                href="../index.html"
                class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-[13px] font-semibold text-slate-600 hover:bg-white"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">switch_account</span>
                Cambiar de rol
              </a>
              <button
                type="button"
                onclick="StaffApp.logout()"
                class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-[13px] font-semibold text-slate-600 hover:bg-white"
              >
                <span class="material-symbols-rounded text-[18px]" aria-hidden="true">logout</span>
                Cerrar sesión
              </button>
            </div>
          </div>
        </aside>

        <div class="pl-[235px]">
          <header class="sticky top-0 z-20 flex min-h-[84px] items-center gap-4 border-b border-slate-200 bg-white px-10">
            <h1 class="min-w-0 flex-1 truncate text-[26px] font-bold tracking-[-0.02em] text-slate-800">
              ${state.activeSection === "Panel general" ? "Panel general del clima escolar" : state.activeSection}
            </h1>
            <label class="flex h-[46px] w-[316px] items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-5 text-slate-500">
              ${SafePulse.svg("search", 19)}
              <input
                value="${state.searchQuery}"
                oninput="StaffApp.setSearch(this.value)"
                placeholder="Buscar caso o código PIN"
                class="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
              />
            </label>
          </header>

          <main class="mx-auto max-w-[1280px] px-10 py-8">
            ${sectionHtml}
          </main>
        </div>
      </div>
    `;
  }

  function render() {
    if (!state.authenticated) {
      root.innerHTML = renderLogin();
      return;
    }
    root.innerHTML = renderMobileTriage() + renderDesktopDashboard();
  }

  window.StaffApp = {
    setEmail(v) { state.email = v; state.loginError = false; },
    setPassword(v) { state.password = v; state.loginError = false; },
    setStaffRole(v) { state.staffRole = v; state.loginError = false; },
    submitLogin(e) {
      e.preventDefault();
      if (!state.email.trim() || !state.password.trim() || !state.staffRole) {
        state.loginError = true;
        render();
        return;
      }
      state.authenticated = true;
      const latest = getReports()[0];
      if (latest) state.selectedReportId = latest.id;
      render();
    },
    logout() {
      state.authenticated = false;
      render();
    },
    setSection(sec) {
      state.activeSection = sec;
      render();
    },
    openTicket(id) {
      state.selectedReportId = id;
      state.activeSection = "Gestión de tickets";
      render();
    },
    openMobileCase(id) {
      state.selectedReportId = id;
      state.mobileTab = "Casos";
      render();
    },
    setSearch(q) {
      state.searchQuery = q;
      render();
    },
    setFilterSeverity(sev) {
      state.filterSeverity = sev;
      render();
    },
    setTicketStatus(st) {
      const rep = getSelectedReport();
      if (!rep) return;
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(rep.id, (r) => ({
        status: st,
        audit: [{ time: timeStr, text: `Estado actualizado a "${st}"` }, ...(r.audit || [])]
      }));
      SafePulse.showToast(`Estado actualizado a "${st}"`);
      render();
    },
    logTicketAction(actionText) {
      const rep = getSelectedReport();
      if (!rep) return;
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(rep.id, (r) => ({
        audit: [{ time: timeStr, text: actionText }, ...(r.audit || [])]
      }));
      SafePulse.showToast(actionText);
      render();
    },
    exportCSV() {
      const rows = [["ID", "Tipologia", "Severidad", "Estado", "Anonimo"]];
      getReports().forEach((r) => rows.push([r.id, `"${r.type}"`, r.severity, r.status, r.anonymous ? "Si" : "No"]));
      const blob = new Blob([rows.map((e) => e.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "metricas_convivencia_safepulse.csv";
      a.click();
      URL.revokeObjectURL(url);
      SafePulse.showToast("Archivo CSV descargado");
    },
    setClinicalNotes(val) {
      const rep = getSelectedReport();
      if (!rep) return;
      SafePulse.updateReport(rep.id, () => ({ notes: val }));
    },
    setTicketChatInput(val) {
      state.ticketChatInput = val;
    },
    sendTicketMessage() {
      const txt = state.ticketChatInput.trim();
      const rep = getSelectedReport();
      if (!txt || !rep) return;
      const timeStr = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
      SafePulse.updateReport(rep.id, (r) => ({
        messages: [...(r.messages || []), { text: txt, fromStaff: true, time: timeStr }]
      }));
      state.ticketChatInput = "";
      SafePulse.showToast("Mensaje enviado al denunciante anónimo");
      render();
    },
    setMobileTab(t) {
      state.mobileTab = t;
      render();
    },
    setMobileSeverity(s) {
      state.mobileSeverity = s;
      render();
    }
  };

  render();
})();