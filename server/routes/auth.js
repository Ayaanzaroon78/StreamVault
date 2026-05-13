import express from 'express';
import User from '../models/User.js';
import verifyToken from '../middleware/verifyToken.js';

const router = express.Router();

router.post('/register', verifyToken, async (req, res) => {
  try {
    const { uid, email, name, picture, firebase } = req.user;
    const provider = firebase?.sign_in_provider === 'google.com' ? 'google' : 'email';

    const user = await User.findOneAndUpdate(
      { uid },
      {
        uid,
        email,
        displayName: name || email?.split('@')[0] || '',
        photoURL: picture || '',
        provider,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to sync user profile' });
  }
});

export default router;

