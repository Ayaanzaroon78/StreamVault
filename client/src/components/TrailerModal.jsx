import { Check, Play, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BACKDROP_SIZE, fetchMovieDetails, imageUrl, PROFILE_SIZE } from '../api/tmdb.js';
import { useMovies } from '../hooks/useMovies.js';

const pickTrailer = (videos = []) =>
  videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer' && video.official) ||
  videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer') ||
  videos.find((video) => video.site === 'YouTube');

export default function TrailerModal({ movie, onClose }) {
  const [details, setDetails] = useState(movie);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const modalRef = useRef(null);
  const closeRef = useRef(null);
  const { isInMyList, toggleMyList } = useMovies();
  const id = movie?.tmdbId || movie?.id;
  const saved = isInMyList(id);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const fullDetails = await fetchMovieDetails(id);
        if (!cancelled) setDetails(fullDetails);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load trailer details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (id) load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;

      const focusable = modalRef.current?.querySelectorAll(
        'button, [href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const trailer = useMemo(() => pickTrailer(details?.videos?.results), [details]);
  const cast = details?.credits?.cast?.filter((person) => person.profile_path).slice(0, 5) || [];
  const trailerUrl = trailer ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0` : '';

  if (!movie) return null;

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <section ref={modalRef} className="trailer-modal" role="dialog" aria-modal="true" aria-labelledby="trailer-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <h2 id="trailer-title" className="font-heading text-xl font-extrabold text-white sm:text-2xl">
            {details?.title || movie.title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close trailer" className="icon-button bg-white/10 text-white hover:bg-white/20">
            <X size={20} />
          </button>
        </div>
        <div className="relative aspect-video bg-black">
          {trailerUrl ? (
            <iframe
              title={`${details?.title || movie.title} trailer`}
              src={trailerUrl}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <div
              className="grid h-full place-items-center bg-cover bg-center"
              style={{ backgroundImage: details?.backdrop_path ? `url(${imageUrl(details.backdrop_path, BACKDROP_SIZE)})` : undefined }}
            >
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-vault-red text-white shadow-glow">
                <Play size={42} fill="currentColor" />
              </div>
            </div>
          )}
        </div>
        <div className="grid gap-6 p-5 md:grid-cols-[1fr_280px]">
          <div>
            {loading && <p className="text-vault-muted">Loading movie details...</p>}
            {error && <p className="text-sm text-red-400">{error}</p>}
            <p className="leading-7 text-white/85">{details?.overview || movie.overview}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="hero-button bg-white text-black hover:bg-white/80">
                <Play size={20} fill="currentColor" />
                Play Full Movie
              </button>
              <button type="button" onClick={() => toggleMyList(details || movie)} className="hero-button bg-white/10 text-white hover:bg-white/20">
                {saved ? <Check size={20} /> : <Plus size={20} />}
                My List
              </button>
            </div>
          </div>
          <aside className="space-y-4 text-sm text-vault-muted">
            <div className="flex flex-wrap gap-2">
              <span className="font-bold text-green-400">★ {(details?.vote_average || movie.vote_average || 0).toFixed(1)}</span>
              <span>{details?.release_date || movie.release_date || 'TBA'}</span>
              {details?.runtime ? <span>{details.runtime} min</span> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {(details?.genres || []).map((genre) => (
                <span key={genre.id} className="rounded-full bg-white/10 px-3 py-1 text-white">
                  {genre.name}
                </span>
              ))}
            </div>
            {!!cast.length && (
              <div>
                <p className="mb-2 font-bold text-white">Cast</p>
                <div className="grid grid-cols-5 gap-2">
                  {cast.map((person) => (
                    <div key={person.id} title={person.name}>
                      <img src={imageUrl(person.profile_path, PROFILE_SIZE)} alt={person.name} className="aspect-square rounded object-cover" loading="lazy" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}

