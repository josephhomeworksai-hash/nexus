# MASTERPLAN · NEXUS

> Nombre del producto: **NEXUS** (antes "My Portfolio of People"). Proyecto final (HW6) de "AI Assisted Development of Products and Services".
> Equipo: Joseph Benzaquen, Israel Pollack, Joel Aserraf.
> Estado: **completo** (los 19 bloques respondidos). Listo para empezar a construir.
> **Toda la web es en inglés:** cada texto, botón, instrucción, mensaje de error, email y lista que ve el usuario. (Este master plan está en español solo para el equipo.)
>
> **Regla clave de contactos:** lo único obligatorio es el nombre. Sin medio de contacto se puede guardar, pero la app avisa y recomienda agregarlo.

## Plataforma
Es una **aplicación web**. Se usa desde el navegador (computador y celular) en una URL pública.
Stack obligatorio de la clase: **Next.js** (la app), **Supabase** (database, login y file storage), **GitHub** (el código) y **Vercel** (hosting).
Servicios externos: **Google OAuth** (login), **Stripe** en modo test (pagos) y **OpenAI API** (funciones de AI).

---

## 1. Visión
**En una frase:** NEXUS es tu portafolio de relaciones profesionales: anotas a cada persona que conoces, con el contexto de cómo se conocieron y de qué hablaron, y la encuentras en segundos cuando la necesitas.

**Problema:** cuando estás construyendo tu carrera conoces gente constantemente (Goldman Sachs en Equities, BCG en consulting, una conferencia, un amigo de un amigo). Semanas después ya no te acuerdas de quién era, de qué hablaron ni de cuándo fue la última vez. Los datos quedan repartidos entre el celular, LinkedIn, el mail y la app de notas, y nada te deja buscar por lo que de verdad importa, por ejemplo "¿a quién conozco en BCG?".

**Por qué ahora:** la AI hace que capturar el contexto sea instantáneo. Basta con contar en una nota de voz lo que pasó y la app arma el perfil sola. Antes eso exigía escribir todo a mano, y por eso nadie lo hacía.

**Competencia:** Dex, Mesh (antes Clay), folk, Covve y Monica.
- Dex y Mesh sincronizan LinkedIn y el mail y apuntan a profesionales en general (Dex cuesta unos $12 al mes con plan anual).
- folk está pensado para pipelines de venta y equipos.
- Covve se especializa en escanear tarjetas en eventos.
- Monica es open source y está orientada a relaciones personales y familiares.

**En qué nos diferenciamos:**
1. **Nicho:** estudiantes de negocios y profesionales jóvenes (finanzas, consulting) que están construyendo su red desde cero.
2. **El contexto es lo central:** cómo se conocieron, qué hablaron en la primera conversación, qué le gusta a la persona. No es solo una libreta de contactos, es la historia de cada relación.
3. **Captura por voz:** creas un contacto entero o registras una reunión solo hablando.
4. **Organización para hacer introducciones:** filtras por empresa y área (un contacto puede estar en varias) para conectar a alguien en segundos.
5. **Precio mucho más bajo** que la competencia.

## 2. Usuarios
**Usuario ideal:** un estudiante de negocios o un profesional joven (finanzas, consulting, real estate) que hace networking todo el tiempo: eventos, coffee chats, entrevistas, amigos de la familia.

**Cómo lo resuelve hoy:** contactos del celular, LinkedIn, la app de notas, a veces un Excel. O simplemente confía en su memoria y se le olvida.

**Roles:**
| Rol | Qué puede hacer |
|---|---|
| Visitante | Ver la landing y la página de precios. Entrar con Google. |
| Usuario Free | Crear, editar y borrar contactos (con foto), filtrar y buscar, registrar interacciones a mano. |
| Usuario Premium | Todo lo de Free, más las funciones de AI (notas de voz, briefing y redactar mail) y el dashboard de Insights. |
| Admin (el equipo) | Ver usuarios, suscripciones y uso (se define en el bloque 10). |

