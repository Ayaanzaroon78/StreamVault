export const endpoints = {
  popular: '/movie/popular',
  trending: '/trending/movie/week',
  topRated: '/movie/top_rated',
  nowPlaying: '/movie/now_playing',
  upcoming: '/movie/upcoming',
  discover: '/discover/movie',
  search: '/search/movie',
  movie: (id) => `/movie/${id}`,
};

export const genreMap = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  18: 'Drama',
  27: 'Horror',
  878: 'Sci-Fi',
  53: 'Thriller',
  10749: 'Romance',
};

export const movieRows = [
  { key: 'nowPlaying', title: 'Only on StreamVault', type: 'nowPlaying' },
  { key: 'trending', title: 'Trending Now', type: 'trending' },
  { key: 'topRated', title: 'Top Rated', type: 'topRated' },
  { key: 'upcoming', title: 'Upcoming', type: 'upcoming' },
  { key: 'action', title: 'Action & Adventure', type: 'genre', genreId: 28 },
  { key: 'comedies', title: 'Comedies', type: 'genre', genreId: 35 },
  { key: 'horror', title: 'Horror', type: 'genre', genreId: 27 },
  { key: 'awards', title: 'Award Winners', type: 'awards' },
];

