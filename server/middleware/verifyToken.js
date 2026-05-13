import { getFirebaseAdmin } from '../config/firebaseAdmin.js';

const verifyToken = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const admin = getFirebaseAdmin();
    req.user = await admin.auth().verifyIdToken(token);
    return next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export default verifyToken;