## 3. Funcionalidades del MVP
| # | Funcionalidad | Por qué le importa al usuario | Está terminada cuando… |
|---|---|---|---|
| 1 | Login con Google | Entra en un clic y sus datos son privados | Entro con Google y solo veo mis propios contactos |
| 2 | Contactos con foto | Es el corazón del portafolio | Puedo crear, editar y borrar contactos. Lo único obligatorio es el nombre. Si no tiene ningún medio de contacto (email, LinkedIn o teléfono), igual se guarda, pero el perfil muestra un aviso en inglés ("No contact info yet — add an email, LinkedIn or phone when you can") y el contacto aparece marcado en la lista. La foto queda en Supabase Storage |
| 3 | Áreas múltiples, filtros y búsqueda | Encontrar a la persona correcta para una introducción | Un contacto en Real Estate y Finanzas aparece en los dos filtros. Puedo filtrar por empresa y área y buscar por texto |
| 4 | Registro de interacciones | Saber cuándo y de qué hablamos | Agrego una interacción (fecha, lugar, de qué hablamos) y el perfil muestra la última vez y cuántas veces hemos hablado |
| 5 | **Nota de voz: crear contacto desde cero** (Premium) | Capturar a alguien justo después de conocerlo, sin escribir | Hablo cómo, cuándo y dónde lo conocí y de qué hablamos. La AI llena un borrador del perfil completo, yo lo reviso y corrijo, y solo se guarda cuando apruebo |
| 6 | **Nota de voz: agregar a un contacto existente** (Premium) | Registrar una conversación en 30 segundos, aunque conozca a la persona hace tiempo | Entro al perfil de alguien que ya tengo guardado y ahí mismo hay un botón de micrófono. Hablo ("me lo topé en tal lugar, hablamos de Y", "almorzamos el martes en X"). La AI propone la nueva interacción (fecha, tipo, lugar, temas) y actualiza los puntos clave del perfil; se guarda cuando apruebo y aparece en su línea de tiempo |
| 7 | Premium con Stripe (modo test) | Así gana dinero el negocio | Pago con una tarjeta de prueba de Stripe y se desbloquean las funciones de AI |
| 8 | Redactar mail con AI → Abrir en Gmail (Premium) | Hacer seguimiento personalizado sin esfuerzo | La AI escribe un borrador con las notas de esa persona, lo edito y se abre en Gmail con destinatario, asunto y texto puestos |
| 9 | Briefing antes de una reunión (Premium) | Llegar preparado | Un botón genera un resumen corto de la persona y de nuestras conversaciones anteriores |
| 10 | **Insights del portafolio** (Premium) | Ver su red de un vistazo: dónde conoce gente y qué relaciones se enfrían | En `/insights` veo cuántos contactos tengo por área, empresa y ciudad, conversaciones por mes y por tipo, qué tan reciente es cada relación, quién se está enfriando (+30 días) y los próximos follow-ups. Todo se calcula con mis propios contactos, sin AI. Al tocar un área, empresa o ciudad se abre el portafolio filtrado. En Free se ve bloqueado con botón de Upgrade |

**Orden de construcción (aprobado):** 1 → 2 → 3 → 4 → 7 → 6 → 5 → 8 → 9 → 10.

### Reglas de las notas de voz (las dos versiones)
- **Cómo funciona:** el navegador graba el audio → la app lo manda a OpenAI para transcribirlo (funciona en español, en inglés y mezclando los dos) → el texto pasa a un modelo de lenguaje que lo ordena en los campos del contacto (respuesta en JSON) → la app muestra el formulario ya lleno → yo reviso, corrijo y apruebo → se guarda.
- **Nada se guarda sin mi aprobación.** La AI puede entender mal un nombre o un detalle.
- **El audio no se guarda.** Se usa solo para transcribir y se descarta. En la database queda únicamente la información extraída.
- **Email y teléfono:** si los dicto, la AI los propone, pero aparecen marcados como "verificar". Dictados se equivocan fácil (letras, números, dominios), así que se confirman o se escriben a mano.
- **Campos faltantes:** si el audio no trae ningún medio de contacto, el contacto se puede guardar igual (lo normal es conocer a alguien en persona sin tener todavía su mail), pero el formulario muestra un aviso que recomienda fuertemente agregar uno. Lo único que bloquea el guardado es que falte el nombre.
- **Solo Premium:** las dos versiones de notas de voz son exclusivas del plan Premium.
- **Límites:** máximo **4 minutos por nota** (alcanza para contar un almuerzo completo) y **100 notas al mes** por usuario Premium.
- **Idioma del contenido:** lo que la AI guarda en el perfil queda **en el idioma en que la persona dictó** (si hablo en español, las notas quedan en español). La interfaz de la app sigue siendo 100% en inglés.
- **Fechas relativas:** "ayer", "el martes", "la semana pasada" se convierten en una fecha real según el día de hoy, y yo la puedo cambiar.
- **Campos que llena la AI en el contacto nuevo:** nombre, empresa, rol, áreas, relación conmigo (cómo lo conocí), puntos clave (gustos, intereses, familia, metas), primera interacción (fecha, lugar, de qué hablamos) y seguimiento sugerido.

