import { Baby, Bell, ChevronDown, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import SearchBar from './SearchBar.jsx';

export default function Navbar({ searchQuery, onSearchChange }) {
  const [solid, setSolid] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { currentUser, profile, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const displayName = profile?.displayName || currentUser?.displayName || currentUser?.email || 'Viewer';

  return (
    <header className={`navbar ${solid ? 'bg-vault-bg shadow-glow' : 'bg-gradient-to-b from-black/85 to-transparent'}`}>
      <nav className="flex h-16 items-center gap-6 px-4 sm:px-8 lg:px-14">
        <a href="/browse" className="font-display text-4xl tracking-wide text-vault-red">
          STREAMVAULT
        </a>
        <div className="hidden items-center gap-5 text-sm font-semibold text-white/90 lg:flex">
          <a href="/browse">Home</a>
          <a href="/browse">TV Shows</a>
          <a href="/browse">Movies</a>
          <a href="/browse">New & Popular</a>
          <a href="#my-list">My List</a>
        </div>
        <div className="ml-auto flex items-center gap-4 text-white">
          <SearchBar
            expanded={searchOpen}
            value={searchQuery}
            onChange={onSearchChange}
            onToggle={() => setSearchOpen((value) => !value)}
          />
          <div className="hidden items-center gap-2 md:flex">
            <Baby size={18} />
            <span className="text-sm font-semibold">Children</span>
          </div>
          <Bell size={22} className="hidden sm:block" />
          <div className="relative">
            <button type="button" onClick={() => setMenuOpen((value) => !value)} className="flex items-center gap-2">
              <img
                src={currentUser?.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`}
                alt=""
                className="h-9 w-9 rounded-md bg-blue-500 object-cover"
              />
              <ChevronDown size={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-3 w-64 rounded-md border border-white/10 bg-black/95 p-4 text-sm shadow-glow">
                <p className="font-semibold text-white">{displayName}</p>
                <p className="mt-1 truncate text-vault-muted">{currentUser?.email}</p>
                <button
                  type="button"
                  onClick={signOut}
                  className="mt-4 flex w-full items-center gap-2 rounded bg-white/10 px-3 py-2 text-left hover:bg-white/20"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

