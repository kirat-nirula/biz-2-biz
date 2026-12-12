import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['buyer', 'seller', 'admin'],
      default: 'buyer',
      index: true,
    },
    company_name: { type: String, required: true, trim: true },
    full_name: { type: String, default: '', trim: true },
    gst_number: { type: String, default: '', trim: true },
    verified: { type: Boolean, default: false },
    location: { type: String, default: 'Mumbai, India', trim: true },
    website: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },
    avatar_url: { type: String, default: '' },
    categories: { type: [String], default: [] },
    certifications: { type: [String], default: ['ISO 9001:2015'] },
    response_time: { type: String, default: '< 2 hrs' },
    established_year: { type: Number, default: 2016 },
    refreshTokenHash: { type: String, default: null, select: false },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.refreshTokenHash;
        return ret;
      },
    },
  }
);

export default mongoose.model('User', userSchema);
