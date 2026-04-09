import { getMailer } from '../services/mailService.js';
import { AppError } from '../utils/appError.js';

export const requestWishlistProduct = async (req, res, next) => {
  try {
    const { product } = req.body;

    if (!product?.trim()) {
      throw new AppError('Product name is required.');
    }

    req.user.wishlistRequests.unshift({
      product: product.trim()
    });
    req.user.wishlistRequests = req.user.wishlistRequests.slice(0, 20);
    await req.user.save();

    const mailer = getMailer();

    if (mailer && process.env.WISHLIST_TO) {
      await mailer.sendMail({
        from: process.env.EMAIL_FROM,
        to: process.env.WISHLIST_TO,
        replyTo: req.user.email || process.env.EMAIL_FROM,
        subject: 'VoiceMartz wishlist request',
        text: `User requested product: ${product.trim()}\nUsername: ${req.user.username}\nUser email: ${req.user.email || 'Not provided'}`
      });
    }

    res.json({
      message: 'Request sent!',
      wishlistRequests: req.user.wishlistRequests
    });
  } catch (error) {
    next(error);
  }
};

export const removeWishlistProduct = async (req, res, next) => {
  try {
    const { product } = req.body;

    if (!product?.trim()) {
      throw new AppError('Product name is required.');
    }

    req.user.wishlistRequests = req.user.wishlistRequests.filter(
      (item) => item.product.toLowerCase() !== product.trim().toLowerCase()
    );
    await req.user.save();

    res.json({
      message: 'Request removed!',
      wishlistRequests: req.user.wishlistRequests
    });
  } catch (error) {
    next(error);
  }
};
