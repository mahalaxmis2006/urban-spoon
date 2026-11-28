import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true }, // YYYY-MM-DD
    reason: { type: String, trim: true, default: 'Closed for private event' },
  },
  { _id: false }
);

const restaurantSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'default',
      unique: true,
    },
    maxSeatingCapacity: {
      type: Number,
      default: 68,
      min: 10,
      max: 500,
    },
    maxGuestsPerSlot: {
      type: Number,
      default: 22,
      min: 2,
      max: 200,
    },
    availableTimeSlots: {
      type: [String],
      default: ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'],
    },
    bookingCutoffHours: {
      type: Number,
      default: 2,
      min: 0,
      max: 72,
    },
    closedDates: {
      type: [String],
      default: [],
    },
    holidays: {
      type: [holidaySchema],
      default: [],
    },
  },
  { timestamps: true }
);

restaurantSettingsSchema.statics.getSettings = async function getSettings() {
  let settings = await this.findOne({ singletonKey: 'default' });
  if (!settings) {
    settings = await this.create({ singletonKey: 'default' });
  }
  return settings;
};

const RestaurantSettings = mongoose.model('RestaurantSettings', restaurantSettingsSchema);
export default RestaurantSettings;