## 4. Funcionalidades futuras (fuera del MVP)
- Escanear tarjetas de presentación con la cámara (la AI lee la foto y crea el contacto).
- Importar contactos desde CSV.
- Insights con AI sobre el portafolio ("conoces mucha gente en finanzas pero nadie en tech"). Las estadísticas sin AI ya están en el MVP (funcionalidad 10).
- Sugerencias de introducciones ("mi amigo quiere entrar a consulting", y la AI sugiere a quién contactar).
- Preguntas en lenguaje natural sobre la red ("¿con quién no hablo hace 6 meses?").
- Enviar mails desde la cuenta real de Gmail con la Gmail API.
- Login con email y contraseña, además de Google.
- Recordatorios de seguimiento por email.
- App móvil nativa.

---

## 5. Flujos de usuario
**Flujo principal (de la landing a obtener valor):**
1. Llega a la landing y aprieta "Entrar con Google".
2. La primera vez ve su portafolio vacío con el botón "Agregar contacto".
3. En "Agregar contacto" elige: **escribir** los datos, o apretar el **micrófono** (Premium) y contar cómo conoció a la persona. Con el micrófono, la AI llena todo el formulario y él revisa y aprueba.
4. Vuelve al portafolio y filtra por empresa o área.
5. Entra al perfil de una persona, ve su línea de tiempo de interacciones y agrega una nueva, también escribiendo o con el micrófono.

**Flujos secundarios:**
- **Registro:** la primera vez que entra con Google, la app le crea la cuenta en el plan Free.
- **Recuperar contraseña:** no aplica, porque el login es solo con Google.
- **Pagar:** "Upgrade a Premium" → Stripe Checkout (página de pago de Stripe, la tarjeta nunca pasa por nuestra app) → vuelve a la app → Stripe avisa a la app con un **webhook** (mensaje automático) y recién ahí el usuario queda como Premium.
- **Cancelar:** Ajustes → abre el **Customer Portal** de Stripe → cancela. Stripe avisa con otro webhook y el usuario vuelve a Free al terminar el período pagado.
- **Borrar cuenta:** Ajustes → "Borrar cuenta" → confirmación → se borran contactos, interacciones, fotos y la cuenta, y se cancela la suscripción si la hay.

## 6. Páginas y rutas
| Tipo | Ruta | Qué se ve |
|---|---|---|
| Pública | `/` | Landing: qué es, cómo funciona, botón "Entrar con Google" |
| Pública | `/pricing` | Plan Free vs. Premium |
| Pública | `/privacy`, `/terms` | Política de privacidad y términos |
| Privada | `/contacts` | El portafolio: en **tarjetas o en lista** (se cambia ahí mismo o en Settings), con filtros (empresa, área, ciudad), búsqueda y marca en los contactos sin medio de contacto |
| Privada | `/contacts/new` | Agregar contacto: formulario para escribir + botón de micrófono (Premium) que lo llena solo |
| Privada | `/contacts/[id]` | Perfil: datos, puntos clave, aviso si no hay medio de contacto, **línea de tiempo de interacciones**, botón "Agregar interacción" (escribir o micrófono) y botones de AI (briefing, redactar mail) |
| Privada | `/insights` | Dashboard de estadísticas del portafolio (Premium; en Free se ve bloqueado) |
| Privada | `/settings` | Cuenta, **apariencia** (tema, color de acento, vista del portafolio), plan, cancelar suscripción y borrar cuenta |
| Admin | `/admin` | Panel del equipo (bloque 10) |

