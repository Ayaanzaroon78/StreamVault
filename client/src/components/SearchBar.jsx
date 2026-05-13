import { Search, X } from 'lucide-react';

export default function SearchBar({ expanded, value, onChange, onToggle }) {
  return (
    <div className={`search-shell ${expanded ? 'w-64 border-white/60 bg-black/80' : 'w-10 border-transparent'}`}>
      <button type="button" aria-label="Search" onClick={onToggle} className="grid h-9 w-9 place-items-center">
        <Search size={22} />
      </button>
      {expanded && (
        <>
          <input
            autoFocus
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Titles, people, genres"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/55"
          />
          {value && (
            <button type="button" aria-label="Clear search" onClick={() => onChange('')} className="grid h-9 w-8 place-items-center">
              <X size={16} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

