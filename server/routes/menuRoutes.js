import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  uploadDishImage,
} from '../controllers/menuController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are permitted.'));
    }
    cb(null, true);
  },
});

export const publicMenuRouter = express.Router();
publicMenuRouter.get('/', getMenuItems);
publicMenuRouter.get('/:id', getMenuItemById);

export const adminMenuRouter = express.Router();
adminMenuRouter.use(protectAdmin);
adminMenuRouter.post('/upload', upload.single('image'), uploadDishImage);
adminMenuRouter.post('/', createMenuItem);
adminMenuRouter.put('/:id', updateMenuItem);
adminMenuRouter.delete('/:id', deleteMenuItem);