## 7. Modelo de datos
| Tabla | Campos | Relaciones |
|---|---|---|
| **profiles** (el usuario) | id, nombre, email, foto de Google, plan (free / premium), stripe_customer_id, stripe_subscription_id, fecha de renovación, fecha de creación. El usuario solo puede cambiar su nombre; el plan lo cambia el servidor cuando Stripe avisa | Un usuario tiene muchos contactos |
| **contacts** | id, user_id, **nombre (obligatorio)**, apellido, empresa, rol / cargo, **ciudad** (texto libre, ej. "New York"), relación conmigo (texto libre), cómo nos conocimos, puntos clave, email, LinkedIn, teléfono, foto (ruta en Storage, carpeta privada `contact-photos`), próximo seguimiento (texto) y su fecha, fechas de creación y edición | Pertenece a un usuario; tiene muchas interacciones y muchas áreas |
| **areas** | id, nombre, grupo (Finance, Tech…), orden, user_id (vacío = área de la lista predefinida; con valor = área creada por ese usuario con "Otra") | Un área tiene muchos contactos |
| **contact_areas** | contact_id, area_id | Une contactos con áreas (un contacto puede estar en varias) |
| **interactions** | id, user_id, contact_id, fecha, **tipo** (menú, ver abajo), lugar, de qué hablamos, origen (manual / voz) | Pertenece a un contacto |
| **ai_usage** | id, user_id, tipo de uso (nota de voz para crear contacto, nota de voz para interacción, briefing, mail), fecha | Cuenta el límite de 100 notas de voz al mes y el uso de AI del panel admin |

**Relación conmigo:** texto libre, sin opciones predefinidas. Cada usuario escribe lo suyo ("amigo", "amigo de un amigo de Joel", "lo conocí en una conferencia de BCG").

**Tipos de interacción (menú, en inglés):** Coffee · Lunch · Dinner · Phone call · Video call · Meeting · Event / Conference · Interview · Message / Email · Ran into them · Other. La AI elige el tipo cuando la interacción viene de una nota de voz. El tipo permite dibujar la **línea de tiempo** del perfil (cada interacción con su fecha e ícono) y contar, por ejemplo, "2 almuerzos y 1 llamada".

**Quién ve y edita qué:** cada fila tiene el `user_id` de su dueño y **Row Level Security** de Supabase hace que la base de datos solo le muestre a cada usuario sus propias filas. Las áreas predefinidas las ve todo el mundo pero nadie las edita; las áreas creadas con "Otra" solo las ve quien las creó. El admin ve datos agregados (bloque 10).

### Lista de áreas predefinidas (en inglés, como las ve el usuario, agrupadas)
Al tocar el campo de áreas se abre la lista completa por grupos; escribir la filtra.

- **Finance:** Finance · Investment Banking · Private Equity · Private Credit · Venture Capital · Hedge Funds · Asset Management · Family Office · Equities · Fixed Income · Trading · Commercial Banking · Private Banking / Wealth Management · Insurance · Fintech · Crypto / Blockchain · Corporate Development · Investor Relations · Accounting · Audit · Tax
- **Consulting & Strategy:** Consulting · Strategy Consulting
- **Tech:** Technology · Software · Artificial Intelligence · Cybersecurity · Data / Analytics · Product Management · Design · Startups / Entrepreneurship · Gaming · E-commerce · Telecommunications
- **Real Estate & Build:** Real Estate · Construction · Architecture · Engineering · Infrastructure
- **Media & Creative:** Marketing · Advertising · Communications / PR · Media & Journalism · Entertainment · Film & TV · Music · Art & Culture · Sports
- **Consumer:** Retail · Consumer Goods · Fashion · Luxury · Beauty & Cosmetics · Wellness & Fitness · Hospitality & Tourism · Restaurants / Food & Beverage
- **Industry & Energy:** Manufacturing · Automotive · Aerospace & Defense · Airlines / Transportation · Logistics · Supply Chain · Shipping / Maritime · Energy · Oil & Gas · Mining · Agriculture · Environment / Sustainability
- **Health & Science:** Healthcare / Medicine · Public Health · Pharmaceuticals · Biotech · Psychology
- **Public & Social:** Law / Legal · Government / Public Sector · Politics · Diplomacy / International Relations · Military / Veterans · Nonprofit / NGO · Education · Academia / Research · Student Organizations · Community / Religious Organizations
- **People & Ops:** Sales · Human Resources · Recruiting / Staffing · Operations
- **Other** (siempre visible al final de la lista): el usuario escribe el nombre y queda guardada como área propia ("Your areas") para usarla de nuevo.

