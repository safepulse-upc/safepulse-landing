# SafePulse · Plataforma Web de Bienestar y Prevención Escolar

![Estado](https://img.shields.io/badge/Estado-Prototipo_Web_Funcional-047857?style=flat-square)
![Accesibilidad](https://img.shields.io/badge/WCAG_2.2-AA_Compliant-0369a1?style=flat-square)
![Despliegue](https://img.shields.io/badge/GitHub_Pages-Activo-334155?style=flat-square)

**SafePulse** es una aplicación web responsiva diseñada para prevenir, detectar tempranamente y atender situaciones de ciberacoso escolar mediante contención emocional inmediata, reportes anónimos con saneamiento de metadatos EXIF y acompañamiento familiar e institucional.

**Enlace activo en GitHub Pages:** https://safepulse-upc.github.io/safepulse-landing/

---

## Arquitectura Multirol

La plataforma segmenta el acceso y las funcionalidades en tres vistas especializadas a partir de `index.html`:

1. **Estudiante (`pages/estudiante.html`):** Acceso directo y anónimo sin contraseña bajo el alias **Colibrí Azul**, ejercicio de respiración guiada 4-7-8 de 1 minuto, botón SOS sincronizado, registro emocional diario, reporte anónimo con seguimiento por código PIN (`SP-XXXX`), saneamiento de metadatos EXIF en imágenes, limpieza de dispositivo compartido y salida discreta con la tecla `Esc` (calculadora en móvil y apuntes escolares en escritorio).
2. **Apoderado (`pages/apoderado.html`):** Portal familiar con inicio de sesión y cierre de sesión, vinculación consentida mediante código temporal de 6 dígitos, visualización de tendencias semanales por emojis sin acceso a diarios privados, descanso nocturno programado (22:00 a 06:30), mapa GPS condicional únicamente ante alerta SOS, expediente bloqueado por PIN (`1234`), firma digital de actas y canal de mensajería con tutoría.
3. **Psicólogo / Tutor (`pages/psicologo.html`):** Panel institucional con inicio de sesión diferenciado para Psicología Escolar y Tutoría, buzón de alertas anonimizadas, filtros por código, severidad y estado, bitácora de auditoría en tiempo real, visor seguro de evidencias sin descarga local, mensajería bidireccional hacia el PIN del estudiante y métricas preventivas.

---

## Stack Tecnológico

* **HTML5 semántico:** Landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<section>`, `<article>`), etiquetas ARIA y enlaces de salto por teclado (`.skip-link`).
* **Tailwind CSS (CDN) + CSS3 personalizado (`css/styles.css`):** Diseño *mobile-first*, contraste WCAG 2.2 AA (`>= 4.5:1`), objetivos táctiles mínimos de `44 × 44 px`, modo oscuro (`html.dark`), texto ampliado (`A+` con `html.text-large`), soporte para `prefers-reduced-motion` y estilos de impresión (`@media print`).
* **Vanilla JavaScript (ES6+):** Arquitectura modular sin frameworks pesados, persistencia reactiva y sincronización entre pestañas mediante `localStorage` (`safepulse_db_v1`), saneamiento de imágenes vía Canvas, síntesis de audio ambiental con Web Audio API y asistente virtual contextual por rol.

---

## Guía Rápida de Prueba (Demo y Sincronización)

* **Estudiante:** Abre `pages/estudiante.html`, acepta el aviso de privacidad, registra estado de ánimo, activa SOS o envía un reporte anónimo para obtener su código `SP-XXXX`. En *Perfil anónimo* puede usar **«Limpiar dispositivo»** si navega desde un equipo compartido.
* **Apoderado:** Abre `pages/apoderado.html` y usa *"Entrar rápido con cuenta demo (Carolina Mendoza)"* (o ingresa credenciales propias). Puede probar vinculación, descanso nocturno, mapa SOS, expediente (PIN `1234`) y cerrar sesión al terminar.
* **Psicólogo / Tutor:** Abre `pages/psicologo.html` y usa *"Demo Psicóloga"* (**Dra. Valeria Torres**) o *"Demo Tutor"* (**Prof. Diego Morales**) para filtrar casos, cambiar estados/severidad, responder al PIN del estudiante o imprimir el resumen preventivo.
* **Reinicio:** Usa el botón **"Reiniciar demo"** en la cabecera de `index.html` o en los controles de accesibilidad para restaurar los datos iniciales de prueba.

---

## Estructura del Repositorio (13 archivos)

```text
safepulse-landing/
├── .gitattributes
├── .gitignore
├── favicon.ico
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── apoderado.js
│   ├── estudiante.js
│   ├── psicologo.js
│   └── utils.js
└── pages/
    ├── apoderado.html
    ├── estudiante.html
    └── psicologo.html
```