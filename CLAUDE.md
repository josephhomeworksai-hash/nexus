@AGENTS.md

# NEXUS (antes "My Portfolio of People")

Plan del producto: `docs/MASTERPLAN.md` (leerlo antes de cualquier fase nueva). Toda la interfaz va en inglés.

## Estado actual: conectando servicios (Módulo 2)

Todo es real (login, datos, fotos, pagos, AI y borrar cuenta). La AI espera la clave `OPENAI_API_KEY` en Vercel:

- **Datos:** REALES en Supabase. `src/lib/store.tsx` carga y guarda (contactos, áreas, interacciones, áreas propias) con el
  cliente del navegador; RLS limita cada fila a su dueño. La pantalla cambia al instante y, si Supabase rechaza algo,
  avisa y recarga. `src/lib/db.ts` traduce filas ↔ tipos de `src/lib/data.ts`. La fecha de hoy es la real.
  Los 8 contactos de ejemplo se cargan con `node --env-file=.env.local scripts/seed-sample-contacts.ts <email>`
  (ya cargados en la cuenta de tareas; no duplica). `scripts/` está fuera del tsconfig de la app.
- **Fotos de contactos:** REALES en Supabase Storage (bucket privado `contact-photos`, carpeta `<user_id>/<contact_id>/`).
  `src/lib/photo.ts` las reduce en el navegador a WebP de 512 px (quita GPS y otros datos ocultos); `store.tsx` sube,
  reemplaza (borra la anterior) y borra la foto con el contacto, y las muestra con enlaces firmados de 1 hora.
- **Login con Google:** REAL (Supabase Auth). `src/proxy.ts` renueva la sesión y manda a `/` a quien entre sin sesión a
  `/contacts`, `/insights`, `/settings` o `/admin`; `(app)/layout.tsx` lee el usuario (`src/lib/auth.ts`) y lo comparte con
  `useSession()`. `/admin` solo para correos en `ADMIN_EMAILS` (variable de Vercel). Callback en `/auth/callback`, salir en
  `POST /auth/signout`. Con Cache Components, lo que lee la sesión va dentro de `<Suspense>` y tras `await io()`.
- **Pagos:** REALES con Stripe en modo test. Cuenta de Stripe **"NEXUS"** separada (sandbox `acct_1UnlFXCZ7fm6GflA`,
  "Entorno de prueba de NEXUS"); la cuenta "Task App 2026 Joseph" es de otro proyecto (TaskMaster): no tocarla.
  Producto "NEXUS Premium": $4.99/mes y $39/año (`STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`); portal configurado
  para cancelar al final del período y cambiar de plan. Rutas: `/api/checkout`, `/api/portal`, `/api/billing` y
  `/api/webhook` (verifica la firma; único lugar que cambia `profiles.plan`, con la clave secreta de Supabase;
  `syncSubscription` en `src/lib/stripe.ts` relee la suscripción en Stripe, así que repetir un aviso no duplica nada).
  Stripe CLI en `~/.local/bin/stripe` (Homebrew no funciona en esta Mac), sesión en el sandbox NEXUS. En local:
  `stripe listen --forward-to localhost:3000/api/webhook`. Webhook de producción `we_1UnlrICZ7fm6GflAk4iCUA1O`
  ✅ **activado** (19 dic), tras publicar `main`. La clave de Stripe empieza por `rk_test_` (clave
  secreta con permisos, sin operaciones delicadas). Sin Stripe Tax ni emails propios (los recibos los manda Stripe).
- **Insights (`/insights`):** las estadísticas se calculan en vivo con los contactos reales (sin AI).
- **AI (OpenAI directo, SDK `openai` fijo):** `src/lib/openai.ts` (cliente, modelos por variable `OPENAI_TEXT_MODEL` /
  `OPENAI_TRANSCRIBE_MODEL`; por defecto `gpt-6-luna` y `gpt-transcribe`, con respaldo si la cuenta no tiene el modelo),
  `src/lib/ai-guard.ts` (sesión, Premium, límites del mes: 100 notas de voz y 200 briefings+mails; registra en `ai_usage`
  con la clave secreta), `src/lib/ai-prompts.ts` (instrucciones y esquemas JSON estrictos). Rutas `/api/ai/voice-contact`,
  `/api/ai/voice-interaction`, `/api/ai/voice-update` (botón en Edit contact: cambia solo lo que dices y agrega key points), `/api/ai/briefing`, `/api/ai/email`. `voice.tsx` graba con el micrófono (máx. 4:00); el audio
  no se guarda. Sin clave, las rutas responden 503. ✅ (17 dic) Probado con OpenAI real (proyecto "NEXUS" en OpenAI,
  clave "NEXUS Vercel" con límite de $10/mes, en los 3 entornos de Vercel): voz, briefing y mail.
