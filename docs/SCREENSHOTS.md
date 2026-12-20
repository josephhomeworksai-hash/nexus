# Screenshots del proceso

Capturas para el PowerPoint (lo pide el profesor: "Include screenshots of the app").
Los archivos están en `docs/screenshots/`, numerados en orden. Se agregan a medida que avanzamos.

Convención de nombres: `NN-fase-pantalla-dispositivo.png` (desktop = 1440 px, mobile = 375 px).

## Fase 1 · Mockup (datos de ejemplo, nada conectado) · 16 dic 2026

| # | Archivo | Qué muestra |
|---|---|---|
| 01 | `01-mockup-landing-desktop.png` | Landing: "Remember everyone you meet." y botón Continue with Google |
| 02 | `02-mockup-pricing-desktop.png` | Precios: Free $0 y Premium $4.99/mes o $39/año |
| 03 | `03-mockup-portfolio-desktop.png` | Portafolio en tarjetas, con búsqueda y filtros por empresa, área y ciudad |
| 04 | `04-mockup-profile-desktop.png` | Perfil de un contacto: timeline, asistente AI, datos de contacto |
| 05 | `05-mockup-insights-desktop.png` | Insights bloqueado para usuarios Free (función Premium) |
| 06 | `06-mockup-settings-desktop.png` | Settings: apariencia (tema, color, vista), plan y datos |
| 07 | `07-mockup-new-contact-desktop.png` | Formulario para agregar un contacto |
| 08 | `08-mockup-landing-mobile.jpg` | Landing en celular |
| 09 | `09-mockup-portfolio-mobile.jpg` | Portafolio en celular con la barra inferior |

## Fase 2 · Publicación (GitHub, Vercel, Supabase, Google, Stripe, OpenAI)

| # | Archivo | Qué muestra |
|---|---|---|
| 10 | `10-github-repo-public.png` | Repositorio público `josephhomeworksai-hash/nexus` en GitHub, ramas main y staging |
| 11 | `11-vercel-first-deploy.png` | Vercel: "Deployed to Production" en 29 segundos |
| 12 | `12-vercel-live-landing-desktop.png` | La app publicada en https://nexus-ashy-sigma-pids70lfrk.vercel.app |
| 13 | `13-vercel-live-portfolio-mobile.jpg` | La app publicada en celular |
| 14 | `14-supabase-tables.png` | Supabase: las 6 tablas de NEXUS creadas (Table Editor) |
| 15 | `15-google-login-settings.jpg` | Login real con Google: Settings muestra la cuenta con la que se entró |
| 16 | `16-supabase-portfolio-real-data.jpg` | El portafolio leyendo los contactos guardados en Supabase |
| 17 | `17-contact-photo-storage.jpg` | Foto de contacto guardada en Supabase Storage (bucket privado, enlace temporal) |
| 18 | `18-stripe-checkout-test.jpg` | Stripe Checkout del sandbox NEXUS: Premium $4.99/mes |
| 19 | `19-settings-premium-real.jpg` | Settings tras pagar: Premium activo, precio y renovación leídos de Stripe |
| 20 | `20-stripe-customer-portal.jpg` | Customer Portal de Stripe para cancelar o cambiar de plan |


### Todas las pantallas (17 dic 2026, localhost con la cuenta de tareas en Premium)

Escritorio a 1440 px y celular a 375 px. Las de celular se sacaron con un marco de 375 px dentro de la app.

| # | Escritorio (1440 px) | Celular (375 px) | Qué muestra |
|---|---|---|---|
| 21 | `21-landing-1440.png` | `21-landing-375.png` | Página de inicio |
| 22 | `22-pricing-1440.png` | `22-pricing-375.png` | Precios: Free y Premium ($4.99/mes o $39/año) |
| 23 | `23-portfolio-1440.png` | `23-portfolio-375.png` | El portafolio con filtros por empresa, área y ciudad |
| 24 | `24-contact-profile-1440.png` | `24-contact-profile-375.png` | Perfil: timeline, asistente de AI, datos de contacto |
| 25 | `25-add-contact-1440.png` | `25-add-contact-375.png` | Agregar contacto (con nota de voz Premium) |
| 26 | `26-insights-1440.png` | `26-insights-375.png` | Insights: estadísticas en vivo del portafolio |
| 27 | `27-settings-1440.png` | `27-settings-375.png` | Settings: cuenta, apariencia, plan real y notas de voz del mes |
| 28 | `28-admin-1440.png` | `28-admin-375.png` | Admin con números reales (solo correos del equipo) |
| 29 | `29-ai-briefing-no-key-1440.png` | — | El briefing cuando todavía falta la clave de OpenAI: aviso claro, sin romperse |
| 30 | `30-edit-contact-1440.png` | `30-edit-contact-375.png` | Editar contacto |
| 31 | `31-privacy-1440.png` | — | Política de privacidad |
| 32 | — | `32-terms-375.png` | Términos |
| 33 | `33-ai-briefing-1440.png` | — | Briefing real generado por OpenAI desde las notas de Michael |
| 34 | `34-ai-email-draft-1440.png` | — | Mail de seguimiento real (en español, firmado "Joseph") listo para abrir en Gmail |
| 35 | `35-ai-voice-update-1440.png` | — | Editar un contacto con una nota de voz: la AI cambia solo el mail, la ciudad y agrega un key point |
| 36 | `36-ai-voice-recording-1440.png` | — | Grabando una nota de voz para un contacto nuevo |
| 37 | `37-ai-voice-contact-draft-1440.png` | — | Contacto nuevo llenado por la AI desde la nota de voz (audio real, OpenAI real) |
| 38 | `38-ai-voice-contact-draft-details-1440.png` | — | El mismo borrador: key points, contact info y la primera conversación |
| 39 | `39-ai-voice-interaction-1440.png` | — | Nota de voz en el timeline: la AI propone la interacción y un key point nuevo |

Falta: captura de la nota de voz grabada con el micrófono (la tiene que grabar una persona).

## Pendiente (lo hace el equipo)

- Capturas y video de uso real de la app para la demo (5 minutos o menos).
