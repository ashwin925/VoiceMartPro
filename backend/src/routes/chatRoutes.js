import { Router } from 'express';
import { askChat } from '../controllers/chatController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, askChat);

export default router;
