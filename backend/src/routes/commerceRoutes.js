import { Router } from 'express';
import {
  addToCart,
  addToGetNow,
  getCommerceState,
  recordSearch,
  summarizeCart,
  updateRecommendations
} from '../controllers/commerceController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/state', getCommerceState);
router.post('/cart', addToCart);
router.post('/get-now', addToGetNow);
router.post('/search', recordSearch);
router.post('/recommendations', updateRecommendations);
router.get('/cart/summary', summarizeCart);

export default router;