## 8. Autenticación
**Obligatorio por la tarea:** login con Google (Google OAuth) a través de Supabase. No es que el usuario se loguee cada vez: la sesión queda abierta en su navegador y solo vuelve a apretar "Entrar con Google" si cierra sesión o cambia de dispositivo, y en ese caso es un clic.
**Decidido: solo Google en el MVP.** La sesión no se cierra hasta que el usuario aprieta "Log out". No hay email y contraseña, así que no hay registro aparte, ni verificación de email, ni "olvidé mi contraseña". Email y contraseña quedan como función futura.

## 9. Modelo de negocio
**Freemium**, mucho más barato que la competencia (Dex anda por $12/mes).
| Plan | Precio | Incluye |
|---|---|---|
| Free | $0 | Contactos ilimitados con foto, áreas, filtros y búsqueda, interacciones escritas a mano, línea de tiempo |
| Premium | **$4.99/mes o $39/año** | Todo lo de Free + notas de voz (crear contacto y agregar a un perfil), briefing antes de una reunión, redactar mail con AI, dashboard de Insights |
- **Sin prueba gratis.**
- Pagos con **Stripe Checkout en modo test** (no se cobra dinero real). Stripe manda los recibos. En modo test no se calculan impuestos.

## 10. Panel de administración
Ruta `/admin`, solo accesible para los emails del equipo.
- Usuarios totales, Free vs. Premium, registros nuevos por semana.
- Uso de AI: cuántas notas de voz, briefings y mails se generan (cada uso cuesta centavos en OpenAI).
- Pagos e ingresos: se revisan en el dashboard de Stripe (no se construye).
- **El admin no puede ver los contactos ni las notas de los usuarios**: son datos privados sobre terceras personas.

## 11. Emails y notificaciones
- **MVP: solo los emails automáticos de Stripe** (recibo de pago, pago fallido, cancelación). No construimos envío de emails propio.
- Sin email de bienvenida ni de verificación (con Google no hacen falta).
- **Futuro:** recordatorios de seguimiento ("no hablas con Daniel hace 3 meses"), que requieren un servicio de envío de emails (por ejemplo Resend).

## 12. Integraciones externas
| Servicio | Para qué |
|---|---|
| Google OAuth | El login |
| Supabase | Database (con Row Level Security) y Storage para las fotos de perfil |
| Stripe (modo test) | Checkout para pagar, Customer Portal para cancelar, webhooks para avisarle a la app |
| OpenAI API | Transcribir las notas de voz, ordenarlas en los campos del perfil (respuesta en JSON), redactar mails y generar el briefing |
| Gmail | Solo un link que abre un borrador ya escrito; no hay conexión con la cuenta de Google del usuario |

## 13. Diseño
- **Referencias:** Mesh (antes Clay) y Dex, personal CRMs con una estética moderna.
- **Sensación:** moderno y premium, pero **"menos AI"**: nada de degradados violeta-azul, brillos difuminados, texto con degradado ni íconos de chispas decorativos. Colores planos, bordes finos, una sola tipografía con personalidad para títulos. La chispa (✦) solo aparece en las funciones que de verdad usan AI.
- **Nombre y logo:** wordmark **NEXUS** + un ícono de tres nodos conectados (la red) sobre el color de acento.
- **Tipografía:** Bricolage Grotesque para títulos y el logo; Geist para el texto.
- **Temas (en Settings → Appearance):** oscuro (por defecto), claro o "igual que mi dispositivo". Se guarda en el navegador (preferencia del dispositivo, no de la cuenta).
- **Color de acento (en Settings):** Violet (por defecto), Blue, Teal o Graphite. Se usa en botones principales, el micrófono, gráficos y estados activos.
- **Vista del portafolio:** tarjetas (foto, nombre, rol, ciudad, áreas, "último contacto hace X días") o lista (filas densas con columnas nombre, empresa, ciudad, áreas y último contacto). Se cambia con un botón en el portafolio o en Settings.
- **Movimiento:** solo cuando responde a una acción (abrir un modal, el micrófono que "respira" al grabar, el texto de carga de la AI). Sin animaciones de entrada en cada sección.
- **Perfil:** línea de tiempo vertical de interacciones, cada una con su ícono según el tipo.
- **Celular:** tiene que funcionar perfecto en el celular (las notas de voz se graban saliendo de una reunión), con el botón del micrófono grande y siempre a mano.

