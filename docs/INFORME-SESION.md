# Informe de la sesión · 17 de diciembre de 2026

Trabajo hecho sin supervisión, solo en la rama `staging`. No hubo merge ni push a `main`. Ningún secreto se leyó ni se mostró.

## Lo que te toca a ti (en orden)

1. **Pegar el SQL en Supabase.**
   - Archivo: `supabase/migrations/20261217220000_security_hardening.sql`.
   - Dónde: SQL Editor del proyecto `nexus`.
   - Qué hace: el navegador ya no puede escribir en `ai_usage` (solo el servidor) y pone límites de largo a los textos.
   - Sin pegarlo la app funciona igual; es una capa extra de seguridad.
2. **OpenAI.**
   - Entra en https://platform.openai.com con la cuenta de tareas.
   - Carga unos $5 de crédito y pon un límite de gasto mensual de unos $10.
   - Crea una clave de proyecto "NEXUS" y cópiala.
   - En la próxima sesión di "copiada": la mando a Vercel (`OPENAI_API_KEY`, 3 entornos) con el método del portapapeles, sin verla.
   - Después vacía el portapapeles. Todavía puede tener la clave de Stripe de antes.
3. **Grabar la nota de voz de prueba** en http://localhost:3000/contacts/new (o en la URL de Vercel):
   1. Pulsa el micrófono morado.
   2. Acepta el permiso del micrófono.
   3. Habla unos 30 segundos, por ejemplo: "Conocí ayer a Daniel Katz en un coffee chat de Goldman Sachs en Nueva York, es analista de Equities, hablamos de la mesa de trading, hacer seguimiento la semana que viene".
   4. Revisa el borrador.
   - Prueba también el briefing y el mail en el perfil de Michael Torres.
4. **Revisar y aprobar el PR** `staging` → `main`. El enlace está abajo. Al juntarlo:
   - Activa el webhook de producción de Stripe:
     ```bash
     ~/.local/bin/stripe webhook_endpoints update we_1UnlrICZ7fm6GflAk4iCUA1O --disabled=false
     ```
   - Prueba un pago con la tarjeta 4242 en la URL de Vercel.
5. **Rotar el Client secret de Google** antes de entregar (se vio en una captura del chat).
6. **ADMIN_EMAILS:** agrega los Gmail de Sruly y Joel. Hoy está configurado en los 3 entornos, pero no tengo sus correos, así que no lo cambié.
7. **Video de 5 minutos o menos.**
   - Usa `docs/NEXUS-presentation.pptx`.
   - Las notas del orador de cada diapositiva son el guion, con tiempos (0:00–4:50) y qué mostrar en pantalla.
8. **Keynote:** intenté abrir la presentación con Keynote para revisarla y se quedó colgado. Si quedó abierto un aviso de Keynote, ciérralo.

## Qué hice (commits en `staging`)

| Commit | Qué |
|---|---|
| `10f0695` | **OpenAI**: notas de voz reales (micrófono, máximo 4:00), crear contacto e interacción por voz, briefing y mail con AI, contador de notas de voz real en Settings |
| `dc5756d` | **Delete account real**: cancela la suscripción en Stripe, borra las fotos y el usuario (las tablas se borran en cascada) |
| `d9b68be` | **Auditoría**: migración de seguridad, cabeceras de seguridad, recorte del texto que va a OpenAI, **panel de Admin con números reales** |
| `a16dcf8` | 22 capturas nuevas (1440 y 375 px) y `docs/SCREENSHOTS.md` |
| `eb7becd`, `ab993f4` | `docs/DESIGN.md` (inglés) y `docs/NEXUS-presentation.pptx` (11 diapositivas) más el script que la genera |
| (último) | `CLAUDE.md` actualizado y este informe |

### Cómo funciona la AI

- **Notas de voz.** El navegador graba el audio y lo manda a nuestro servidor.
  1. El servidor comprueba sesión, Premium y límite del mes.
  2. OpenAI transcribe el audio (`gpt-transcribe`).
  3. Un modelo de texto (`gpt-6-luna`) devuelve los campos en un formato JSON estricto.
  4. El servidor limpia la respuesta: áreas solo de tu lista, fechas válidas, largos máximos.
  5. Devuelve un **borrador**. Nada se guarda hasta que apruebas.
  - El audio no se guarda nunca.
- **Briefing y mail.** Leen el contacto con tu sesión, así que solo puedes pedirlos sobre tus propios contactos. El mail va firmado con tu nombre real (antes decía "Alex").
- **Límites** (en el servidor, no se pueden saltar desde el navegador): 100 notas de voz al mes y 200 briefings+mails al mes. Cada uso se anota en `ai_usage` **solo si salió bien**.
- **Sin clave de OpenAI:** las rutas responden "AI isn't set up yet…" y la app no se rompe (captura 29).

## Qué probé y funcionó