- **Borrar cuenta:** `DELETE /api/account` (pide `{"confirm":"DELETE"}`): cancela la suscripción en Stripe, borra fotos y el
  usuario; las tablas se borran en cascada. No probado de punta a punta (no se borró la cuenta de tareas).
- **Admin:** números reales desde `/api/admin/stats` (solo `ADMIN_EMAILS`; nunca contactos ni notas).
- **Seguridad:** cabeceras en `next.config.ts`; migración `20261217220000_security_hardening.sql` (pegar en SQL Editor).
- **Apariencia:** tema, acento y vista del portafolio viven en `src/lib/prefs.ts` (localStorage, clave `nexus-prefs`). Los colores son variables CSS en `src/app/globals.css` (`data-theme` y `data-accent` en `<html>`): usar siempre los tokens (`bg-surface`, `text-muted`, `bg-accent`, `text-on-accent`…), nunca colores fijos.

## Entrega del profesor (manda sobre el curso)

Instrucciones en `docs/instrucciones-del-profesor.docx`. Si el curso de Rupo y el profesor chocan, gana el profesor:

- **AI:** la API de **OpenAI** directa (`OPENAI_API_KEY`), no Vercel AI Gateway.
- **Repositorio de GitHub público** (el profesor tiene que poder abrirlo).
- **Presentación en PowerPoint** con capturas; video demo de 5 minutos o menos.
- Obligatorio: Supabase (base de datos y Storage), Vercel con URL pública, Stripe solo en modo test, Google OAuth.
- Documento de diseño en `.md` desde el punto de vista del negocio, con al menos 2 planes futuros.
- Sin Resend por ahora.

## Cuenta para todos los servicios

Todo (GitHub, Vercel, Supabase, Google Cloud, Stripe, OpenAI) se crea con la cuenta de tareas
de Joseph ("Homework Joseph AI"). En GitHub es `josephhomeworksai-hash`; los commits usan su
dirección noreply de GitHub.

- **Vercel:** proyecto `nexus` en el equipo `josephhomeworksai-9089` (plan Hobby).
  URL de producción: https://nexus-ashy-sigma-pids70lfrk.vercel.app
- **Vercel CLI:** en esta computadora la sesión por defecto es la cuenta personal. Para NEXUS usar
  SIEMPRE `--global-config ~/.vercel-nexus` (ej. `vercel env pull .env.local --global-config ~/.vercel-nexus`).

## Estado de la publicación (17 dic 2026)

Hecho:
- GitHub: repo público https://github.com/josephhomeworksai-hash/nexus (`main` y `staging`).
- Vercel: proyecto `nexus`; despliega solo con cada push a `main`. ✅ (19 dic) PR #1 juntado: la URL pública ya tiene la app real.
- Supabase: proyecto `nexus` en la organización **Homework-AI**. Tablas creadas (17 dic) con
  `supabase/migrations/20261217050654_init_schema.sql`, pegado en el SQL Editor: profiles, areas (87 predefinidas),
  contacts, contact_areas, interactions, ai_usage + bucket privado `contact-photos`. RLS en todo; sin login no se lee nada.
  El conector MCP de Supabase no está autorizado: los cambios de base de datos se aplican pegando SQL en el SQL Editor.

Siguiente, en este orden:
1. ✅ (17 dic) En Vercel, los 3 entornos: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   `SUPABASE_SECRET_KEY` (claves nuevas, no legacy). Traídas a `.env.local`; conexión probada (HTTP 200).
   El Vercel CLI global de esta Mac es viejo (53) y falla en preview: usar `npx -y vercel@latest …`.
