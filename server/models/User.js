import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    displayName: { type: String, default: '' },
    photoURL: { type: String, default: '' },
    provider: { type: String, enum: ['email', 'google'], default: 'email' },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);

