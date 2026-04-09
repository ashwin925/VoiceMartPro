import { Router } from 'express';
import { removeWishlistProduct, requestWishlistProduct } from '../controllers/wishlistController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/request', requireAuth, requestWishlistProduct);
router.delete('/request', requireAuth, removeWishlistProduct);

export default router;
