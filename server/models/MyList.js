import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true },
    title: { type: String, required: true },
    poster_path: String,
    backdrop_path: String,
    overview: String,
    release_date: String,
    vote_average: Number,
    genre_ids: [Number],
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const myListSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true },
    movies: [movieSchema],
  },
  { timestamps: true }
);

export default mongoose.models.MyList || mongoose.model('MyList', myListSchema);

