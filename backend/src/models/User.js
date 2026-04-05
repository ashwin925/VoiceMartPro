import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1, min: 1 },
    category: { type: String, required: true }
  },
  { _id: false }
);

const wishlistRequestSchema = new mongoose.Schema(
  {
    product: { type: String, required: true },
    requestedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    preferredMode: {
      type: String,
      enum: ['mode1', 'mode2'],
      default: 'mode1'
    },
    cart: {
      type: [cartItemSchema],
      default: []
    },
    getNow: {
      type: [cartItemSchema],
      default: []
    },
    searchKeywords: {
      type: [String],
      default: []
    },
    recommendations: {
      type: [String],
      default: []
    },
    wishlistRequests: {
      type: [wishlistRequestSchema],
      default: []
    }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
