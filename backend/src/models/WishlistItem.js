import mongoose from 'mongoose';

const wishlistItemSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    category: { type: String, default: '' },
    price: { type: Number, required: true },
    unit: { type: String, default: 'unit' },
    description: { type: String, default: '' },
    image_url: { type: String, default: '' },
  },
  {
    timestamps: { createdAt: 'added_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.user_id = ret.user_id?.toString?.() || ret.user_id;
        ret.product_id = ret.product_id?.toString?.() || ret.product_id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

wishlistItemSchema.index({ user_id: 1, product_id: 1 }, { unique: true });

export default mongoose.model('WishlistItem', wishlistItemSchema);
