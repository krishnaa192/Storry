'use client';

export default function SortSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <select
      name="sort"
      defaultValue={defaultValue}
      className="sans"
      style={{ fontSize: '0.85rem', padding: '0.4rem 0.6rem', border: '1px solid var(--rule)', background: 'var(--paper-raised)', borderRadius: 2 }}
      onChange={(e) => e.currentTarget.form?.submit()}
    >
      <option value="newest">Newest</option>
      <option value="oldest">Oldest</option>
      <option value="most-read">Most read</option>
    </select>
  );
}
