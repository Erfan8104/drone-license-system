import fs from 'fs';
import multer from 'multer';
import path from 'path';

export const UPLOAD_ROOT = path.join(process.cwd(), 'uploads', 'drones');

if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const ownerId = req.user!.userId;
    const dir = path.join(UPLOAD_ROOT, ownerId);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const droneImageUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB به ازای هر تصویر
    files: 6,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

// مسیر نسبی که در دیتابیس ذخیره و برای فرانت ارسال می‌شود
export function toPublicUrl(ownerId: string, filename: string): string {
  return `/uploads/drones/${ownerId}/${filename}`;
}

// ====================================================================
// دوستان (هم‌تیمی‌ها) — بلوک کاملاً جدا، بدون تغییر در کد بالا
// ====================================================================

export const FRIEND_UPLOAD_ROOT = path.join(process.cwd(), 'uploads', 'friends');

if (!fs.existsSync(FRIEND_UPLOAD_ROOT)) {
  fs.mkdirSync(FRIEND_UPLOAD_ROOT, { recursive: true });
}

const friendStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const ownerId = req.user!.userId;
    const dir = path.join(FRIEND_UPLOAD_ROOT, ownerId);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

export const friendImageUpload = multer({
  storage: friendStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB به ازای هر تصویر
    files: 2, // تصویر کارت ملی + تصویر گواهینامه
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

// مسیر نسبی که در دیتابیس ذخیره و برای فرانت ارسال می‌شود
export function toFriendPublicUrl(ownerId: string, filename: string): string {
  return `/uploads/friends/${ownerId}/${filename}`;
}

// مدارک مرتبط با درخواست مجوز
export const APPLICATION_UPLOAD_ROOT = path.join(process.cwd(), 'uploads', 'applications');

if (!fs.existsSync(APPLICATION_UPLOAD_ROOT)) {
  fs.mkdirSync(APPLICATION_UPLOAD_ROOT, { recursive: true });
}

const applicationStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const ownerId = req.user!.userId;
    const dir = path.join(APPLICATION_UPLOAD_ROOT, ownerId);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unique);
  },
});

export const applicationDocumentUpload = multer({
  storage: applicationStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.mimetype)) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

export const applicationDocumentFields = applicationDocumentUpload.fields([
  { name: 'permitDocument', maxCount: 1 },
  { name: 'nationalCardDocument', maxCount: 1 },
  { name: 'activityLicenseDocument', maxCount: 1 },
]);

export function toApplicationPublicUrl(ownerId: string, filename: string): string {
  return `/uploads/applications/${ownerId}/${filename}`;
}
