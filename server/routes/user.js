import express from 'express';
import User from '../models/User.js';
import verifyToken from '../middleware/verifyToken.js';

const router = express.Router();

router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.user.uid });

    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    return res.json(user);
  } catch (error) {
    return res.status(500).json({ error: 'Unable to load user profile' });
  }
});

export default router;

