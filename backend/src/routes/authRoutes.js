import { Router } from 'express';
import { getSession, loginUser, lookupUser, registerUser } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/lookup', lookupUser);
router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/session', requireAuth, getSession);

export default router;
