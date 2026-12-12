import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    category: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    unit: { type: String, default: 'unit', trim: true },
    moq: { type: Number, default: 10, min: 1 },
    status: {
      type: String,
      enum: ['active', 'paused', 'draft'],
      default: 'active',
      index: true,
    },
    description: { type: String, default: '', trim: true },
    image_url: { type: String, default: '' },
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    supplier_name: { type: String, default: '' },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.seller_id = ret.seller_id?.toString?.() || ret.seller_id;
        ret.supplier_id = ret.seller_id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

productSchema.index({ name: 'text', category: 'text', description: 'text' });

export default mongoose.model('Product', productSchema);
