# SafePulse · Plataforma Web de Bienestar y Prevención Escolar

![Estado](https://img.shields.io/badge/Estado-Prototipo_Web_Funcional-047857?style=flat-square)
![Accesibilidad](https://img.shields.io/badge/Accesibilidad-Contrastes_AA_y_Teclado-0369a1?style=flat-square)
![Despliegue](https://img.shields.io/badge/GitHub_Pages-Activo-334155?style=flat-square)

**SafePulse** es un prototipo web responsivo orientado a prevenir, detectar tempranamente y atender situaciones de ciberacoso escolar mediante contención emocional inmediata, reportes anónimos con saneamiento local de metadatos EXIF y acompañamiento familiar e institucional.

**Enlace activo en GitHub Pages:** https://safepulse-upc.github.io/safepulse-landing/

---

## Arquitectura Multirol (30 HU Core · 158 SP)

La aplicación organiza los flujos centrales en tres vistas especializadas desde `index.html`, alineadas con el documento de trabajo *TF_Grupo05_HCI_for_UX_Design_Actualizado_V2*:

1. **Estudiante (`pages/estudiante.html`):** Acceso directo y anónimo sin contraseña bajo el alias **Colibrí Azul**, rotación de mensajes de aliento, respiración guiada 4-7-8 de 1 minuto, audio ambiental Lo-fi sintetizado con Web Audio API, botón SOS sincronizado, registro emocional diario, contactos de confianza (validación de 9 dígitos), reporte anónimo con código PIN (`SP-XXXX`), eliminación local de metadatos EXIF mediante Canvas API, directorio de apoyo externo (`Línea 100`, `SíseVe`, `Línea 113`), limpieza de dispositivo compartido y salida discreta con la tecla `Esc` (calculadora en móvil/tablet y apuntes escolares en escritorio).
2. **Apoderado (`pages/apoderado.html`):** Inicio de sesión familiar, vinculación consentida mediante código temporal de 6 dígitos (`482 - 915` por defecto), visualización de tendencias semanales por emojis sin acceso a diarios privados, recordatorio de descanso nocturno (desde las 22:00 h), ubicación referencial condicional ante alerta SOS, recepción y confirmación de citaciones escolares, expediente protegido por PIN (`2026` o `1234`), conformidad de actas (`AC-018` / `AC-019`) y mensajería con tutoría.
3. **Psicólogo / Tutor (`pages/psicologo.html`):** Panel institucional con inicio de sesión para Psicología Escolar y Tutoría, buzón de alertas anonimizadas, filtro de falsos positivos, alerta de contención emocional, visor seguro de evidencias sin descarga con marca de agua y registro en bitácora de auditoría, citación a apoderados, derivación externa, panel de coordinación docente por aula y métricas preventivas por grado y edad.

---

## Alcance Técnico y Simulaciones de Demostración

- **Persistente y funcional en cliente:** Navegación multirol, sincronización entre pestañas con `localStorage` (`safepulse_db_v1`), eliminación real de metadatos EXIF de imágenes vía `HTMLCanvasElement`, síntesis de sonido Lo-fi con `AudioContext`, modo oscuro (`html.dark`), texto ampliado (`A+`), soporte para `prefers-reduced-motion` y vista de impresión (`@media print`).
- **Simulado para demostración:** Autenticación de un clic, ubicación referencial SOS, verificación biométrica de demostración y envío de citaciones/derivaciones operan localmente sin servidor externo ni base de datos en la nube.

---

## Guía Rápida de Prueba

- **Estudiante:** Abre `pages/estudiante.html`, acepta las condiciones de privacidad, registra estado de ánimo, activa SOS o envía un reporte anónimo para obtener su código `SP-XXXX`. En *Perfil anónimo* puede usar **«Limpiar dispositivo»** si navega desde un equipo compartido.
- **Apoderado:** Abre `pages/apoderado.html` y usa *"Demo Madre (Carolina Méndez)"* o *"Demo Padre (Roberto Méndez)"*. Puede probar vinculación consentida, descanso nocturno, mapa SOS, expediente (PIN `2026` o `1234`) y confirmar citaciones enviadas desde Psicología.
- **Psicólogo / Tutor:** Abre `pages/psicologo.html` y usa *"Demo Psicóloga"* (**Dra. Valeria Torres**) o *"Demo Tutor"* (**Prof. Diego Morales**) para filtrar casos (incluyendo `Falso positivo`), citar padres, coordinar acciones docentes o revisar métricas por grado y edad.
- **Reinicio:** Usa **"Reiniciar demo"** en `index.html` o en los controles de accesibilidad para restaurar los datos iniciales.

## Estructura del Repositorio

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