import { flatProducts } from '../config/products.js';
import { AppError } from '../utils/appError.js';

const findProduct = (productId) => flatProducts.find((product) => product.id === productId);

const upsertItem = (list, product) => {
  const current = list.find((item) => item.productId === product.id);

  if (current) {
    current.quantity += 1;
  } else {
    list.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      quantity: 1
    });
  }
};

export const getCommerceState = async (req, res, next) => {
  try {
    res.json({
      cart: req.user.cart,
      getNow: req.user.getNow,
      searchKeywords: req.user.searchKeywords,
      recommendations: req.user.recommendations,
      wishlistRequests: req.user.wishlistRequests
    });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = findProduct(productId);

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    upsertItem(req.user.cart, product);
    await req.user.save();

    res.json({ message: `${product.name} added to cart.`, cart: req.user.cart });
  } catch (error) {
    next(error);
  }
};

export const addToGetNow = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = findProduct(productId);

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    req.user.getNow = [];
    upsertItem(req.user.getNow, product);
    await req.user.save();

    res.json({ message: `${product.name} is ready for checkout.`, getNow: req.user.getNow });
  } catch (error) {
    next(error);
  }
};

export const recordSearch = async (req, res, next) => {
  try {
    const { keyword } = req.body;

    if (!keyword?.trim()) {
      throw new AppError('Keyword is required.');
    }

    req.user.searchKeywords = [
      keyword.trim(),
      ...req.user.searchKeywords.filter((item) => item.toLowerCase() !== keyword.trim().toLowerCase())
    ].slice(0, 12);

    await req.user.save();

    res.json({ searchKeywords: req.user.searchKeywords });
  } catch (error) {
    next(error);
  }
};

export const updateRecommendations = async (req, res, next) => {
  try {
    const { action, keyword } = req.body;

    if (!['add', 'remove'].includes(action)) {
      throw new AppError('Invalid recommendation action.');
    }

    if (!keyword?.trim()) {
      throw new AppError('Recommendation keyword is required.');
    }

    const normalized = keyword.trim();

    if (action === 'add') {
      req.user.recommendations = Array.from(new Set([normalized, ...req.user.searchKeywords, ...req.user.recommendations])).slice(0, 12);
    } else {
      req.user.recommendations = req.user.recommendations.filter(
        (item) => item.toLowerCase() !== normalized.toLowerCase()
      );
    }

    await req.user.save();

    res.json({ recommendations: req.user.recommendations });
  } catch (error) {
    next(error);
  }
};

export const summarizeCart = async (req, res, next) => {
  try {
    const totalItems = req.user.cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = req.user.cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

    res.json({
      summary: `You have ${totalItems} item${totalItems === 1 ? '' : 's'} in your cart worth $${totalPrice.toFixed(2)}.`,
      totalItems,
      totalPrice
    });
  } catch (error) {
    next(error);
  }
};