2. ✅ `@supabase/supabase-js` + `@supabase/ssr` instalados; clientes en `src/lib/supabase/` (client, server, admin).
3. ✅ Tablas creadas. ✅ (17 dic) Las pantallas leen y escriben en Supabase; 8 contactos de ejemplo cargados en la
   cuenta de tareas. Probado en localhost: crear (con área propia), editar, agregar interacción, borrar, Insights.
4. Login con Google. ✅ Configurado (17 dic): Google Cloud proyecto `nexus` (`copper-poet-518005-i4`, en Chrome
   `authuser=4`), pantalla de consentimiento "Nexus Personal CRM" (Google rechazó "NEXUS" a secas), cliente OAuth
   "NEXUS web"; en Supabase el proveedor Google activo, Site URL = la URL de Vercel y Redirect URLs para localhost,
   producción y previews (`https://nexus-*-josephhomeworksai-9089.vercel.app/**`).
   ✅ App de Google **En producción** (17 dic): marca completa (inicio, `/privacy`, `/terms`), cualquier cuenta de Google
   puede entrar; solo pide nombre y email, así que no necesita verificación. ✅ Código hecho y probado en localhost.
   ✅ (19 dic) `ADMIN_EMAILS` con los 3 Gmail del equipo (3 entornos). ✅ (19 dic) Client secret de Google rotado
   (el nuevo está en Supabase; login probado en producción).
5. ✅ (17 dic) Supabase Storage para fotos de contactos. Probado: subir, recargar, cambiar (borra la anterior), borrar
   con el contacto, y sin enlace firmado no se abre. Google ahora siempre muestra "Selecciona una cuenta".
6. ✅ (17 dic) Stripe en modo test (Módulo 3 · 3.2–3.4). Probado en localhost: pago con 4242 → Premium, portal,
   cancelar → Free, firma falsa rechazada (400), aviso repetido sin efecto. **Al hacer el PR a `main`:** activar el
   webhook de producción (`stripe webhook_endpoints update we_1UnlrICZ7fm6GflAk4iCUA1O --disabled=false`) y probar
   un pago en la URL de Vercel.
7. ✅ (17 dic) OpenAI conectado y probado (`OPENAI_API_KEY` en los 3 entornos). Falta solo grabar una nota con el micrófono.
8. ✅ Botón "Mockup" quitado. ✅ Auditoría (17 dic). ✅ PR #1 `staging` → `main` juntado y webhook de Stripe activado (19 dic).
   Falta: probar en la URL pública (login, contacto, pago 4242, nota de voz real).
9. ✅ `docs/DESIGN.md` y `docs/NEXUS-presentation.pptx` (notas del orador = guion). Falta: el video ≤ 5 min.
   Resumen de la sesión del 17 dic: `docs/INFORME-SESION.md`.

## Capturas del proceso

Cada paso importante deja una captura en `docs/screenshots/` y una línea en `docs/SCREENSHOTS.md`
(para el PowerPoint). Escritorio a 1440 px y celular a 375 px.

## Seguridad: variables de entorno

1. Nunca pedir ni aceptar claves, tokens ni contraseñas por el chat. Si llega una, avisar y pedir que se rote.
2. Las variables se crean en Vercel (Production, Preview y Development). Claude solo dice el NOMBRE y dónde se consigue el valor.
3. Se traen a local con `vercel env pull .env.local` y se confirman solo los nombres.
   Forma permitida (Módulo 3 · 3.3): el usuario copia una clave y Claude la manda del portapapeles (`pbpaste`) directo a
   `vercel env add` en un comando encadenado, comprobando solo el prefijo y sin imprimir el valor. Igual con secretos
   que da una CLI (`stripe listen --print-secret`, webhook nuevo): van directo a Vercel sin mostrarse.
4. Nunca leer ni mostrar `.env.local` ni el valor de un secreto.
5. El código lee `process.env.NOMBRE`; `.env*` está en `.gitignore`.

## Git

Solo dos ramas fijas; no crear otras salvo que se pida:

- `main` = producción ("producción", "prod", "online", "la web", "publicar").
- `staging` = desarrollo ("desarrollo", "dev", "staging", "pruebas").

Todos los commits van en `staging`. Pasar a `main` solo con un pull request. Nunca commit ni push directo a `main`.
