import mongoose from 'mongoose';

const rfqSchema = new mongoose.Schema(
  {
    product_name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Industrial', trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unit: { type: String, default: 'units', trim: true },
    target_price: { type: Number, min: 0, default: null },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['new', 'review', 'quoted', 'accepted', 'rejected'],
      default: 'new',
      index: true,
    },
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
      default: null,
      index: true,
    },
    vendor: { type: String, default: null },
    quoted_price: { type: Number, min: 0, default: null },
    delivery_timeline: { type: String, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.buyer_id = ret.buyer_id?.toString?.() || ret.buyer_id;
        ret.seller_id = ret.seller_id?.toString?.() || ret.seller_id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('RFQ', rfqSchema);
