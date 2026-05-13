import axios from 'axios';
import { endpoints } from './endpoints.js';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';
export const BACKDROP_SIZE = 'w1280';
export const CARD_SIZE = 'w500';
export const POSTER_SIZE = 'w342';
export const PROFILE_SIZE = 'w185';

const apiKey = import.meta.env.VITE_TMDB_API_KEY;

const tmdb = axios.create({
  baseURL: TMDB_BASE_URL,
  params: { language: 'en-US' },
});

tmdb.interceptors.request.use((config) => {
  if (!apiKey) {
    return Promise.reject(new Error('Missing VITE_TMDB_API_KEY in client environment'));
  }

  config.params = { ...(config.params || {}), api_key: apiKey };
  return config;
});

export const imageUrl = (path, size = CARD_SIZE) => (path ? `${IMAGE_BASE_URL}${size}${path}` : '');

const getResults = async (request) => {
  const response = await request;
  return response.data.results || [];
};

export const fetchPopular = () => getResults(tmdb.get(endpoints.popular));
export const fetchTrending = () => getResults(tmdb.get(endpoints.trending));
export const fetchTopRated = () => getResults(tmdb.get(endpoints.topRated));
export const fetchNowPlaying = () => getResults(tmdb.get(endpoints.nowPlaying));
export const fetchUpcoming = () => getResults(tmdb.get(endpoints.upcoming));
export const fetchByGenre = (id) => getResults(tmdb.get(endpoints.discover, { params: { with_genres: id } }));
export const fetchAwardWinners = () =>
  getResults(tmdb.get(endpoints.topRated, { params: { 'vote_count.gte': 5000 } }));
export const fetchMovieDetails = async (id) => {
  const response = await tmdb.get(endpoints.movie(id), {
    params: { append_to_response: 'credits,videos' },
  });
  return response.data;
};
export const searchMovies = (query) => getResults(tmdb.get(endpoints.search, { params: { query } }));

export default tmdb;

