import { Router } from 'express';
import { requestWishlistProduct } from '../controllers/wishlistController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/request', requireAuth, requestWishlistProduct);

export default router;
