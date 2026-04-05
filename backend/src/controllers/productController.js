import { flatProducts, productCatalog } from '../config/products.js';

export const getProducts = async (_req, res, next) => {
  try {
    res.json({
      categories: productCatalog,
      products: flatProducts
    });
  } catch (error) {
    next(error);
  }
};
