import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    reservationReference: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    ratingsBreakdown: {
      food: { type: Number, min: 1, max: 5, default: 5 },
      service: { type: Number, min: 1, max: 5, default: 5 },
      ambience: { type: Number, min: 1, max: 5, default: 5 },
      overall: { type: Number, min: 1, max: 5, default: 5 },
    },
    category: {
      type: String,
      enum: ['Food', 'Service', 'Ambience', 'Overall Experience'],
      default: 'Overall Experience',
    },
    message: {
      type: String,
      required: [true, 'Review message is required'],
      trim: true,
      maxlength: 800,
    },
    approved: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Review = mongoose.model('Review', reviewSchema);
export default Review;
