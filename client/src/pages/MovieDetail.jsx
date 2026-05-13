import { ArrowLeft, Check, Play, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BACKDROP_SIZE, fetchMovieDetails, imageUrl } from '../api/tmdb.js';
import LoadingScreen from '../components/LoadingScreen.jsx';
import TrailerModal from '../components/TrailerModal.jsx';
import { useMovies } from '../hooks/useMovies.js';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const { isInMyList, toggleMyList } = useMovies();
  const saved = useMemo(() => isInMyList(id), [id, isInMyList]);

  useEffect(() => {
    let cancelled = false;

    fetchMovieDetails(id)
      .then((details) => {
        if (!cancelled) setMovie(details);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load movie');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <LoadingScreen />;

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-vault-bg p-5 text-white">
        <p className="rounded bg-vault-red/20 p-4 text-red-200">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-vault-bg text-white">
      <section className="hero min-h-screen" style={{ backgroundImage: `url(${imageUrl(movie.backdrop_path, BACKDROP_SIZE)})` }}>
        <div className="hero-gradient min-h-screen">
          <div className="max-w-3xl px-5 pb-20 pt-20 sm:px-14">
            <Link to="/browse" className="mb-10 inline-flex items-center gap-2 text-vault-muted hover:text-white">
              <ArrowLeft size={20} />
              Back to Browse
            </Link>
            <h1 className="font-heading text-5xl font-extrabold sm:text-7xl">{movie.title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-vault-muted">
              <span>★ {movie.vote_average?.toFixed(1)}</span>
              <span>{movie.release_date}</span>
              <span>{movie.runtime} min</span>
            </div>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/85">{movie.overview}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => setModalOpen(true)} className="hero-button bg-white text-black hover:bg-white/80">
                <Play size={22} fill="currentColor" />
                Play Trailer
              </button>
              <button type="button" onClick={() => toggleMyList(movie)} className="hero-button bg-white/15 text-white hover:bg-white/25">
                {saved ? <Check size={22} /> : <Plus size={22} />}
                My List
              </button>
            </div>
          </div>
        </div>
      </section>
      {modalOpen && <TrailerModal movie={movie} onClose={() => setModalOpen(false)} />}
    </main>
  );
}
