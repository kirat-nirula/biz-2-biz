import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    buyer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    buyer_name: { type: String, required: true },
    seller_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    seller_name: { type: String, required: true },
    context_tag: { type: String, default: 'Direct B2B Inquiry' },
    last_message: { type: String, default: '' },
    last_message_at: { type: Date, default: Date.now, index: true },
    unread_buyer: { type: Number, default: 0 },
    unread_seller: { type: Number, default: 0 },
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

conversationSchema.index({ buyer_id: 1, seller_id: 1 }, { unique: true });

export default mongoose.model('Conversation', conversationSchema);
