import { Info, Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BACKDROP_SIZE, imageUrl } from '../api/tmdb.js';

const truncate = (text = '', limit = 150) => (text.length > limit ? `${text.slice(0, limit).trim()}...` : text);

export default function Hero({ movies = [], onPlay, onMoreInfo }) {
  const heroMovies = useMemo(() => movies.filter((movie) => movie.backdrop_path).slice(0, 5), [movies]);
  const [index, setIndex] = useState(0);
  const movie = heroMovies[index] || movies[0];

  useEffect(() => {
    if (heroMovies.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % heroMovies.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [heroMovies.length]);

  if (!movie) {
    return <section className="h-[70vh] animate-pulse bg-white/10" />;
  }

  return (
    <section className="hero" style={{ backgroundImage: `url(${imageUrl(movie.backdrop_path, BACKDROP_SIZE)})` }}>
      <div className="hero-gradient">
        <div className="max-w-xl animate-heroSlideIn px-5 pb-24 pt-36 sm:px-14 lg:pt-44">
          <h1 className="font-heading text-4xl font-extrabold text-white drop-shadow-xl sm:text-6xl">{movie.title}</h1>
          <p className="mt-5 text-base leading-7 text-white/85 sm:text-lg">{truncate(movie.overview)}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => onPlay(movie)} className="hero-button bg-white text-black hover:bg-white/80">
              <Play size={22} fill="currentColor" />
              Play
            </button>
            <button type="button" onClick={() => onMoreInfo(movie)} className="hero-button bg-white/25 text-white hover:bg-white/35">
              <Info size={22} />
              More Info
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

