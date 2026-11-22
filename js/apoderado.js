(function () {
  const root = document.getElementById("guardian-root");

  const state = {
    screen: "registration", // registration | link | summary | safety | cases | messages
    linked: false,
    trialMode: false,
    secondsLeft: 585, // 09:45 en cuenta regresiva
    code: "482 - 915",
    countdownTimer: null,
    // Resumen
    nightBlock: true,
    // Seguridad (HU-038: mapa visible solo con alerta SOS activa)
    sosAlertActive: true,
    mapScale: 1,
    mapDetails: true,
    // Casos / Expediente (HU-042 PIN)
    pinUnlocked: false,
    pinInput: "",
    pinError: false,
    caseTab: "agreements", // history | agreements
    expandedIncident: "SP-2041",
    selectedAgreement: "AC-024",
    signedAgreements: ["AC-018"],
    meetingModalOpen: false,
    meetingDate: "2026-11-24",
    meetingTime: "16:30",
    meetingScheduled: false,
    // Mensajes (HU-041/044)
    chatInput: "",
    attachments: [{ id: "att-1", name: "captura_horario.jpg", url: "" }],
    messages: [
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
    profileMenuOpen: false
  };

  const INCIDENTS = [
    {
      id: "SP-2041",
      type: "Ciberacoso por mensajería",
      date: "20 de noviembre de 2026 · 10:12 a. m.",
      place: "Grupo de mensajería del aula",
      status: "En revisión",
      notes: "El equipo de convivencia entrevistó a Martina y al docente tutor. Se acordó seguimiento semanal con la familia."
    },
    {
      id: "SP-2018",
      type: "Exclusión en actividad grupal",
      date: "03 de noviembre de 2026 · 1:25 p. m.",
      place: "Aula 3.º de secundaria B · I.E. San Martín",
      status: "Atendido",
      notes: "Se realizó mediación en aula y se establecieron grupos rotativos. Martina reportó sentirse más cómoda."
    },
    {
      id: "SP-1987",
      type: "Comentario ofensivo en recreo",
      date: "22 de octubre de 2026 · 11:40 a. m.",
      place: "Patio central",
      status: "Recibido",
      notes: "Antecedente recibido y derivado al departamento de psicología escolar."
    }
  ];

  const AGREEMENTS = [
    {
      id: "AC-024",
      title: "Acta de acuerdo de acompañamiento y convivencia",
      source: "Reunión de tutoría · Caso SP-2041",
      date: "20 de noviembre de 2026 · 12:10 p. m.",
      guardians: ["Carolina Andrea Rojas Fuentes", "Felipe Andrés Quispe Huamán"],
      teachers: ["Diego Alejandro Morales Pérez (Tutor)", "Lucía Rojas (Psicóloga escolar)"],
      commitments: [
        "El docente tutor realizará una conversación de acompañamiento con Martina cada viernes durante cuatro semanas.",
        "La apoderada comunicará oportunamente por este canal trazable cualquier cambio relevante observado en casa.",
        "El equipo docente promoverá dinámicas de integración grupal en el aula de 3.º de secundaria B."
      ]
    },
    {
      id: "AC-018",
      title: "Acta de uso responsable y descanso digital",
      source: "Seguimiento preventivo · Caso SP-2018",
      date: "05 de noviembre de 2026 · 5:10 p. m.",
      guardians: ["Carolina Andrea Rojas Fuentes"],
      teachers: ["Diego Alejandro Morales Pérez (Tutor)", "Camila Fernanda Paredes Vargas"],
      commitments: [
        "La familia y la I.E. San Martín acuerdan respetar el horario de descanso nocturno de 20:00 a 06:00.",
        "El docente tutor reforzará los canales formales de reporte anónimo en clase."
      ]
    }
  ];

  function startCountdown() {
    clearInterval(state.countdownTimer);
    state.countdownTimer = setInterval(() => {
      if (state.screen === "link" && !state.linked && state.secondsLeft > 0) {
        state.secondsLeft -= 1;
        render();
      }
    }, 1000);
  }

  function renderDesktopTrialBanner() {
    if (state.linked) return "";
    return `
      <div class="hidden border-b border-amber-200 bg-amber-100 px-8 py-3 text-amber-800 lg:flex lg:items-center lg:justify-between">
        <div class="flex items-center gap-3">
          <span class="material-symbols-rounded text-[22px]" aria-hidden="true">science</span>
          <div>
            <p class="text-[13px] font-extrabold">Modo prueba parental disponible (HU-033)</p>
            <p class="text-[12px]">Explora la vista previa del portal familiar mientras esperas la aceptación en el dispositivo del estudiante.</p>
          </div>
        </div>
        <button
          type="button"
          onclick="GuardianApp.enterTrialPortal()"
          class="h-10 rounded-xl bg-[#0284c7] px-4 text-[12px] font-bold text-white shadow-sm hover:bg-sky-700"
        >
          Explorar modo prueba
        </button>
      </div>
    `;
  }

  function renderDesktopSidebar() {
    const items = [
      { id: "summary", label: "Resumen de bienestar", icon: "home" },
      { id: "safety", label: "Seguridad y alertas", icon: "shield" },
      { id: "cases", label: "Expediente y actas", icon: "folder_open" },
      { id: "messages", label: "Mensajes y orientación", icon: "chat_bubble" }
    ];

    return `
      <aside class="fixed inset-y-0 left-0 z-20 hidden w-[260px] flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <div class="flex items-center gap-3 px-2 py-2">
          <span class="grid h-11 w-11 place-items-center rounded-xl bg-[#0284c7] text-white">
            <span class="material-symbols-rounded text-[24px]" aria-hidden="true">family_restroom</span>
          </span>
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">SafePulse</p>
            <p class="text-[16px] font-extrabold text-slate-800">Portal Familiar</p>
          </div>
        </div>

        <nav class="mt-7 space-y-2" aria-label="Portal web familiar">
          ${items.map((item) => {
            const selected = state.screen === item.id;
            return `
              <button
                type="button"
                onclick="GuardianApp.navigate('${item.id}')"
                class="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-4 text-left text-[14px] font-bold transition-colors ${selected ? "bg-[#e0f2fe] text-[#0284c7]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}"
              >
                <span class="material-symbols-rounded text-[22px]" aria-hidden="true">${item.icon}</span>
                <span>${item.label}</span>
              </button>
            `;
          }).join("")}
        </nav>

        <div class="mt-auto rounded-2xl bg-[#d1fae5] p-3.5 text-[#047857]">
          <div class="px-1 pb-2">
            <p class="text-[13px] font-extrabold">Carolina Rojas</p>
            <p class="mt-0.5 text-[11px]">Apoderada de Martina · I.E. San Martín</p>
          </div>
          <div class="mt-1 grid gap-1 border-t border-emerald-200 pt-2">
            <div class="px-2 text-[#334155]">
              <p class="mb-1 text-[12px] font-extrabold">Configuración</p>
              ${SafePulse.renderDarkModeSwitch()}
            </div>
            <button
              type="button"
              onclick="GuardianApp.setScreen('link')"
              class="flex min-h-10 items-center gap-2 rounded-xl px-3 text-left text-[12px] font-bold hover:bg-white/60"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">link</span>
              Estado de vinculación
            </button>
            <a
              href="../index.html"
              class="flex min-h-10 items-center gap-2 rounded-xl px-3 text-left text-[12px] font-bold hover:bg-white/60"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">switch_account</span>
              Cambiar de rol
            </a>
          </div>
        </div>
      </aside>
    `;
  }

  function renderMobileBottomNav() {
    const items = [
      { id: "summary", label: "Resumen", icon: "home" },
      { id: "safety", label: "Seguridad", icon: "shield" },
      { id: "cases", label: "Casos", icon: "folder_open" },
      { id: "messages", label: "Mensajes", icon: "chat_bubble" }
    ];
    return `
      <nav class="grid h-[72px] shrink-0 grid-cols-4 border-t border-slate-200 bg-white px-2 pb-1 lg:hidden" aria-label="Navegación móvil Apoderado">
        ${items.map((item) => {
          const selected = state.screen === item.id;
          return `
            <button
              type="button"
              onclick="GuardianApp.navigate('${item.id}')"
              class="flex flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold ${selected ? "text-[#0284c7]" : "text-slate-400"}"
            >
              <span class="material-symbols-rounded text-[23px] ${selected ? "rounded-xl bg-[#e0f2fe] px-3 py-1" : ""}" aria-hidden="true">${item.icon}</span>
              ${item.label}
            </button>
          `;
        }).join("")}
      </nav>
    `;
  }

  function renderRegistration() {
    return `
      <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-7 lg:mx-auto lg:w-full lg:max-w-[720px] lg:px-8 lg:py-8">
        <div class="mt-2">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#d1fae5] px-3 py-1.5 text-[11px] font-bold text-[#047857]">
            <span class="material-symbols-rounded text-[16px]" aria-hidden="true">verified</span>
            Identidad confirmada
          </span>
          <h1 class="mt-3 text-[26px] font-extrabold leading-[1.12] tracking-[-0.04em] text-slate-800">
            Registro y validación institucional
          </h1>
          <p class="mt-2 text-[13px] leading-relaxed text-slate-500">
            Confirmamos tu vínculo con la estudiante registrada en la institución educativa antes de iniciar la vinculación.
          </p>
        </div>

        <section class="mt-5 rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
          <div class="flex items-center gap-3">
            <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e0f2fe] text-[16px] font-extrabold text-[#0284c7]">
              CR
            </span>
            <div>
              <h2 class="text-[15px] font-extrabold text-slate-800">Carolina Andrea Rojas Fuentes</h2>
              <p class="mt-0.5 text-[12px] text-slate-500">Apoderada legal · 3.º de secundaria B</p>
            </div>
          </div>
          <dl class="mt-5 space-y-3 border-t border-slate-100 pt-4 text-[13px]">
            <div class="flex items-start justify-between gap-4">
              <dt class="font-semibold text-slate-400">Correo institucional/familiar</dt>
              <dd class="text-right font-bold text-slate-700">carolina.rojas@gmail.com</dd>
            </div>
            <div class="flex items-start justify-between gap-4">
              <dt class="font-semibold text-slate-400">Estudiante</dt>
              <dd class="text-right font-bold text-slate-700">Martina Quispe Rojas</dd>
            </div>
            <div class="flex items-start justify-between gap-4">
              <dt class="font-semibold text-slate-400">Institución Educativa</dt>
              <dd class="text-right font-bold text-slate-700">I.E. San Martín</dd>
            </div>
            <div class="flex items-start justify-between gap-4">
              <dt class="font-semibold text-slate-400">Fecha de validación</dt>
              <dd class="text-right font-bold text-[#059669]">18 de junio de 2026</dd>
            </div>
          </dl>
        </section>

        <div class="mt-4 flex items-center gap-3 rounded-2xl bg-[#d1fae5] p-4 text-[#047857]">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white">
            <span class="material-symbols-rounded text-[26px]" aria-hidden="true">verified_user</span>
          </span>
          <div>
            <p class="text-[13px] font-extrabold">Validación institucional aprobada · 2026</p>
            <p class="mt-0.5 text-[12px]">Registro verificado por la secretaría de la I.E. San Martín.</p>
          </div>
        </div>

        <button
          type="button"
          onclick="GuardianApp.goToLink()"
          class="mt-5 flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0284c7] text-[14px] font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700"
        >
          Continuar a vinculación consentida
          <span class="material-symbols-rounded text-[20px]" aria-hidden="true">arrow_forward</span>
        </button>

        <p class="mt-auto flex items-start gap-2 pt-5 text-[12px] leading-relaxed text-slate-500">
          <span class="material-symbols-rounded mt-0.5 text-[16px] text-[#059669]" aria-hidden="true">lock</span>
          Tus datos se usan únicamente para validar el vínculo con el establecimiento.
        </p>
      </main>
    `;
  }

  function renderLink() {
    const mins = String(Math.floor(state.secondsLeft / 60)).padStart(2, "0");
    const secs = String(state.secondsLeft % 60).padStart(2, "0");

    return `
      <main class="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-7 lg:mx-auto lg:w-full lg:max-w-[720px] lg:px-8 lg:py-8">
        <div class="mt-2">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-3 py-1.5 text-[11px] font-bold text-[#0369a1]">
            <span class="material-symbols-rounded text-[16px]" aria-hidden="true">link</span>
            VINCUALCIÓN CONSENTIDA (HU-036)
          </span>
          <h1 class="mt-3 text-[26px] font-extrabold leading-[1.12] tracking-[-0.04em] text-slate-800">
            Vinculación con el dispositivo del estudiante
          </h1>
          <p class="mt-2 text-[13px] leading-relaxed text-slate-500">
            Comparte este código temporal de 6 dígitos con Martina para que apruebe la conexión desde su aplicación.
          </p>
        </div>

        ${!state.linked ? `
          <section class="mt-5 rounded-[24px] bg-white p-6 text-center shadow-sm ring-1 ring-slate-200/80">
            <p class="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
              Código temporal de 6 dígitos
            </p>
            <div class="mt-3 inline-block rounded-2xl bg-[#e0f2fe] px-6 py-4 text-[32px] font-extrabold tracking-[0.12em] text-[#0369a1]">
              ${state.code}
            </div>
            <div class="mt-4 flex items-center justify-center gap-2 text-[13px] font-bold text-[#0284c7]">
              <span class="material-symbols-rounded text-[19px]" aria-hidden="true">timer</span>
              Expira en 10 minutos · ${mins}:${secs} en cuenta regresiva
            </div>
          </section>

          <div class="mt-4 flex items-center gap-3 rounded-2xl bg-[#e0f2fe] p-4 text-[#0369a1]">
            <span class="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#0284c7]">
              <span class="absolute h-3 w-3 animate-ping rounded-full bg-sky-300"></span>
              <span class="material-symbols-rounded relative text-[20px]" aria-hidden="true">hourglass_top</span>
            </span>
            <p class="text-[13px] font-bold leading-snug">
              Esperando aceptación explícita en el dispositivo del estudiante
            </p>
          </div>

          <div class="mt-4 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onclick="GuardianApp.simulateAcceptance()"
              class="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0284c7] text-[13px] font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">check_circle</span>
              Simular aceptación del estudiante
            </button>
            <button
              type="button"
              onclick="GuardianApp.regenerateCode()"
              class="flex h-12 items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white text-[13px] font-bold text-[#0284c7] hover:bg-sky-50"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">refresh</span>
              Generar nuevo código
            </button>
          </div>

          <button
            type="button"
            onclick="GuardianApp.unlinkAccount()"
            class="mt-3 h-11 rounded-2xl border border-slate-300 bg-white text-[13px] font-bold text-slate-600 hover:bg-slate-50"
          >
            Desvincular cuenta
          </button>
        ` : `
          <section class="mt-6 rounded-[24px] bg-[#d1fae5] p-6 text-center ring-1 ring-emerald-200">
            <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-[#059669] shadow-sm">
              <span class="material-symbols-rounded text-[38px]" aria-hidden="true">check_circle</span>
            </span>
            <h2 class="mt-4 text-[21px] font-extrabold text-emerald-900">
              Vinculación consentida activa
            </h2>
            <p class="mt-2 text-[13px] leading-relaxed text-emerald-800">
              Martina aceptó explícitamente la vinculación. Solo visualizarás indicadores de bienestar y alertas de seguridad.
            </p>
          </section>

          <button
            type="button"
            onclick="GuardianApp.setScreen('summary')"
            class="mt-5 h-12 rounded-2xl bg-[#0284c7] text-[14px] font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700"
          >
            Ir al Resumen de bienestar
          </button>
          <button
            type="button"
            onclick="GuardianApp.unlinkAccount()"
            class="mt-2 h-11 rounded-2xl border border-slate-300 bg-white text-[13px] font-bold text-slate-600 hover:bg-slate-50"
          >
            Desvincular cuenta
          </button>
        `}

        <p class="mt-auto flex items-start gap-2 pt-5 text-[12px] leading-relaxed text-slate-500">
          <span class="material-symbols-rounded mt-0.5 text-[17px] text-[#059669]" aria-hidden="true">lock</span>
          Sin acceso a textos o diarios privados del estudiante en ningún momento.
        </p>
      </main>
    `;
  }

  function renderSummary() {
    const moodWeek = [
      ["🙂", 56, "Lun: Tranquilo"],
      ["😐", 45, "Mar: Neutro"],
      ["😔", 66, "Mié: Triste"],
      ["😢", 78, "Jue: Muy triste"],
      ["😔", 63, "Vie: Triste"],
      ["🙂", 50, "Sáb: Tranquilo"],
      ["😐", 44, "Dom: Neutro"]
    ];

    const screenBars = [
      ["Lun", 65, "2 h 15 min"],
      ["Mar", 85, "2 h 50 min"],
      ["Mié", 55, "1 h 50 min"],
      ["Jue", 72, "2 h 25 min"],
      ["Vie", 68, "2 h 15 min"],
      ["Sáb", 60, "2 h 00 min"],
      ["Dom", 48, "1 h 35 min"]
    ];

    return `
      <main class="min-h-0 flex-1 overflow-y-auto px-5 pb-4 lg:grid lg:grid-cols-12 lg:content-start lg:gap-5 lg:px-8 lg:py-6">
        <div class="flex items-end justify-between pt-1 lg:col-span-12">
          <div>
            <p class="text-[12px] font-bold text-[#0284c7]">Hola, Carolina · I.E. San Martín</p>
            <h1 class="mt-1 text-[22px] font-extrabold leading-tight tracking-[-0.04em] text-slate-800 lg:text-[26px]">
              Resumen de bienestar
            </h1>
          </div>
          <span class="grid h-11 w-11 place-items-center rounded-full bg-[#d1fae5] font-extrabold text-[#047857]">MQ</span>
        </div>

        <!-- Alerta SOS más reciente -->
        <button
          type="button"
          onclick="GuardianApp.navigate('safety')"
          class="mt-4 flex w-full items-center gap-3 rounded-2xl bg-[#fee2e2] p-4 text-left text-rose-900 ring-1 ring-rose-200 transition-colors hover:bg-rose-100 lg:col-span-6 lg:mt-0"
        >
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#b91c1c]">
            <span class="material-symbols-rounded text-[24px]" aria-hidden="true">sos</span>
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-extrabold">Alerta SOS más reciente</p>
            <p class="mt-0.5 text-[12px] font-medium text-rose-700">
              ${state.sosAlertActive ? "Activa hace 1 min · Av. La Marina 1420" : "Sin alertas SOS activas en este momento"}
            </p>
          </div>
          <span class="material-symbols-rounded text-[20px] text-rose-500" aria-hidden="true">chevron_right</span>
        </button>

        <!-- Alerta de fatiga visual (HU-035) -->
        <div class="mt-3 flex items-center gap-3 rounded-2xl bg-amber-100 p-4 text-amber-800 ring-1 ring-amber-200 lg:col-span-6 lg:mt-0">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-amber-700">
            <span class="material-symbols-rounded text-[24px]" aria-hidden="true">visibility</span>
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-extrabold">Alerta de fatiga visual (HU-035)</p>
            <p class="mt-0.5 text-[12px]">Uso continuo de 65 min detectado · Se sugirió pausa visual de 5 min.</p>
          </div>
        </div>

        <!-- Descanso nocturno 20:00-06:00 (HU-034) -->
        <section class="mt-4 rounded-[24px] bg-[#334155] p-5 text-white shadow-sm lg:col-span-5 lg:mt-0">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-sky-200">
              <span class="material-symbols-rounded text-[24px]" aria-hidden="true">bedtime</span>
            </span>
            <div class="min-w-0 flex-1">
              <h2 class="text-[15px] font-extrabold">Descanso nocturno (HU-034)</h2>
              <p class="mt-0.5 text-[12px] text-slate-300">Horario protegido: 20:00-06:00</p>
            </div>
            <div class="flex shrink-0 flex-col items-center">
              <button
                type="button"
                onclick="GuardianApp.toggleNightBlock()"
                role="switch"
                aria-checked="${state.nightBlock}"
                aria-label="Activar descanso nocturno 20:00 a 06:00"
                class="flex h-11 w-[52px] items-center rounded-full outline-none"
              >
                <span class="relative block h-7 w-[52px] rounded-full transition-colors ${state.nightBlock ? "bg-[#059669]" : "bg-slate-500"}">
                  <span class="absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform ${state.nightBlock ? "translate-x-6" : "translate-x-0"}"></span>
                </span>
              </button>
              <span class="text-[10px] font-bold text-slate-200">${state.nightBlock ? "Activado" : "Pausado"}</span>
            </div>
          </div>
          <p class="mt-3 flex items-center gap-1.5 text-[12px] text-slate-300">
            <span class="material-symbols-rounded text-[16px] text-emerald-300" aria-hidden="true">${state.nightBlock ? "check_circle" : "pause_circle"}</span>
            ${state.nightBlock ? "Bloqueo nocturno activo de 20:00 a 06:00 todos los días" : "Programación nocturna en pausa"}
          </p>
        </section>

        <!-- Tiempo saludable 2 h 15 min / meta 3 h (HU-040) -->
        <section class="mt-3 rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-slate-200/80 lg:col-span-7 lg:mt-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-[15px] font-extrabold text-slate-800">Tiempo saludable (HU-040)</h2>
              <p class="mt-0.5 text-[13px] font-bold text-[#0284c7]">2 h 15 min / meta 3 h</p>
            </div>
            <span class="rounded-full bg-[#d1fae5] px-3 py-1 text-[11px] font-bold text-[#047857]">
              Dentro de meta diaria
            </span>
          </div>
          <div class="mt-4 grid h-[82px] grid-cols-7 items-end gap-2">
            ${screenBars.map(([day, pct, label]) => `
              <div class="flex h-full flex-col items-center justify-end gap-1" title="${day}: ${label}">
                <span class="w-5 rounded-t-md bg-[#0284c7]" style="height: ${pct}%"></span>
                <span class="text-[10px] font-bold text-slate-400">${day}</span>
              </div>
            `).join("")}
          </div>
        </section>

        <!-- Gráfico semanal Lun-Dom SOLO con emojis (HU-037) -->
        <section class="mt-4 rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-slate-200/80 lg:col-span-8 lg:mt-0">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Tendencia emocional semanal</p>
              <h2 class="mt-1 text-[16px] font-bold text-slate-800">Lunes a domingo (solo emojis)</h2>
            </div>
            <span class="rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0284c7]">Lun–Dom</span>
          </div>
          <div class="mt-5 grid grid-cols-7 items-end gap-1.5" aria-label="Gráfico semanal de emojis de lunes a domingo">
            ${moodWeek.map(([emoji, h, title]) => `
              <div class="flex flex-col items-center gap-1.5">
                <div class="flex w-full items-end justify-center rounded-full bg-[#e0f2fe]" style="height: ${h}px" title="${title}">
                  <span class="mb-2 text-[22px]" role="img" aria-label="${title}">${emoji}</span>
                </div>
                <span class="text-[10px] font-bold text-slate-400">${title.slice(0, 3)}</span>
              </div>
            `).join("")}
          </div>
          <p class="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-[12px] font-semibold text-slate-600">
            <span class="material-symbols-rounded text-[18px] text-[#059669]" aria-hidden="true">visibility_off</span>
            Sin acceso a textos o diarios privados
          </p>
        </section>

        <!-- Sugerencias de conversación -->
        <section class="mt-3 flex flex-col justify-between rounded-[24px] bg-[#fff1f2] p-5 text-rose-900 lg:col-span-4 lg:mt-0">
          <div class="flex items-start gap-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-rose-500">
              <span class="material-symbols-rounded text-[22px]" aria-hidden="true">favorite</span>
            </span>
            <div>
              <h3 class="text-[14px] font-extrabold">Sugerencias de conversación</h3>
              <p class="mt-1 text-[12px] leading-relaxed text-rose-800">
                Notamos días de ánimo bajo entre miércoles y viernes. Prueba preguntar: <em>"¿Cómo te sentiste hoy en el colegio? Estoy aquí para escucharte sin juzgar."</em>
              </p>
            </div>
          </div>
          <button
            type="button"
            onclick="GuardianApp.navigate('messages')"
            class="mt-4 h-10 w-full rounded-xl bg-white text-[12px] font-bold text-rose-800 shadow-sm hover:bg-rose-50"
          >
            Consultar orientación con el tutor
          </button>
        </section>
      </main>
    `;
  }

  function renderSafety() {
    return `
      <main class="min-h-0 flex-1 overflow-y-auto px-5 pb-4 lg:grid lg:grid-cols-12 lg:content-start lg:gap-5 lg:px-8 lg:py-6">
        <!-- Banner estado SOS -->
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ring-1 lg:col-span-12 ${state.sosAlertActive ? "bg-[#fee2e2] text-rose-900 ring-rose-200" : "bg-[#d1fae5] text-emerald-900 ring-emerald-200"}">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white ${state.sosAlertActive ? "text-[#b91c1c]" : "text-[#059669]"}">
              <span class="material-symbols-rounded text-[26px]" aria-hidden="true">${state.sosAlertActive ? "sos" : "verified_user"}</span>
            </span>
            <div>
              <p class="text-[14px] font-extrabold">
                ${state.sosAlertActive ? "Alerta SOS activa de Martina" : "Sin alerta SOS activa · Ubicación GPS desactivada"}
              </p>
              <p class="mt-0.5 text-[12px]">
                ${state.sosAlertActive ? "Última actualización: hace 1 min · Av. La Marina 1420" : "Por privacidad (HU-038), el mapa GPS solo se activa durante una emergencia SOS."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onclick="GuardianApp.toggleSosSimulation()"
            class="h-10 rounded-xl bg-white px-4 text-[12px] font-bold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            ${state.sosAlertActive ? "Simular cierre de alerta SOS" : "Simular alerta SOS activa"}
          </button>
        </div>

        ${state.sosAlertActive ? `
          <!-- Mapa GPS visible SOLO mientras hay alerta SOS activa (HU-038) -->
          <section class="relative mt-4 h-[330px] overflow-hidden rounded-[26px] bg-[#e0f2fe] ring-1 ring-sky-200 lg:col-span-8 lg:mt-0 lg:h-[460px]">
            <div class="absolute inset-0 transition-transform duration-300" style="transform: scale(${state.mapScale})">
              <svg class="h-full w-full" viewBox="0 0 350 342" aria-hidden="true">
                <rect width="350" height="342" fill="#E0F2FE" />
                <path d="M-20 74C71 31 122 117 206 78s110-25 170-7" fill="none" stroke="#fff" stroke-width="25" />
                <path d="M57-20c35 84-3 139 38 206s59 98 50 178" fill="none" stroke="#fff" stroke-width="20" />
                <path d="M198-10c-13 75 33 108 24 174s-4 115 78 194" fill="none" stroke="#fff" stroke-width="18" />
                <path d="M-10 238c81-34 137-12 202 18s116 10 178-11" fill="none" stroke="#fff" stroke-width="24" />
                <rect x="253" y="80" width="56" height="47" rx="9" fill="#D1FAE5" />
                <rect x="21" y="267" width="73" height="45" rx="9" fill="#D1FAE5" />
              </svg>
            </div>
            <button
              type="button"
              onclick="GuardianApp.toggleMapDetails()"
              aria-label="Ver detalles de ubicación"
              class="absolute left-[47%] top-[45%] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0284c7] text-white shadow-[0_5px_0_10px_rgba(2,132,199,0.18)]"
            >
              <span class="material-symbols-rounded text-[28px]" aria-hidden="true">person_pin_circle</span>
            </button>
            ${state.mapDetails ? `
              <div class="absolute left-4 top-4 rounded-xl bg-white/95 px-3.5 py-2.5 shadow-md backdrop-blur">
                <p class="text-[12px] font-extrabold text-slate-800">Av. La Marina 1420</p>
                <p class="mt-0.5 text-[11px] text-slate-500">Última actualización: hace 1 min · Precisión: 15 m</p>
              </div>
            ` : ""}
            <div class="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-xl bg-white shadow-md">
              <button type="button" onclick="GuardianApp.zoomMap(0.1)" aria-label="Acercar mapa" class="grid h-9 w-9 place-items-center border-b border-slate-100">
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">add</span>
              </button>
              <button type="button" onclick="GuardianApp.zoomMap(-0.1)" aria-label="Alejar mapa" class="grid h-9 w-9 place-items-center">
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">remove</span>
              </button>
            </div>
          </section>
        ` : `
          <section class="mt-4 flex h-[280px] flex-col items-center justify-center rounded-[26px] border-2 border-dashed border-slate-300 bg-white p-6 text-center lg:col-span-8 lg:mt-0 lg:h-[420px]">
            <span class="grid h-16 w-16 place-items-center rounded-full bg-[#d1fae5] text-[#059669]">
              <span class="material-symbols-rounded text-[34px]" aria-hidden="true">location_off</span>
            </span>
            <h2 class="mt-4 text-[18px] font-extrabold text-slate-800">Mapa GPS oculto por privacidad (HU-038)</h2>
            <p class="mt-2 max-w-[420px] text-[13px] leading-relaxed text-slate-500">
              El mapa en tiempo real permanece completamente oculto cuando no existe una alerta SOS activa, respetando la autonomía del estudiante.
            </p>
          </section>
        `}

        <!-- Panel lateral de contacto y privacidad -->
        <div class="mt-4 space-y-3 lg:col-span-4 lg:mt-0">
          <div class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p class="flex items-center gap-2 text-[13px] font-extrabold text-slate-800">
              <span class="material-symbols-rounded text-[19px] text-[#0284c7]" aria-hidden="true">schedule</span>
              Última actualización: hace 1 min · Av. La Marina 1420
            </p>
            <p class="mt-2 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[12px] leading-relaxed text-slate-500">
              <span class="material-symbols-rounded text-[17px] text-[#059669]" aria-hidden="true">lock</span>
              El mapa GPS es visible únicamente mientras hay una alerta SOS activa (HU-038).
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <a
              href="tel:+51987654321"
              class="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#0284c7] text-[13px] font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">call</span>
              Llamar al tutor
            </a>
            <button
              type="button"
              onclick="GuardianApp.navigate('messages')"
              class="flex h-12 items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white text-[13px] font-bold text-[#0284c7] hover:bg-sky-50"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">chat</span>
              Escribir al tutor
            </button>
          </div>
        </div>
      </main>
    `;
  }

  function renderCasesOrPin() {
    if (!state.pinUnlocked) {
      const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
      return `
        <main class="flex min-h-0 flex-1 flex-col items-center px-6 pb-4 text-center lg:mx-auto lg:w-full lg:max-w-[560px] lg:justify-center lg:py-8">
          <span class="mt-3 grid h-16 w-16 place-items-center rounded-[22px] bg-[#e0f2fe] text-[#0284c7]">
            <span class="material-symbols-rounded text-[34px]" aria-hidden="true">lock</span>
          </span>
          <h1 class="mt-4 text-[23px] font-extrabold tracking-[-0.04em] text-slate-800">
            Verificación en dos pasos / PIN (HU-042)
          </h1>
          <p class="mt-2 max-w-[320px] text-[13px] leading-relaxed text-slate-500">
            Ingresa tu PIN de seguridad o usa biometría para acceder al expediente, incidentes y actas de acuerdo.
          </p>

          <div class="mt-5 flex h-8 items-center justify-center gap-4">
            ${[0, 1, 2, 3].map((i) => `
              <span class="h-3.5 w-3.5 rounded-full border-2 ${state.pinInput.length > i ? "border-[#0284c7] bg-[#0284c7]" : state.pinError ? "border-rose-400" : "border-slate-300"}"></span>
            `).join("")}
          </div>
          <p class="h-5 text-[11px] font-semibold text-rose-600">
            ${state.pinError ? "PIN incorrecto. Usa 1234." : ""}
          </p>

          <div class="mt-1 grid w-full max-w-[270px] grid-cols-3 gap-x-7 gap-y-3">
            ${digits.map((d) => `
              <button
                type="button"
                onclick="GuardianApp.enterPin('${d}')"
                class="grid h-14 place-items-center rounded-full bg-white text-[20px] font-bold shadow-sm ring-1 ring-slate-200 active:bg-[#e0f2fe]"
              >
                ${d}
              </button>
            `).join("")}
            <button
              type="button"
              onclick="GuardianApp.unlockPin()"
              aria-label="Acceder con biometría"
              class="grid h-14 place-items-center rounded-full text-[#0284c7]"
            >
              <span class="material-symbols-rounded text-[30px]" aria-hidden="true">fingerprint</span>
            </button>
            <button
              type="button"
              onclick="GuardianApp.enterPin('0')"
              class="grid h-14 place-items-center rounded-full bg-white text-[20px] font-bold shadow-sm ring-1 ring-slate-200 active:bg-[#e0f2fe]"
            >
              0
            </button>
            <button
              type="button"
              onclick="GuardianApp.backspacePin()"
              aria-label="Borrar dígito"
              class="grid h-14 place-items-center rounded-full text-slate-500"
            >
              <span class="material-symbols-rounded text-[25px]" aria-hidden="true">backspace</span>
            </button>
          </div>
          <button
            type="button"
            onclick="GuardianApp.unlockPin()"
            class="mt-4 flex items-center gap-2 text-[12px] font-bold text-[#0284c7]"
          >
            <span class="material-symbols-rounded text-[19px]" aria-hidden="true">fingerprint</span>
            Desbloquear con biometría
          </button>
          <p class="mt-1 text-[11px] text-slate-400">PIN de demostración: 1234</p>
        </main>
      `;
    }

    const activeAgreement = AGREEMENTS.find((a) => a.id === state.selectedAgreement) || AGREEMENTS[0];
    const isSigned = state.signedAgreements.includes(activeAgreement.id);

    return `
      <main class="min-h-0 flex-1 overflow-y-auto px-5 pb-6 lg:px-8 lg:py-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
              Expediente protegido · Verificación PIN completada
            </p>
            <h1 class="mt-1 text-[23px] font-extrabold tracking-[-0.04em] text-slate-800 lg:text-[26px]">
              Expediente, incidentes y actas de acuerdo
            </h1>
          </div>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onclick="GuardianApp.downloadFullRecord()"
              class="flex h-11 items-center gap-2 rounded-xl bg-[#0284c7] px-4 text-[12px] font-bold text-white shadow-sm hover:bg-sky-700"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">folder_zip</span>
              Descargar expediente completo (HU-046)
            </button>
            <button
              type="button"
              onclick="GuardianApp.openMeetingModal()"
              class="flex h-11 items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 text-[12px] font-bold text-[#0284c7] hover:bg-sky-50"
            >
              <span class="material-symbols-rounded text-[18px]" aria-hidden="true">calendar_add_on</span>
              ${state.meetingScheduled ? "Reunión agendada" : "Agendar reunión (HU-043)"}
            </button>
          </div>
        </div>

        <!-- Notificaciones de cambio de estado (HU-045) -->
        <section class="mt-4 rounded-2xl border border-sky-200 bg-[#e0f2fe]/60 p-4">
          <div class="flex items-center gap-2 text-[12px] font-extrabold text-[#0369a1]">
            <span class="material-symbols-rounded text-[18px]" aria-hidden="true">notifications_active</span>
            Notificaciones de cambio de estado (HU-045)
          </div>
          <div class="mt-2 grid gap-2 text-[12px] text-slate-700 sm:grid-cols-2">
            <p class="rounded-xl bg-white px-3 py-2">
              <strong>Hoy · 12:10 p. m.:</strong> Caso #SP-2041 actualizado a <em>En revisión</em> y acta #AC-024 disponible para firma.
            </p>
            <p class="rounded-xl bg-white px-3 py-2">
              <strong>03 Nov 2026:</strong> Caso #SP-2018 marcado como <em>Atendido</em> por el equipo de convivencia.
            </p>
          </div>
        </section>

        <!-- Selector móvil entre Historial y Actas -->
        <div class="mt-4 grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1 lg:hidden">
          <button
            type="button"
            onclick="GuardianApp.setCaseTab('agreements')"
            class="h-9 rounded-xl text-[11px] font-bold ${state.caseTab === "agreements" ? "bg-white text-[#0284c7] shadow-sm" : "text-slate-500"}"
          >
            Actas de acuerdo (${AGREEMENTS.length})
          </button>
          <button
            type="button"
            onclick="GuardianApp.setCaseTab('history')"
            class="h-9 rounded-xl text-[11px] font-bold ${state.caseTab === "history" ? "bg-white text-[#0284c7] shadow-sm" : "text-slate-500"}"
          >
            Historial compartido (${INCIDENTS.length})
          </button>
        </div>

        <!-- DESKTOP: Visor amplio de acta PDF a la izquierda + Firma y acciones a la derecha -->
        <div class="mt-5 grid gap-5 lg:grid-cols-12">
          <!-- Izquierda (7 cols): Visor amplio del acta en PDF -->
          <section class="${state.caseTab === "history" ? "hidden lg:block" : ""} lg:col-span-7">
            <div class="mb-3 flex flex-wrap gap-2">
              ${AGREEMENTS.map((ag) => `
                <button
                  type="button"
                  onclick="GuardianApp.selectAgreement('${ag.id}')"
                  class="rounded-xl px-3.5 py-2 text-[12px] font-bold transition-colors ${state.selectedAgreement === ag.id ? "bg-[#0284c7] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}"
                >
                  ${ag.id} · ${state.signedAgreements.includes(ag.id) ? "Firmada" : "Pendiente"}
                </button>
              `).join("")}
            </div>

            <article class="rounded-2xl border border-slate-300 bg-white p-6 shadow-md">
              <div class="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                    Documento Oficial · I.E. San Martín
                  </span>
                  <h2 class="mt-1 text-[18px] font-extrabold text-slate-800">${activeAgreement.title}</h2>
                  <p class="mt-1 text-[12px] text-slate-500">${activeAgreement.source} · ${activeAgreement.date}</p>
                </div>
                <span class="rounded-full px-3 py-1 text-[11px] font-bold ${isSigned ? "bg-[#d1fae5] text-[#047857]" : "bg-amber-100 text-amber-800"}">
                  ${isSigned ? "Firmado" : "Firma pendiente"}
                </span>
              </div>

              <div class="mt-4 space-y-4 text-[13px] leading-relaxed text-slate-700">
                <div class="grid gap-3 rounded-xl bg-slate-50 p-3.5 sm:grid-cols-2">
                  <div>
                    <p class="text-[11px] font-bold uppercase text-slate-400">Apoderados participantes</p>
                    <ul class="mt-1 space-y-1 font-semibold">
                      ${activeAgreement.guardians.map((g) => `<li>• ${g}</li>`).join("")}
                    </ul>
                  </div>
                  <div>
                    <p class="text-[11px] font-bold uppercase text-slate-400">Equipo institucional</p>
                    <ul class="mt-1 space-y-1 font-semibold">
                      ${activeAgreement.teachers.map((t) => `<li>• ${t}</li>`).join("")}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 class="text-[12px] font-extrabold uppercase tracking-[0.08em] text-slate-500">
                    Compromisos acordados
                  </h3>
                  <ol class="mt-2 space-y-2">
                    ${activeAgreement.commitments.map((c, idx) => `
                      <li class="flex gap-2.5 rounded-xl bg-[#e0f2fe]/50 p-3">
                        <span class="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0284c7] text-[11px] font-bold text-white">${idx + 1}</span>
                        <span>${c}</span>
                      </li>
                    `).join("")}
                  </ol>
                </div>

                ${isSigned ? `
                  <div class="flex items-center gap-3 rounded-xl border border-emerald-300 bg-[#d1fae5] p-3.5 text-[#047857]">
                    <span class="material-symbols-rounded text-[24px]" aria-hidden="true">lock</span>
                    <div>
                      <p class="text-[13px] font-extrabold">Bloqueado en solo lectura tras firma (HU-048)</p>
                      <p class="text-[11px]">Firmado digitalmente por Carolina Andrea Rojas Fuentes · Hash SHA-256 verificado.</p>
                    </div>
                  </div>
                ` : ""}
              </div>
            </article>
          </section>

          <!-- Derecha (5 cols): Acciones de firma, descarga PDF, historial y directorio externo -->
          <div class="space-y-4 lg:col-span-5">
            <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 class="text-[15px] font-extrabold text-slate-800">Acciones del documento</h3>
              <div class="mt-3 space-y-2.5">
                ${isSigned ? `
                  <div class="flex items-center gap-2 rounded-xl bg-[#d1fae5] px-4 py-3 text-[12px] font-bold text-[#047857]">
                    <span class="material-symbols-rounded text-[19px]" aria-hidden="true">verified</span>
                    Bloqueado en solo lectura tras firma
                  </div>
                ` : `
                  <button
                    type="button"
                    onclick="GuardianApp.signAgreement('${activeAgreement.id}')"
                    class="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0284c7] text-[13px] font-bold text-white shadow-md shadow-sky-200 hover:bg-sky-700"
                  >
                    <span class="material-symbols-rounded text-[20px]" aria-hidden="true">draw</span>
                    <span class="lg:hidden">Firmar digitalmente</span>
                    <span class="hidden lg:inline">Firmar acta digitalmente</span>
                  </button>
                `}
                <button
                  type="button"
                  onclick="window.print()"
                  class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-white text-[13px] font-bold text-[#0284c7] hover:bg-sky-50"
                >
                  <span class="material-symbols-rounded text-[20px]" aria-hidden="true">picture_as_pdf</span>
                  <span class="lg:hidden">Exportar PDF</span>
                  <span class="hidden lg:inline">Descargar PDF</span>
                </button>
              </div>
            </section>

            <!-- Historial de incidentes compartidos -->
            <section class="${state.caseTab === "agreements" ? "hidden lg:block" : ""} rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 class="text-[15px] font-extrabold text-slate-800">Historial de incidentes compartidos</h3>
              <div class="mt-3 space-y-2.5">
                ${INCIDENTS.map((inc) => `
                  <article class="rounded-xl border border-slate-200 p-3">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <p class="text-[13px] font-bold text-slate-800">#${inc.id} · ${inc.type}</p>
                        <p class="mt-0.5 text-[11px] text-slate-500">${inc.date}</p>
                      </div>
                      <span class="rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[10px] font-bold text-[#0369a1]">${inc.status}</span>
                    </div>
                    <p class="mt-2 text-[12px] leading-relaxed text-slate-600">${inc.notes}</p>
                  </article>
                `).join("")}
              </div>
            </section>

            <!-- Directorio externo Línea 100 (MIMP) y DEMUNA Distrital (HU-047) -->
            <section class="rounded-2xl bg-[#334155] p-4 text-white shadow-sm">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="text-[13px] font-extrabold">Directorio externo de ayuda (HU-047)</h3>
                  <p class="mt-1 text-[12px] font-semibold text-sky-200">Línea 100 (MIMP) y DEMUNA Distrital</p>
                  <p class="mt-0.5 text-[11px] text-slate-300">Atención gratuita 24/7 · Disponible sin conexión</p>
                </div>
                <a
                  href="tel:100"
                  aria-label="Llamar a Línea 100"
                  class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#059669] text-white"
                >
                  <span class="material-symbols-rounded text-[20px]" aria-hidden="true">call</span>
                </a>
              </div>
            </section>
          </div>
        </div>

        ${state.meetingModalOpen ? `
          <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-5 backdrop-blur-sm">
            <section class="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl">
              <h2 class="text-[18px] font-extrabold text-slate-800">Agendar reunión con el tutor (HU-043)</h2>
              <p class="mt-1 text-[12px] text-slate-500">Coordina una cita presencial o virtual con Diego Morales (I.E. San Martín).</p>
              <div class="mt-4 space-y-3">
                <label class="block text-[12px] font-bold text-slate-700">
                  Fecha preferida
                  <input type="date" value="${state.meetingDate}" onchange="GuardianApp.setMeetingDate(this.value)" class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3" />
                </label>
                <label class="block text-[12px] font-bold text-slate-700">
                  Horario
                  <select onchange="GuardianApp.setMeetingTime(this.value)" class="mt-1 h-11 w-full rounded-xl border border-slate-200 px-3">
                    <option value="16:30" ${state.meetingTime === "16:30" ? "selected" : ""}>04:30 p. m.</option>
                    <option value="17:15" ${state.meetingTime === "17:15" ? "selected" : ""}>05:15 p. m.</option>
                    <option value="08:30" ${state.meetingTime === "08:30" ? "selected" : ""}>08:30 a. m.</option>
                  </select>
                </label>
              </div>
              <div class="mt-5 flex gap-2">
                <button type="button" onclick="GuardianApp.closeMeetingModal()" class="h-11 flex-1 rounded-xl border border-slate-200 font-bold text-slate-600">Cancelar</button>
                <button type="button" onclick="GuardianApp.confirmMeeting()" class="h-11 flex-1 rounded-xl bg-[#0284c7] font-bold text-white">Confirmar cita</button>
              </div>
            </section>
          </div>
        ` : ""}
      </main>
    `;
  }

  function renderMessages() {
    return `
      <main class="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12 lg:gap-5 lg:px-8 lg:py-6">
        <!-- Columna principal: Canal trazable e inalterable -->
        <div class="flex min-h-0 flex-1 flex-col lg:col-span-8 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:shadow-sm">
          <div class="flex items-center gap-3 border-y border-slate-200 bg-white px-5 py-3 lg:border-t-0">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e0f2fe] text-[15px] font-extrabold text-[#0284c7]">
              DM
            </span>
            <div class="min-w-0">
              <h1 class="truncate text-[15px] font-extrabold text-slate-800">Diego Morales · Docente Tutor</h1>
              <p class="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                <span class="h-2 w-2 rounded-full bg-[#059669]"></span>
                Canal institucional trazable e inalterable (HU-041/044)
              </p>
            </div>
            <a
              href="tel:+51987654321"
              aria-label="Llamar al tutor Diego Morales"
              class="ml-auto grid h-10 w-10 place-items-center rounded-full bg-[#d1fae5] text-[#059669]"
            >
              <span class="material-symbols-rounded text-[20px]" aria-hidden="true">call</span>
            </a>
          </div>

          <!-- Burbujas con hora y confirmación de lectura -->
          <div class="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <p class="mx-auto w-max rounded-full bg-slate-200/70 px-3 py-1 text-[10px] font-bold text-slate-500">
              REGISTRO TRAZABLE · NO EDITABLE NI ELIMINABLE
            </p>
            ${state.messages.map((m) => `
              <div class="flex ${m.author === "guardian" ? "justify-end" : "justify-start"}">
                <div class="max-w-[82%] rounded-[18px] px-4 py-2.5 shadow-sm ${m.author === "guardian" ? "rounded-br-md bg-[#e0f2fe] text-[#334155] ring-1 ring-sky-200" : "rounded-bl-md bg-white text-[#334155] ring-1 ring-slate-200"}">
                  <p class="text-[13px] leading-[1.45]">${m.text}</p>
                  <div class="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                    <span>${m.date} · ${m.time}</span>
                    ${m.author === "guardian" ? `
                      <span class="material-symbols-rounded text-[15px] ${m.read ? "text-[#0284c7]" : "text-slate-400"}" aria-label="Confirmación de lectura">done_all</span>
                    ` : ""}
                  </div>
                </div>
              </div>
            `).join("")}
          </div>

          <!-- Zona de adjuntos y envío -->
          <div class="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
            <!-- Recuadro Desktop Drag & Drop -->
            <div
              ondragover="event.preventDefault(); this.classList.add('border-[#0284c7]', 'bg-sky-50')"
              ondragleave="this.classList.remove('border-[#0284c7]', 'bg-sky-50')"
              ondrop="GuardianApp.handleDrop(event)"
              class="mb-3 hidden cursor-pointer items-center justify-between rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/60 px-4 py-2.5 text-[12px] text-[#0369a1] lg:flex"
            >
              <span class="flex items-center gap-2 font-bold">
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">upload_file</span>
                Arrastrar hasta 5 capturas desde PC (sin EXIF)
              </span>
              <span class="text-[11px] text-slate-500">${state.attachments.length}/5 adjuntos</span>
            </div>

            ${state.attachments.length > 0 ? `
              <div class="mb-2 flex items-center gap-2 overflow-x-auto pb-1">
                ${state.attachments.map((att) => `
                  <div class="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold">
                    <span class="material-symbols-rounded text-[16px] text-[#059669]" aria-hidden="true">verified_user</span>
                    <span class="max-w-[140px] truncate">${att.name}</span>
                    <button
                      type="button"
                      onclick="GuardianApp.removeAttachment('${att.id}')"
                      aria-label="Quitar ${att.name}"
                      class="grid h-5 w-5 place-items-center rounded-full bg-slate-200 text-slate-700"
                    >
                      ×
                    </button>
                  </div>
                `).join("")}
                <span class="text-[10px] font-bold text-[#059669]">EXIF eliminado</span>
              </div>
            ` : ""}

            <div class="flex items-end gap-2">
              <label class="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#e0f2fe] px-3 text-[11px] font-bold text-[#0284c7]">
                <span class="material-symbols-rounded text-[19px]" aria-hidden="true">attach_file</span>
                <span>Adjuntar prueba (máx. 5, sin EXIF)</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  class="hidden"
                  onchange="GuardianApp.addFiles(this.files); this.value=''"
                />
              </label>
              <textarea
                rows="1"
                oninput="GuardianApp.setChatInput(this.value)"
                onkeydown="if(event.key==='Enter' && !event.shiftKey){event.preventDefault(); GuardianApp.sendMessage();}"
                placeholder="Escribe un mensaje trazable al tutor..."
                aria-label="Mensaje para el tutor"
                class="min-h-11 min-w-0 flex-1 resize-none rounded-xl bg-slate-100 px-3 py-2.5 text-[13px] outline-none focus:ring-1 focus:ring-[#0284c7]"
              >${state.chatInput}</textarea>
              <button
                type="button"
                onclick="GuardianApp.sendMessage()"
                aria-label="Enviar mensaje"
                class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0284c7] text-white shadow-sm hover:bg-sky-700"
              >
                <span class="material-symbols-rounded text-[20px]" aria-hidden="true">send</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Columna derecha en Desktop: Guías de señales de alarma (HU-039) y Directorio imprimible (HU-047) -->
        <aside class="hidden space-y-4 lg:col-span-4 lg:block">
          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center gap-2 text-[#0284c7]">
              <span class="material-symbols-rounded text-[22px]" aria-hidden="true">psychology_alt</span>
              <h2 class="text-[15px] font-extrabold text-slate-800">Guías de señales de alarma (HU-039)</h2>
            </div>
            <ul class="mt-3 space-y-2.5 text-[12px] leading-relaxed text-slate-600">
              <li class="rounded-xl bg-slate-50 p-3">
                <strong>Cambios en el sueño o apetito:</strong> Dificultad para dormir o cansancio persistente antes de ir a clases.
              </li>
              <li class="rounded-xl bg-slate-50 p-3">
                <strong>Ansiedad frente al celular:</strong> Ocultar repentinamente la pantalla o mostrar angustia tras recibir mensajes.
              </li>
              <li class="rounded-xl bg-slate-50 p-3">
                <strong>Aislamiento social:</strong> Evitar actividades grupales o pedir no asistir a la I.E. San Martín sin motivo físico.
              </li>
            </ul>
          </section>

          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <h2 class="text-[15px] font-extrabold text-slate-800">Directorio imprimible (HU-047)</h2>
              <button
                type="button"
                onclick="window.print()"
                class="flex h-9 items-center gap-1 rounded-lg bg-[#e0f2fe] px-3 text-[11px] font-bold text-[#0284c7]"
              >
                <span class="material-symbols-rounded text-[16px]" aria-hidden="true">print</span>
                Imprimir
              </button>
            </div>
            <dl class="mt-3 space-y-2.5 text-[12px]">
              <div class="rounded-xl bg-[#d1fae5]/60 p-3">
                <dt class="font-extrabold text-[#047857]">Línea 100 (MIMP)</dt>
                <dd class="mt-0.5 text-slate-600">Teléfono gratuito: <strong>100</strong> · Orientación y soporte familiar 24/7.</dd>
              </div>
              <div class="rounded-xl bg-[#e0f2fe]/60 p-3">
                <dt class="font-extrabold text-[#0369a1]">DEMUNA Distrital</dt>
                <dd class="mt-0.5 text-slate-600">Defensoría Municipal del Niño y del Adolescente · Atención presencial gratuita.</dd>
              </div>
              <div class="rounded-xl bg-slate-50 p-3">
                <dt class="font-extrabold text-slate-700">Portal SíseVe (MINEDU)</dt>
                <dd class="mt-0.5 text-slate-600">Línea gratuita: <strong>0800-76888</strong> · Convivencia escolar.</dd>
              </div>
            </dl>
          </section>
        </aside>
      </main>
    `;
  }

  function render() {
    const isOnboarding = state.screen === "registration" || state.screen === "link";
    let bodyContent = "";
    if (state.screen === "registration") bodyContent = renderRegistration();
    else if (state.screen === "link") bodyContent = renderLink();
    else if (state.screen === "summary") bodyContent = renderSummary();
    else if (state.screen === "safety") bodyContent = renderSafety();
    else if (state.screen === "cases") bodyContent = renderCasesOrPin();
    else bodyContent = renderMessages();

    root.innerHTML = `
      <div class="min-h-screen overflow-x-hidden bg-gradient-to-br from-[#e0f2fe] via-[#f8fafc] to-[#d1fae5] text-[#334155] sm:grid sm:place-items-center sm:px-6 sm:py-10 lg:block lg:bg-[#f8fafc] lg:p-0">
        <!-- En móvil (390px) tiene barra de estado y marco; en desktop (1280-1440px) SIN barra de estado ni marco de dispositivo -->
        <div class="relative flex h-[844px] w-full max-w-[390px] flex-col overflow-hidden bg-[#f8fafc] shadow-[0_28px_80px_rgba(51,65,85,0.22)] sm:rounded-[42px] sm:border-[8px] sm:border-[#334155] lg:h-auto lg:min-h-screen lg:max-w-none lg:rounded-none lg:border-0 lg:shadow-none">
          ${!isOnboarding ? renderDesktopSidebar() : ""}

          <div class="flex min-h-0 flex-1 flex-col ${!isOnboarding ? "lg:pl-[260px]" : ""}">
            ${renderDesktopTrialBanner()}

            <!-- Barra de estado SOLO visible en móvil (<1024px) -->
            <div class="flex h-7 shrink-0 items-end justify-between px-7 pb-1 text-[11px] font-bold lg:hidden">
              <span>9:41</span>
              <div class="flex items-center gap-1 text-[14px]">
                <span class="material-symbols-rounded text-[15px]" aria-hidden="true">signal_cellular_alt</span>
                <span class="material-symbols-rounded text-[15px]" aria-hidden="true">wifi</span>
                <span class="material-symbols-rounded text-[17px]" aria-hidden="true">battery_full</span>
              </div>
            </div>

            <!-- Cabecera móvil / Subheader desktop -->
            <header class="flex h-[64px] shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/80 px-5 backdrop-blur lg:px-8">
              <button
                type="button"
                onclick="GuardianApp.goBack()"
                class="flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 text-[#334155] shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
              >
                <span class="material-symbols-rounded text-[19px]" aria-hidden="true">arrow_back</span>
                <span class="text-[12px] font-bold">${state.screen === "registration" ? "Roles" : "Atrás"}</span>
              </button>

              <div class="flex items-center gap-2 lg:hidden">
                <span class="grid h-9 w-9 place-items-center rounded-xl bg-[#0284c7] text-white">
                  <span class="material-symbols-rounded text-[20px]" aria-hidden="true">family_restroom</span>
                </span>
                <div>
                  <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-[#0284c7]">SafePulse</p>
                  <p class="text-[13px] font-extrabold leading-none">App Apoderado</p>
                </div>
              </div>

              <div class="hidden items-center gap-2 lg:flex">
                <span class="rounded-full bg-[#d1fae5] px-3 py-1 text-[11px] font-bold text-[#047857]">
                  I.E. San Martín · Vinculación verificada 2026
                </span>
              </div>

              <div class="relative">
                <button
                  type="button"
                  onclick="GuardianApp.toggleProfileMenu()"
                  aria-label="Perfil y cambio de rol"
                  class="grid h-11 w-11 place-items-center rounded-full text-[#0284c7] hover:bg-sky-50"
                >
                  <span class="material-symbols-rounded" aria-hidden="true">account_circle</span>
                </button>
                ${state.profileMenuOpen ? `
                  <div class="absolute right-0 top-12 z-40 w-[230px] rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-slate-200">
                    <div class="px-2">
                      <p class="mb-1 text-[12px] font-extrabold text-slate-700">Configuración</p>
                      ${SafePulse.renderDarkModeSwitch()}
                    </div>
                    <div class="my-1.5 border-t border-slate-200"></div>
                    <button
                      type="button"
                      onclick="GuardianApp.setScreen('link')"
                      class="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-[12px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <span class="material-symbols-rounded text-[18px]" aria-hidden="true">link</span>
                      Vinculación / Desvincular
                    </button>
                    <a
                      href="../index.html"
                      class="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-[12px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      <span class="material-symbols-rounded text-[18px]" aria-hidden="true">switch_account</span>
                      Cambiar de rol
                    </a>
                  </div>
                ` : ""}
              </div>
            </header>

            ${bodyContent}

            ${!isOnboarding ? renderMobileBottomNav() : ""}
          </div>
        </div>
      </div>
    `;
  }

  window.GuardianApp = {
    setScreen(s) {
      state.profileMenuOpen = false;
      state.screen = s;
      if (s === "link") startCountdown();
      else clearInterval(state.countdownTimer);
      render();
    },
    navigate(s) {
      state.profileMenuOpen = false;
      state.screen = s;
      render();
    },
    goBack() {
      if (state.screen === "registration") {
        window.location.href = "../index.html";
      } else if (state.screen === "link") {
        state.screen = "registration";
        render();
      } else {
        state.screen = "summary";
        render();
      }
    },
    goToLink() {
      state.screen = "link";
      startCountdown();
      render();
    },
    enterTrialPortal() {
      state.trialMode = true;
      state.screen = "summary";
      SafePulse.showToast("Modo prueba parental activado (HU-033)");
      render();
    },
    regenerateCode() {
      const n1 = Math.floor(100 + Math.random() * 900);
      const n2 = Math.floor(100 + Math.random() * 900);
      state.code = `${n1} - ${n2}`;
      state.secondsLeft = 585;
      state.linked = false;
      SafePulse.showToast("Nuevo código temporal generado");
      render();
    },
    simulateAcceptance() {
      state.linked = true;
      clearInterval(state.countdownTimer);
      SafePulse.showToast("Vinculación aceptada en el dispositivo del estudiante");
      render();
    },
    unlinkAccount() {
      state.linked = false;
      state.secondsLeft = 585;
      state.screen = "link";
      startCountdown();
      SafePulse.showToast("Cuenta desvinculada correctamente");
      render();
    },
    toggleNightBlock() {
      state.nightBlock = !state.nightBlock;
      SafePulse.showToast(state.nightBlock ? "Descanso nocturno 20:00–06:00 activado" : "Descanso nocturno pausado");
      render();
    },
    toggleSosSimulation() {
      state.sosAlertActive = !state.sosAlertActive;
      render();
    },
    zoomMap(delta) {
      state.mapScale = Math.max(0.9, Math.min(1.35, state.mapScale + delta));
      render();
    },
    toggleMapDetails() {
      state.mapDetails = !state.mapDetails;
      render();
    },
    enterPin(digit) {
      if (state.pinInput.length >= 4) return;
      state.pinInput += digit;
      state.pinError = false;
      render();
      if (state.pinInput.length === 4) {
        setTimeout(() => {
          if (state.pinInput === "1234") {
            state.pinUnlocked = true;
            state.pinInput = "";
          } else {
            state.pinError = true;
            state.pinInput = "";
          }
          render();
        }, 180);
      }
    },
    backspacePin() {
      state.pinInput = state.pinInput.slice(0, -1);
      state.pinError = false;
      render();
    },
    unlockPin() {
      state.pinUnlocked = true;
      render();
    },
    setCaseTab(tab) {
      state.caseTab = tab;
      render();
    },
    selectAgreement(id) {
      state.selectedAgreement = id;
      render();
    },
    signAgreement(id) {
      if (!state.signedAgreements.includes(id)) {
        state.signedAgreements.push(id);
        SafePulse.showToast("Acta firmada digitalmente y bloqueada en solo lectura");
        render();
      }
    },
    downloadFullRecord() {
      SafePulse.showToast("Generando expediente completo en PDF (HU-046)...");
      setTimeout(() => window.print(), 400);
    },
    openMeetingModal() {
      state.meetingModalOpen = true;
      render();
    },
    closeMeetingModal() {
      state.meetingModalOpen = false;
      render();
    },
    setMeetingDate(val) {
      state.meetingDate = val;
    },
    setMeetingTime(val) {
      state.meetingTime = val;
    },
    confirmMeeting() {
      state.meetingScheduled = true;
      state.meetingModalOpen = false;
      SafePulse.showToast(`Reunión solicitada para el ${state.meetingDate} a las ${state.meetingTime}`);
      render();
    },
    setChatInput(val) {
      state.chatInput = val;
    },
    addFiles(fileList) {
      if (!fileList) return;
      const available = 5 - state.attachments.length;
      if (available <= 0) {
        SafePulse.showToast("Máximo 5 capturas permitidas");
        return;
      }
      const chosen = Array.from(fileList).slice(0, available);
      chosen.forEach((f) => {
        state.attachments.push({ id: `${f.name}-${Date.now()}-${Math.random()}`, name: f.name });
      });
      SafePulse.showToast("Capturas adjuntadas sin metadatos EXIF");
      render();
    },
    handleDrop(e) {
      e.preventDefault();
      this.addFiles(e.dataTransfer.files);
    },
    removeAttachment(id) {
      state.attachments = state.attachments.filter((a) => a.id !== id);
      render();
    },
    sendMessage() {
      const text = state.chatInput.trim();
      if (!text && state.attachments.length === 0) return;
      const now = new Date();
      state.messages.push({
        id: Date.now(),
        author: "guardian",
        text: text || `Adjunto (${state.attachments.length} archivo/s sin EXIF)`,
        date: "20 nov 2026",
        time: now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
        read: true
      });
      state.chatInput = "";
      state.attachments = [];
      SafePulse.showToast("Mensaje trazable enviado al tutor");
      render();
    },
    toggleProfileMenu() {
      state.profileMenuOpen = !state.profileMenuOpen;
      render();
    }
  };

  render();
})();