- `npx tsc --noEmit`, `npx eslint .` y `npm run build` sin errores (26 páginas y 12 rutas API).
- Rutas de AI sin sesión → 401. Con sesión y plan Free → 403 "AI features are part of Premium".
- Con Premium y sin clave → 503 con un mensaje claro. El modal de briefing muestra el aviso y "Try again".
- Pagué Premium anual con la tarjeta de prueba 4242 (sandbox NEXUS). Settings muestra "$39 per year · renews on Dec 17, 2027" y "Voice notes this month 0 / 100" (contador real).
- `DELETE /api/account` sin sesión → 401.
- `/api/admin/stats` sin sesión → 404. El panel de Admin muestra los números reales (1 usuario, 1 Premium, 8 contactos…).
- Las cabeceras de seguridad llegan en cada respuesta.
- Capturas de todas las pantallas a 1440 y 375 px.

## Qué NO pude probar

- **Nada con OpenAI real:** falta la clave. No pude confirmar con tu cuenta que existan los modelos `gpt-6-luna` y `gpt-transcribe`.
  - Los tomé de la documentación de OpenAI de hoy.
  - Si alguno no existe, el código prueba solo uno de respaldo (`gpt-6.2-sol`, `whisper-1`).
  - También se pueden cambiar sin tocar código con las variables `OPENAI_TEXT_MODEL` y `OPENAI_TRANSCRIBE_MODEL`.
- **La grabación con el micrófono:** el navegador pide permiso y eso solo lo puede aceptar una persona.
- **Borrar una cuenta de verdad:** el modo automático bloqueó la llamada sobre la cuenta de tareas, con razón, y no creé cuentas de prueba para borrarlas. Revisé el código y los 401, pero el borrado completo está sin probar.
  - Para probarlo: entra con una cuenta de Google de prueba (no la de tareas), crea un contacto con foto y bórrala en Settings.
  - Después revisa que en Supabase no quede nada de esa cuenta.
- **Validador oficial del PowerPoint:** necesita una versión más nueva de Python. Revisé la presentación con un script propio (que nada se salga de la diapositiva y que los textos quepan) y miré la portada.

## Decisiones que tomé (la opción más segura)

- **ADMIN_EMAILS sin cambios:** tu mensaje decía "Gmail del equipo, o borra esta línea" sin los correos.
- **Límite de 200 briefings+mails al mes:** el MASTERPLAN solo fijaba el de voz (100). Lo agregué para que el costo no se dispare.
- **El uso solo se cuenta si la AI respondió bien:** un error no te gasta una nota.
- **El servidor escribe `ai_usage` con la clave secreta:** así nadie puede borrar o falsear su contador. La migración quita el permiso de escritura al navegador.
- **Las páginas solo se pueden mostrar dentro de un marco del mismo sitio** (`SAMEORIGIN`), no de otros. Lo necesitaba para sacar las capturas de 375 px sin pedirte que inicies sesión en otro navegador, y sigue bloqueando a sitios ajenos.
- **El panel de Admin ahora usa datos reales:** antes mostraba números inventados, que en un video o una auditoría habrían sido engañosos. Nunca muestra contactos ni notas.
- **La cuenta de tareas quedó en Premium anual** (pago de prueba) para probar y para las capturas. En Stripe es solo de prueba.

## Hallazgos de la auditoría

| Tema | Estado |
|---|---|
| RLS en todas las tablas, con dueño en cada política (incluido UPDATE con `WITH CHECK`) | ✅ Bien desde el inicio |
| `profiles.plan`: el usuario no puede cambiarlo (solo `full_name`) | ✅ |
| Storage privado, una carpeta por usuario, enlaces de 1 hora | ✅ |
| Claves secretas solo en el servidor (`server-only`); en el navegador solo las `NEXT_PUBLIC_` | ✅ |
| Webhook de Stripe: verifica la firma; repetir un evento no cambia nada | ✅ |
| Checkout: el precio lo elige el servidor (`monthly` o `yearly`), no el navegador | ✅ |
| Límite de AI: el navegador podía insertar filas en `ai_usage` | 🔧 Arreglado en la migración (no servía para hacer trampa, pero ya no hace falta) |
| Textos sin largo máximo (y se mandan a OpenAI) | 🔧 Límites en la migración y recorte en el servidor |
| Sin cabeceras de seguridad | 🔧 Agregadas (`next.config.ts`) |
| Entradas de las rutas `src/app/api/` | ✅ Se validan el UUID del contacto, el tamaño y tipo del audio (máximo 12 MB), las fechas y `confirm: "DELETE"` |
| Dos pedidos a la vez justo en el límite podrían pasar ambos | Aceptado: como mucho 1 o 2 usos de más |

## SQL que tienes que pegar

Solo uno: `supabase/migrations/20261217220000_security_hardening.sql`.

## Pull request

El PR `staging` → `main` está abierto y **sin juntar**. El enlace está en el mensaje final de la sesión; también lo ves en GitHub, en la pestaña Pull requests del repo `nexus`.
