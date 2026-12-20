# Bienvenido a NEXUS: guía para trabajar en el proyecto

NEXUS es un CRM personal para estudiantes de negocios: guardas a la gente que conoces, cómo la conociste y de qué
hablaron. Tiene un plan gratis y uno Premium ($4.99/mes) con notas de voz y redacción con AI.

- **App en vivo:** https://nexus-ashy-sigma-pids70lfrk.vercel.app
- **Repositorio:** https://github.com/josephhomeworksai-hash/nexus
- **Equipo:** Joseph Benzaquen, Israel Pollack y Joel Aserraf

## 1. Invitaciones que vas a recibir

Acepta cada una desde el mail que te llegue (revisa spam). Todas son para `israelpollakfederic@gmail.com`
(en GitHub, para el usuario `israelpollak-hub`). Los Gmail del equipo están en `ADMIN_EMAILS`; si no puedes entrar a `/admin`, avísale a Joseph.

| Servicio | Qué es | Para qué lo usas |
|---|---|---|
| **GitHub** | El código | Clonar, hacer commits en `staging` y abrir pull requests |
| **Supabase** (org "Homework-AI", proyecto `nexus`) | Base de datos, login y fotos | Ver tablas, usuarios y el bucket `contact-photos`; correr SQL |
| **Stripe** (cuenta "NEXUS", solo modo test) | Pagos | Ver suscripciones de prueba, el webhook y los precios |
| **OpenAI** (proyecto "NEXUS") | La AI | Ver uso y gasto (límite de $10/mes) |
| **Google Cloud** (proyecto `nexus`) | Login con Google | La pantalla de consentimiento y el cliente OAuth "NEXUS web" |
| **Vercel** | Hosting | Sin invitación: el plan gratis no admite miembros (ver el punto 3) |

## 2. Correr el proyecto en tu computador

Necesitas Node.js 22 o más nuevo y Git.

```bash
git clone https://github.com/josephhomeworksai-hash/nexus.git
cd nexus
git checkout staging
npm install
```

Crea un archivo `.env.local` en la carpeta del proyecto con las variables de abajo. **Joseph te pasa los valores por un
enlace seguro de un solo uso, nunca por mail ni WhatsApp.** El archivo ya está en `.gitignore`: nunca lo subas a GitHub.

| Variable | Qué es |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Dirección del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase (va al navegador) |
| `SUPABASE_SECRET_KEY` | Clave secreta de Supabase (solo servidor) |
| `STRIPE_SECRET_KEY` | Clave de Stripe en modo test (empieza por `rk_test_`) |
| `STRIPE_WEBHOOK_SECRET` | Firma del webhook (en local, la da `stripe listen`) |
| `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY` | Los precios de Premium |
| `OPENAI_API_KEY` | Clave de OpenAI |
| `OPENAI_TEXT_MODEL`, `OPENAI_TRANSCRIBE_MODEL` | Opcionales: los modelos de AI (tienen valor por defecto) |
| `ADMIN_EMAILS` | Correos que pueden entrar a `/admin`, separados por comas |

Después:

```bash
npm run dev
```

Abre http://localhost:3000 y entra con tu cuenta de Google.

