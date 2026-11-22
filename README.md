# SafePulse · Plataforma de Convivencia y Bienestar Escolar 🛡️

![GitHub Pages Deployment](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)
![Proyecto UPC](https://img.shields.io/badge/UPC-Ingenier%C3%ADa%20de%20Sistemas-blue?style=for-the-badge)

# SafePulse · Plataforma de Convivencia y Bienestar Escolar

Aplicación web responsiva multi-rol (versión escritorio y móvil) para la prevención, contención emocional y atención del ciberacoso escolar en la I.E. San Martín.

## Vistas y segmentos incluidos
- **Selector de rol (`index.html`):** Acceso diferenciado por perfil institucional y familiar.
- **Portal y App Estudiante (`pages/estudiante.html`):** Contención emocional con alias anónimo, botón SOS, respiración guiada 4-7-8, reporte anónimo con código PIN y salida discreta.
- **Portal y App Apoderado (`pages/apoderado.html`):** Validación institucional, vinculación consentida por código de 6 dígitos, resumen semanal de bienestar, alerta SOS con mapa condicional, expediente protegido con PIN y firma de actas.
- **Panel Web y App Triaje Psicólogo / Tutor (`pages/psicologo.html`):** Tablero de clima escolar, buzón de alertas anonimizadas, gestión de tickets con visor seguro sin metadatos EXIF, chat asíncrono y métricas preventivas.


🌐 **Landing Page Oficial:** [https://safepulse-upc.github.io/safepulse-landing/](https://safepulse-upc.github.io/safepulse-landing/)

---

## 🛠️ Tecnologías Utilizadas

- **HTML5 Semántico:** Estructuración accesible y compatible con lectores de pantalla.
- **CSS3 (Mobile-First):** Diseño adaptable con Flexbox, CSS Grid y variables globales WCAG AA.
- **Vanilla JavaScript (ES6+):** Lógica interactiva de respiración guiada y manipulación del DOM sin dependencias externas.

---

## 📂 Arquitectura del Proyecto

```text
safepulse-landing/
├── css/
│   └── styles.css
├── js/
│   ├── apoderado.js
│   ├── estudiante.js
│   ├── psicologo.js
│   └── utils.js
├── pages/
│   ├── apoderado.html
│   ├── estudiante.html
│   └── psicologo.html
├── .gitignore
├── favicon.ico
├── index.html
└── README.md