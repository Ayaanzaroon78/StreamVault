import express from 'express';
import MyList from '../models/MyList.js';
import verifyToken from '../middleware/verifyToken.js';

const router = express.Router();

const normalizeMovie = (movie) => ({
  tmdbId: Number(movie.tmdbId || movie.id),
  title: movie.title,
  poster_path: movie.poster_path || '',
  backdrop_path: movie.backdrop_path || '',
  overview: movie.overview || '',
  release_date: movie.release_date || '',
  vote_average: Number(movie.vote_average || 0),
  genre_ids: Array.isArray(movie.genre_ids) ? movie.genre_ids : [],
  addedAt: new Date(),
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const list = await MyList.findOne({ uid: req.user.uid });
    return res.json(list?.movies || []);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to load My List' });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const movie = normalizeMovie(req.body);

    if (!movie.tmdbId || !movie.title) {
      return res.status(400).json({ error: 'Movie tmdbId and title are required' });
    }

    const list = await MyList.findOneAndUpdate(
      { uid: req.user.uid },
      { $pull: { movies: { tmdbId: movie.tmdbId } } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    list.movies.unshift(movie);
    await list.save();

    return res.json(list.movies);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to add movie to My List' });
  }
});

router.delete('/:tmdbId', verifyToken, async (req, res) => {
  try {
    const list = await MyList.findOneAndUpdate(
      { uid: req.user.uid },
      { $pull: { movies: { tmdbId: Number(req.params.tmdbId) } } },
      { new: true }
    );

    return res.json(list?.movies || []);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to remove movie from My List' });
  }
});

export default router;

