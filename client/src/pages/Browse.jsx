import { useEffect, useMemo, useState } from 'react';
import {
  fetchAwardWinners,
  fetchByGenre,
  fetchNowPlaying,
  fetchTopRated,
  fetchTrending,
  fetchUpcoming,
  imageUrl,
  searchMovies,
} from '../api/tmdb.js';
import { movieRows } from '../api/endpoints.js';
import Footer from '../components/Footer.jsx';
import Hero from '../components/Hero.jsx';
import MovieCard from '../components/MovieCard.jsx';
import MovieRow from '../components/MovieRow.jsx';
import Navbar from '../components/Navbar.jsx';
import TrailerModal from '../components/TrailerModal.jsx';
import { useMovies } from '../hooks/useMovies.js';

const fetchRow = (row) => {
  if (row.type === 'nowPlaying') return fetchNowPlaying();
  if (row.type === 'trending') return fetchTrending();
  if (row.type === 'topRated') return fetchTopRated();
  if (row.type === 'upcoming') return fetchUpcoming();
  if (row.type === 'genre') return fetchByGenre(row.genreId);
  return fetchAwardWinners();
};

export default function Browse() {
  const [rows, setRows] = useState({});
  const [loadingRows, setLoadingRows] = useState(true);
  const [error, setError] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const { myList, loadMyList, error: listError } = useMovies();

  useEffect(() => {
    let cancelled = false;

    const loadRows = async () => {
      try {
        setLoadingRows(true);
        setError('');
        const entries = await Promise.all(movieRows.map(async (row) => [row.key, await fetchRow(row)]));
        if (!cancelled) setRows(Object.fromEntries(entries));
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load movies');
      } finally {
        if (!cancelled) setLoadingRows(false);
      }
    };

    loadRows();
    loadMyList();

    return () => {
      cancelled = true;
    };
  }, [loadMyList]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchResults([]);
      setSearchLoading(false);
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      try {
        setSearchLoading(true);
        const results = await searchMovies(trimmed);
        setSearchResults(results.filter((movie) => movie.backdrop_path || movie.poster_path));
      } catch (err) {
        setError(err.message || 'Search failed');
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  const heroMovies = useMemo(() => rows.trending || rows.nowPlaying || [], [rows]);
  const isSearching = query.trim().length > 0;

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar searchQuery={query} onSearchChange={setQuery} />
      {!isSearching && <Hero movies={heroMovies} onPlay={setSelectedMovie} onMoreInfo={setSelectedMovie} />}
      {error && <p className="mx-5 mt-20 rounded bg-vault-red/20 p-4 text-red-200 sm:mx-14">{error}</p>}
      {listError && <p className="mx-5 mt-4 rounded bg-yellow-500/15 p-4 text-yellow-100 sm:mx-14">{listError}</p>}
      {isSearching ? (
        <section className="px-5 pb-20 pt-24 sm:px-14">
          <h1 className="font-heading text-3xl">Search results for “{query}”</h1>
          {searchLoading ? (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="aspect-video animate-pulse rounded bg-white/10" />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onOpen={setSelectedMovie} />
              ))}
            </div>
          )}
          {!searchLoading && !searchResults.length && <p className="mt-8 text-vault-muted">No movies found.</p>}
        </section>
      ) : (
        <div className="-mt-20 space-y-7 pb-8">
          {!!myList.length && <MovieRow id="my-list" title="My List" movies={myList} onOpen={setSelectedMovie} />}
          {movieRows.map((row) => (
            <MovieRow key={row.key} title={row.title} movies={rows[row.key] || []} loading={loadingRows} onOpen={setSelectedMovie} />
          ))}
        </div>
      )}
      <Footer />
      {selectedMovie && <TrailerModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />}
    </main>
  );
}

