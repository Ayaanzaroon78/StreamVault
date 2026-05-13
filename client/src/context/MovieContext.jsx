import { createContext, useCallback, useMemo, useReducer } from 'react';
import api from '../api/backend.js';

export const MovieContext = createContext(null);

const initialState = {
  myList: [],
  loadingList: false,
  error: '',
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'LIST_LOADING':
      return { ...state, loadingList: true, error: '' };
    case 'LIST_LOADED':
      return { ...state, loadingList: false, myList: action.movies, error: '' };
    case 'LIST_ERROR':
      return { ...state, loadingList: false, error: action.error };
    case 'LIST_OPTIMISTIC':
      return { ...state, myList: action.movies, error: '' };
    default:
      return state;
  }
};

const normalizeMovie = (movie) => ({
  tmdbId: Number(movie.tmdbId || movie.id),
  title: movie.title,
  poster_path: movie.poster_path || '',
  backdrop_path: movie.backdrop_path || '',
  overview: movie.overview || '',
  release_date: movie.release_date || '',
  vote_average: movie.vote_average || 0,
  genre_ids: movie.genre_ids || [],
});

export function MovieProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadMyList = useCallback(async () => {
    try {
      dispatch({ type: 'LIST_LOADING' });
      const response = await api.get('/api/mylist');
      dispatch({ type: 'LIST_LOADED', movies: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'LIST_ERROR', error: error.message || 'Unable to load My List' });
      return [];
    }
  }, []);

  const isInMyList = useCallback(
    (movieId) => state.myList.some((movie) => Number(movie.tmdbId || movie.id) === Number(movieId)),
    [state.myList]
  );

  const addToMyList = useCallback(
    async (movie) => {
      const normalized = normalizeMovie(movie);
      const previous = state.myList;
      const optimistic = [normalized, ...previous.filter((item) => Number(item.tmdbId) !== normalized.tmdbId)];
      dispatch({ type: 'LIST_OPTIMISTIC', movies: optimistic });

      try {
        const response = await api.post('/api/mylist', normalized);
        dispatch({ type: 'LIST_LOADED', movies: response.data });
      } catch (error) {
        dispatch({ type: 'LIST_OPTIMISTIC', movies: previous });
        dispatch({ type: 'LIST_ERROR', error: error.message || 'Unable to add movie to My List' });
      }
    },
    [state.myList]
  );

  const removeFromMyList = useCallback(
    async (movieId) => {
      const previous = state.myList;
      dispatch({
        type: 'LIST_OPTIMISTIC',
        movies: previous.filter((movie) => Number(movie.tmdbId || movie.id) !== Number(movieId)),
      });

      try {
        const response = await api.delete(`/api/mylist/${movieId}`);
        dispatch({ type: 'LIST_LOADED', movies: response.data });
      } catch (error) {
        dispatch({ type: 'LIST_OPTIMISTIC', movies: previous });
        dispatch({ type: 'LIST_ERROR', error: error.message || 'Unable to remove movie from My List' });
      }
    },
    [state.myList]
  );

  const toggleMyList = useCallback(
    (movie) => {
      const id = movie.tmdbId || movie.id;
      return isInMyList(id) ? removeFromMyList(id) : addToMyList(movie);
    },
    [addToMyList, isInMyList, removeFromMyList]
  );

  const value = useMemo(
    () => ({
      ...state,
      loadMyList,
      addToMyList,
      removeFromMyList,
      toggleMyList,
      isInMyList,
    }),
    [state, loadMyList, addToMyList, removeFromMyList, toggleMyList, isInMyList]
  );

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>;
}

