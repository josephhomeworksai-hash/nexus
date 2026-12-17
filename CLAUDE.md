@AGENTS.md

# NEXUS (antes "My Portfolio of People")

Plan del producto: `docs/MASTERPLAN.md` (leerlo antes de cualquier fase nueva). Toda la interfaz va en inglés.

## Estado actual: MOCKUP (Módulo 1 · sección 1.7 del curso)

Pantallas reales con datos falsos. Nada está conectado todavía:

- **Datos:** inventados en `src/lib/data.ts`, guardados en memoria por `src/lib/store.tsx` (se reinician al recargar). Pendiente: Supabase.
- **Login con Google:** simulado, los botones solo llevan a `/contacts`. Las rutas privadas y `/admin` son accesibles sin sesión. Pendiente: Supabase Auth.
- **Pagos:** el checkout y el portal de Stripe son ventanas simuladas en `src/components/shell.tsx` y `settings`. Pendiente: Stripe en modo test.
- **Insights (`/insights`):** las estadísticas se calculan en vivo con los contactos del store; al conectar Supabase se calculan con los datos reales (sin AI).
- **Notas de voz, briefing y redactar mail:** simulados con resultados de ejemplo (`src/components/voice.tsx`, perfil del contacto). No se usa el micrófono ni OpenAI.
- **Apariencia:** tema, acento y vista del portafolio viven en `src/lib/prefs.ts` (localStorage, clave `nexus-prefs`). Los colores son variables CSS en `src/app/globals.css` (`data-theme` y `data-accent` en `<html>`): usar siempre los tokens (`bg-surface`, `text-muted`, `bg-accent`, `text-on-accent`…), nunca colores fijos.
- El botón amarillo "Mockup" (abajo a la izquierda) cambia entre Free/Premium y vacía o restaura los datos. Se quita al conectar datos reales.

## Git

Trabajar siempre en `staging`. Nunca commit ni push directo a `main`.
