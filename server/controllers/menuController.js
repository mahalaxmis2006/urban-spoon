import { v2 as cloudinary } from 'cloudinary';
import MenuItem from '../models/MenuItem.js';
import ActivityLog from '../models/ActivityLog.js';
import { sanitizeText } from '../utils/sanitize.js';

const configureCloudinaryIfPresent = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });
    return true;
  }
  return false;
};

export const getMenuItems = async (req, res, next) => {
  try {
    const {
      category,
      dietary,
      excludeAllergen,
      search,
      popular,
      chefSpecial,
      isNew,
      availableOnly,
      sort = 'popular',
    } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      if (['Vegetarian', 'Vegan'].includes(category)) {
        filter.dietaryTags = category;
      } else if (category === 'Chef Specials') {
        filter.isChefSpecial = true;
      } else {
        filter.category = category;
      }
    }

    if (dietary && dietary !== 'All') {
      filter.dietaryTags = dietary;
    }

    if (excludeAllergen) {
      const allergensToExclude = excludeAllergen
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      if (allergensToExclude.length > 0) {
        filter.allergens = { $nin: allergensToExclude };
      }
    }

    if (popular === 'true') filter.isPopular = true;
    if (chefSpecial === 'true') filter.isChefSpecial = true;
    if (isNew === 'true') filter.isNewDish = true;
    if (availableOnly === 'true') filter.availability = true;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { ingredients: regex }];
    }

    const sortMap = {
      popular: { isPopular: -1, popularityScore: -1, createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { isNewDish: -1, createdAt: -1 },
      name_asc: { name: 1 },
    };

    const items = await MenuItem.find(filter).sort(sortMap[sort] || sortMap.popular);

    return res.json({ items });
  } catch (err) {
    next(err);
  }
};

export const getMenuItemById = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Dish not found.' });
    }
    return res.json({ item });
  } catch (err) {
    next(err);
  }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const payload = {
      name: sanitizeText(req.body.name, 120),
      description: sanitizeText(req.body.description, 600),
      price: Number(req.body.price),
      category: sanitizeText(req.body.category, 40),
      image: sanitizeText(req.body.image, 500),
      ingredients: Array.isArray(req.body.ingredients)
        ? req.body.ingredients.map((i) => sanitizeText(i, 60)).filter(Boolean)
        : String(req.body.ingredients || '')
            .split(',')
            .map((i) => sanitizeText(i, 60))
            .filter(Boolean),
      allergens: Array.isArray(req.body.allergens)
        ? req.body.allergens.map((a) => sanitizeText(a, 50)).filter(Boolean)
        : String(req.body.allergens || '')
            .split(',')
            .map((a) => sanitizeText(a, 50))
            .filter(Boolean),
      dietaryTags: Array.isArray(req.body.dietaryTags)
        ? req.body.dietaryTags
        : ['Vegetarian'],
      spiceLevel: sanitizeText(req.body.spiceLevel || 'None', 20),
      preparationTime: Number(req.body.preparationTime) || 18,
      availability: req.body.availability !== undefined ? Boolean(req.body.availability) : true,
      isPopular: Boolean(req.body.isPopular),
      isChefSpecial: Boolean(req.body.isChefSpecial),
      isNewDish: Boolean(req.body.isNewDish),
      popularityScore: Number(req.body.popularityScore) || 70,
    };

    const item = await MenuItem.create(payload);

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'MENU_ITEM_CREATED',
      details: `Added menu dish "${item.name}" (₹${item.price.toFixed(0)}).`,
    });

    return res.status(201).json({ message: 'Dish added to menu.', item });
  } catch (err) {
    next(err);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Dish not found.' });
    }

    if (req.body.name !== undefined) item.name = sanitizeText(req.body.name, 120);
    if (req.body.description !== undefined) item.description = sanitizeText(req.body.description, 600);
    if (req.body.price !== undefined) item.price = Number(req.body.price);
    if (req.body.category !== undefined) item.category = sanitizeText(req.body.category, 40);
    if (req.body.image !== undefined) item.image = sanitizeText(req.body.image, 500);
    if (req.body.ingredients !== undefined) {
      item.ingredients = Array.isArray(req.body.ingredients)
        ? req.body.ingredients.map((i) => sanitizeText(i, 60)).filter(Boolean)
        : String(req.body.ingredients)
            .split(',')
            .map((i) => sanitizeText(i, 60))
            .filter(Boolean);
    }
    if (req.body.allergens !== undefined) {
      item.allergens = Array.isArray(req.body.allergens)
        ? req.body.allergens.map((a) => sanitizeText(a, 50)).filter(Boolean)
        : String(req.body.allergens)
            .split(',')
            .map((a) => sanitizeText(a, 50))
            .filter(Boolean);
    }
    if (req.body.dietaryTags !== undefined) item.dietaryTags = req.body.dietaryTags;
    if (req.body.spiceLevel !== undefined) item.spiceLevel = sanitizeText(req.body.spiceLevel, 20);
    if (req.body.preparationTime !== undefined) item.preparationTime = Number(req.body.preparationTime);
    if (req.body.availability !== undefined) item.availability = Boolean(req.body.availability);
    if (req.body.isPopular !== undefined) item.isPopular = Boolean(req.body.isPopular);
    if (req.body.isChefSpecial !== undefined) item.isChefSpecial = Boolean(req.body.isChefSpecial);
    if (req.body.isNewDish !== undefined) item.isNewDish = Boolean(req.body.isNewDish);

    await item.save();

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'MENU_ITEM_UPDATED',
      details: `Updated menu dish "${item.name}".`,
    });

    return res.json({ message: 'Dish updated.', item });
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Dish not found.' });
    }

    await ActivityLog.create({
      adminId: req.admin._id,
      adminName: req.admin.name,
      action: 'MENU_ITEM_DELETED',
      details: `Removed dish "${item.name}" from menu.`,
    });

    return res.json({ message: 'Dish deleted from menu.' });
  } catch (err) {
    next(err);
  }
};

export const uploadDishImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach an image file.' });
    }

    if (configureCloudinaryIfPresent()) {
      const uploaded = await cloudinary.uploader.upload(req.file.path, {
        folder: 'urban-spoon/menu',
      });
      return res.json({ url: uploaded.secure_url, provider: 'cloudinary' });
    }

    return res.json({
      url: `/uploads/${req.file.filename}`,
      provider: 'local',
    });
  } catch (err) {
    next(err);
  }
};
