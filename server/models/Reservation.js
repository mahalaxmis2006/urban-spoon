import mongoose from 'mongoose';

const modificationRequestSchema = new mongoose.Schema(
  {
    requestedDate: { type: String, trim: true },
    requestedTime: { type: String, trim: true },
    requestedGuestCount: { type: Number, min: 1, max: 30 },
    requestedSeatingPreference: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'Window', 'Quiet area', 'No preference'],
    },
    requestedSpecialRequests: { type: String, trim: true, maxlength: 600 },
    reason: { type: String, trim: true, maxlength: 400 },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminResponse: { type: String, trim: true, maxlength: 500 },
    requestedAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

export const RESERVATION_STATUSES = [
  'Pending Review',
  'Confirmed',
  'Modification Requested',
  'Declined',
  'Cancelled',
  'Completed',
];

const reservationSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 30,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
    },
    reservationDate: {
      type: String, // Canonical YYYY-MM-DD
      required: [true, 'Reservation date is required'],
      trim: true,
      index: true,
    },
    preferredTime: {
      type: String, // HH:mm (24h) or slot label
      required: [true, 'Preferred time is required'],
      trim: true,
    },
    guestCount: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: 1,
      max: 30,
    },
    occasion: {
      type: String,
      enum: [
        'Birthday',
        'Anniversary',
        'Family gathering',
        'Business dinner',
        'Casual dining',
        'Celebration',
        'Surprise',
        'Other',
      ],
      default: 'Casual dining',
    },
    celebrationDetails: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    seatingPreference: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'Window', 'Quiet area', 'No preference'],
      default: 'No preference',
    },
    dietaryRequirements: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    status: {
      type: String,
      enum: RESERVATION_STATUSES,
      default: 'Pending Review',
      index: true,
    },
    adminMessage: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    suggestedAlternatives: {
      dates: { type: [String], default: [] },
      times: { type: [String], default: [] },
      note: { type: String, trim: true, default: '' },
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    modificationRequests: {
      type: [modificationRequestSchema],
      default: [],
    },
    cancellationRequest: {
      requested: { type: Boolean, default: false },
      reason: { type: String, trim: true, maxlength: 500, default: '' },
      requestedAt: { type: Date },
    },
  },
  { timestamps: true }
);

reservationSchema.index({ email: 1, reservationDate: -1 });
reservationSchema.index({ reservationDate: 1, preferredTime: 1, status: 1 });

const Reservation = mongoose.model('Reservation', reservationSchema);
export default Reservation;