## 14. Idiomas y mercado
**Idioma: toda la web es en inglés**, absolutamente todo lo que ve el usuario. El contenido que escribe o dicta el usuario queda en su propio idioma.
**Mercado:** Estados Unidos primero (estudiantes de negocios y profesionales jóvenes). **Moneda:** USD.

## 15. SEO y analítica
- **Páginas que posicionan:** la landing (`/`) y precios (`/pricing`). Palabras clave: "personal CRM for students", "networking tracker", "networking app for business students", "relationship manager for young professionals".
- **Analítica de visitas:** Vercel Analytics (viene con Vercel, sin cookies, así que no requiere banner).
- **Eventos medidos** (guardados en una tabla propia que alimenta el panel de admin): registro, contacto creado (manual / voz), interacción agregada (manual / voz), clic en "Upgrade", pago completado, nota de voz usada, mail redactado con AI, briefing generado.

## 16. Legal y privacidad
- **Datos que guardamos:** del usuario, nombre y email (de Google). De sus contactos: nombres, datos de contacto, notas, interacciones y fotos. **El audio no se guarda.**
- **Datos de terceros:** guardamos información sobre personas que no aceptaron nuestros términos. Los términos dicen que el usuario es responsable de lo que anota y que no debe guardar información sensible (salud, finanzas personales, etc.).
- **Política de privacidad:** las notas de voz y los textos se procesan con la API de OpenAI; no vendemos datos; el admin no ve los contactos; el usuario puede borrar su cuenta y todo se elimina.
- **Cookies:** solo la cookie de sesión del login (esencial). Sin banner de cookies mientras no usemos analítica con cookies.
- **Edad mínima:** 18 años.
- Nota: para un proyecto de clase esto alcanza; un lanzamiento real requeriría revisión legal.

## 17. Métricas de éxito
- **A los 30 días:** la app funciona de punta a punta en la URL pública; ~50 usuarios registrados; el 60% crea al menos 3 contactos.
- **A los 90 días:** ~200 usuarios; el 30% activo cada mes (agrega al menos una interacción); el 5% paga Premium.

## 18. Riesgos y casos límite
| Riesgo | Cómo se maneja |
|---|---|
| La AI entiende mal un nombre o un dato | Nada se guarda sin revisión del usuario; email y teléfono marcados como "verificar" |
| Abuso de notas de voz (cada una cuesta) | Máximo 4 minutos por nota y 100 notas al mes por usuario Premium |
| El usuario pagó pero el webhook de Stripe falla | Stripe reintenta automáticamente; el admin puede comparar con el dashboard de Stripe |
| Pago rechazado o tarjeta vencida | Stripe lo maneja y avisa; si la suscripción cae, el usuario vuelve a Free sin perder contactos |
| El navegador no permite el micrófono | Mensaje claro; el formulario para escribir sigue disponible |
| OpenAI no responde | Mensaje de error; el usuario puede escribir a mano |
| Archivos gigantes o que no son fotos | Solo imágenes, máximo 5 MB |
| Un usuario ve datos de otro | Row Level Security lo impide desde la base de datos |
| Borrar algo sin querer | Confirmación antes de borrar un contacto o la cuenta |

## 19. Roadmap por fases
- **Fase 1 (MVP publicable):** las 10 funcionalidades del bloque 3, desplegadas en Vercel en una URL pública.
- **Fase 2:** escanear tarjetas de presentación, importar CSV, insights del portafolio, sugerencias de introducciones, recordatorios de seguimiento por email.
- **Fase 3:** enviar mails desde Gmail con la Gmail API, login con email y contraseña, preguntas en lenguaje natural sobre la red, app móvil.
