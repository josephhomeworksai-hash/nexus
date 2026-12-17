export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <article className="mx-auto max-w-2xl px-5 py-16">
      <span className="chip chip-warn mb-5">Draft for the class project — not legal advice</span>
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-dim">Last updated December 16, 2026</p>
      <div className="mt-10 space-y-8">
        {sections.map(([h, p]) => (
          <section key={h}>
            <h2 className="text-lg font-semibold">{h}</h2>
            <p className="mt-2 leading-relaxed text-muted">{p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
