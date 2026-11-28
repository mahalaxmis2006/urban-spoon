import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 600,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Starters', 'Main Course', 'Desserts', 'Drinks'],
    },
    image: {
      type: String,
      required: [true, 'Dish image URL is required'],
      trim: true,
    },
    ingredients: {
      type: [String],
      default: [],
    },
    allergens: {
      type: [String],
      default: [],
    },
    dietaryTags: {
      type: [String],
      enum: ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'],
      default: ['Vegetarian'],
    },
    spiceLevel: {
      type: String,
      enum: ['None', 'Mild', 'Medium', 'Fiery'],
      default: 'None',
    },
    preparationTime: {
      type: Number,
      default: 18,
      min: 1,
      max: 180,
    },
    availability: {
      type: Boolean,
      default: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isChefSpecial: {
      type: Boolean,
      default: false,
    },
    isNewDish: {
      type: Boolean,
      default: false,
    },
    popularityScore: {
      type: Number,
      default: 50,
    },
  },
  { timestamps: true }
);

menuItemSchema.pre('save', function generateSlug(next) {
  if (!this.slug || this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

menuItemSchema.index({ category: 1, availability: 1 });
menuItemSchema.index({ name: 'text', description: 'text', ingredients: 'text' });

const MenuItem = mongoose.model('MenuItem', menuItemSchema);
export default MenuItem;
