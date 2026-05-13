import { useContext } from 'react';
import { MovieContext } from '../context/MovieContext.jsx';

export const useMovies = () => useContext(MovieContext);

