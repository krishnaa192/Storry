export const metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <div className="container-narrow" style={{ padding: '3.5rem 0 5rem' }}>
      <h1 style={{ fontSize: '2.4rem', marginBottom: '1.5rem' }}>About</h1>
      <div className="prose">
        <p>
          I write to understand things I can&apos;t otherwise. This is where all of it lives —
          stories, poems, half-formed thoughts, essays, and the odd quote worth keeping — in one
          place, regardless of what shape it takes on any given day.
        </p>
        <p>
          There&apos;s no theme here beyond that: whatever I&apos;m working through ends up on this
          page, published as it&apos;s ready, revised when it needs it, and left to sit otherwise.
        </p>
        <p>
          If something here is worth passing on, you&apos;re welcome to. If you want to follow
          along, the writing page updates whenever something new goes up.
        </p>
      </div>
    </div>
  );
}
