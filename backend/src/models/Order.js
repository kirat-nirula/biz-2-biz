import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    order_code: { type: String, required: true, unique: true, index: true },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    product_name: { type: String, required: true, trim: true },
    buyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyer_company: { type: String, required: true, trim: true },
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vendor: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unit_price: { type: Number, min: 0, default: 0 },
    total_price: { type: Number, required: true, min: 0 },
    gst_amount: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'processing',
      index: true,
    },
    shipping_address: { type: String, default: 'Industrial Estate, Sector 4, Mumbai' },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'escrow', 'refunded'],
      default: 'escrow',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.buyer_id = ret.buyer_id?.toString?.() || ret.buyer_id;
        ret.seller_id = ret.seller_id?.toString?.() || ret.seller_id;
        ret.product_id = ret.product_id?.toString?.() || ret.product_id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('Order', orderSchema);