**Para probar pagos en local**, instala la [Stripe CLI](https://docs.stripe.com/stripe-cli), entra con `stripe login` en la
cuenta "NEXUS" y deja corriendo:

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

Paga con la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.

## 3. Reglas de trabajo

- **Ramas:** solo dos. `main` es producción (lo que ve el profesor). `staging` es desarrollo.
  Todos los commits van en `staging`. A `main` solo se llega con un pull request de `staging` a `main`.
  **Nunca hagas commit ni push directo a `main`.**
- **Despliegue:** Vercel publica solo al juntar un PR en `main`. El plan gratis de Vercel (Hobby) no deja agregar
  miembros, así que Joseph junta los PR (ver "Cómo llega tu trabajo a la web").
- **Base de datos:** los cambios se escriben como migración en `supabase/migrations/` y se pegan a mano en el
  SQL Editor de Supabase. Nunca borres datos de producción sin avisar.
- **Secretos:** nunca en el código, en un commit, en un chat ni en una captura. El código los lee con `process.env.NOMBRE`.
  Si se filtra uno, se rota en el servicio y se actualiza en Vercel.
- **Stripe:** solo modo test. Nunca se cobra de verdad.
- **Toda la interfaz va en inglés.**

### Cómo llega tu trabajo a la web

1. **Antes de empezar**, baja lo último: `git checkout staging` y `git pull`. Así no pisas lo que hizo otro.
2. **Trabaja en local** con `npm run dev` y prueba en http://localhost:3000 (tu Claude puede abrirlo y probar ahí).
3. **Haz commit y push a `staging`** cuando algo funcione. Lo que no está en GitHub, Joseph no lo ve.
4. **Avísale a Joseph** cuando quieras que se publique. Él revisa, abre el PR de `staging` a `main` y lo junta;
   Vercel publica la web solo.

No necesitas entrar a Vercel. Los enlaces de prueba que Vercel crea con cada push a `staging` piden iniciar sesión
en Vercel, así que tu forma de probar es localhost.

**Ojo: Supabase y Stripe son los mismos para local y para la web.** Lo que crees, borres o cambies ahí se ve en
la página pública al momento, sin push. Por eso:

- Si cambias la base de datos (SQL), solo **agrega** cosas (tablas o columnas nuevas). Borrar o renombrar una
  columna que la web actual usa la rompe antes de que se publique tu código. Si de verdad hace falta, coordínalo
  con Joseph.
- Al pedir que se publique, dile a Joseph qué SQL corriste.
- Si agregas una variable nueva a `.env.local`, dile a Joseph el **nombre** para que la agregue en Vercel
  (nunca el valor por chat).

## 4. Cómo está organizado el código

Next.js 16 (App Router) con TypeScript y Tailwind.

```
src/
  app/
    (public)/        inicio, precios, privacidad y términos (sin login)
    (app)/           la app con login: contacts, insights, settings, admin
    api/             rutas del servidor
      ai/            briefing, email, voice-contact, voice-interaction, voice-update (OpenAI)
      checkout/ portal/ billing/ webhook/   Stripe
      account/       borrar la cuenta
      admin/stats/   números del panel admin (solo ADMIN_EMAILS)
    auth/            callback del login con Google y cerrar sesión
  components/        piezas de pantalla (shell, formulario de contacto, voz…)
  lib/
    store.tsx        carga y guarda contactos, áreas e interacciones en Supabase
    db.ts            traduce filas de la base de datos ↔ tipos de data.ts
    data.ts          tipos y las 87 áreas predefinidas
    photo.ts         reduce las fotos a WebP de 512 px antes de subirlas
    stripe.ts        cliente de Stripe y syncSubscription
    openai.ts        cliente de OpenAI y modelos
    ai-guard.ts      revisa sesión, plan Premium y límites del mes; registra en ai_usage
    ai-prompts.ts    instrucciones y formatos JSON para la AI
    prefs.ts         tema, color y vista (se guardan en el navegador)
    supabase/        clientes de Supabase: navegador, servidor y admin
  proxy.ts           renueva la sesión y protege las rutas con login
supabase/migrations/ el SQL de la base de datos
scripts/             cargar contactos de ejemplo y generar la presentación
```

**Base de datos (Supabase):** `profiles`, `areas`, `contacts`, `contact_areas`, `interactions` y `ai_usage`, más el bucket
privado `contact-photos`. Todas tienen RLS: cada usuario solo ve sus filas.

**Cómo fluye un pago:** Settings → `/api/checkout` → Stripe Checkout → Stripe avisa a `/api/webhook` (verifica la firma) →
el webhook cambia `profiles.plan`. Es el único lugar que cambia el plan.

**Cómo fluye la AI:** la pantalla manda la petición a `/api/ai/...` → `ai-guard.ts` revisa sesión, Premium y límite →
OpenAI responde → se guarda el uso en `ai_usage`. La clave de OpenAI nunca llega al navegador.

## 5. Documentos del proyecto

| Archivo | Qué tiene |
|---|---|
| `CLAUDE.md` | Estado completo del proyecto y reglas (Claude Code lo lee solo). Algunas notas son de la Mac de Joseph, como `--global-config ~/.vercel-nexus` |
| `docs/MASTERPLAN.md` | El plan del producto |
| `docs/DESIGN.md` | Documento de diseño para el profesor (negocio, planes, futuro) |
| `docs/NEXUS-presentation.pptx` | La presentación; las notas del orador son el guion del video |
| `docs/INFORME-SESION.md` | Qué se hizo y cómo se probó |
| `docs/SCREENSHOTS.md` y `docs/screenshots/` | Capturas del proceso |
| `docs/instrucciones-del-profesor.docx` | Lo que pide el profesor |

## 6. Qué falta para entregar

- ✅ (19 dic) Todo probado en la URL pública: login con Google, contactos y fotos, pago 4242 y portal de Stripe,
  notas de voz reales, briefing y mail, y editar un contacto con una nota de voz.
- Video demo de 5 minutos o menos (guion en las notas de la presentación).
- Todos tenemos que entender el proyecto entero: hay examen oral.
