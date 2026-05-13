export default function SetupNotice({ title = 'Configuration required', items = [] }) {
  if (!items.length) return null;

  return (
    <div className="rounded-md border border-vault-red/50 bg-black/70 p-4 text-sm text-white shadow-glow">
      <p className="mb-2 font-heading text-base">{title}</p>
      <p className="text-vault-muted">Add these values to the matching .env file, then restart the dev server.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <code key={item} className="rounded bg-white/10 px-2 py-1 text-xs text-white">
            {item}
          </code>
        ))}
      </div>
    </div>
  );
}
