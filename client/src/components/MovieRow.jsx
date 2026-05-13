import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import MovieCard from './MovieCard.jsx';

export default function MovieRow({ id, title, movies = [], loading, onOpen }) {
  const rowRef = useRef(null);
  const visibleMovies = movies.filter((movie) => movie.backdrop_path || movie.poster_path).slice(0, 20);

  const scroll = (direction) => {
    const node = rowRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.round(node.clientWidth * 0.85), behavior: 'smooth' });
  };

  if (!loading && !visibleMovies.length) return null;

  return (
    <section id={id} className="movie-row group/row">
      <h2 className="mb-3 px-5 font-heading text-2xl font-extrabold text-white sm:px-14">{title}</h2>
      <div className="relative">
        <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)} className="row-arrow left-0">
          <ChevronLeft size={32} />
        </button>
        <div ref={rowRef} className="row-scroll">
          {loading
            ? Array.from({ length: 8 }).map((_, index) => <div key={index} className="aspect-video min-w-[46vw] animate-pulse rounded bg-white/10 sm:min-w-[30vw] lg:min-w-[16vw]" />)
            : visibleMovies.map((movie) => <MovieCard key={movie.tmdbId || movie.id} movie={movie} onOpen={onOpen} />)}
        </div>
        <button type="button" aria-label="Scroll right" onClick={() => scroll(1)} className="row-arrow right-0">
          <ChevronRight size={32} />
        </button>
      </div>
    </section>
  );
}
