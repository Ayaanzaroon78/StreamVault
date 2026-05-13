import { Check, Info, Play, Plus, ThumbsUp } from 'lucide-react';
import { CARD_SIZE, imageUrl } from '../api/tmdb.js';
import { genreMap } from '../api/endpoints.js';
import { useMovies } from '../hooks/useMovies.js';

const year = (date = '') => (date ? new Date(date).getFullYear() : 'TBA');

export default function MovieCard({ movie, onOpen }) {
  const { isInMyList, toggleMyList } = useMovies();
  const id = movie.tmdbId || movie.id;
  const saved = isInMyList(id);
  const image = imageUrl(movie.backdrop_path || movie.poster_path, CARD_SIZE);

  if (!image) return null;

  return (
    <article className="movie-card group">
      <button type="button" onClick={() => onOpen(movie)} className="block w-full text-left">
        <img src={image} alt={movie.title} loading="lazy" className="h-full w-full rounded object-cover" />
        <div className="absolute inset-x-0 bottom-0 rounded-b bg-gradient-to-t from-black/90 to-transparent p-3 opacity-100 transition group-hover:opacity-0">
          <h3 className="line-clamp-1 text-base font-bold text-white">{movie.title}</h3>
        </div>
      </button>
      <div className="movie-card-panel">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Play trailer" onClick={() => onOpen(movie)} className="icon-button bg-white text-black">
            <Play size={15} fill="currentColor" />
          </button>
          <button
            type="button"
            aria-label={saved ? 'Remove from My List' : 'Add to My List'}
            onClick={() => toggleMyList(movie)}
            className="icon-button border border-white/50 text-white"
          >
            {saved ? <Check size={15} /> : <Plus size={15} />}
          </button>
          <button type="button" aria-label="Like" className="icon-button border border-white/50 text-white">
            <ThumbsUp size={15} />
          </button>
          <button type="button" aria-label="More info" onClick={() => onOpen(movie)} className="icon-button ml-auto border border-white/50 text-white">
            <Info size={15} />
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/80">
          <span className="font-bold text-green-400">{Math.round((movie.vote_average || 0) * 10)}% Match</span>
          <span>{year(movie.release_date)}</span>
          <span>HD</span>
        </div>
        <div className="mt-2 line-clamp-1 text-xs text-vault-muted">
          {(movie.genre_ids || []).slice(0, 3).map((id) => genreMap[id]).filter(Boolean).join(' • ') || 'Cinema'}
        </div>
      </div>
    </article>
  );
}

