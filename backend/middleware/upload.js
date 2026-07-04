import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';



// Multer with memory storage (for Cloudinary upload)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

// Helper: Upload buffer to Cloudinary with base64 fallback
export const uploadToCloudinary = async (fileBuffer, folder = 'civicconnect') => {
  const base64Fallback = () => {
    const base64 = fileBuffer.toString('base64');
    return `data:image/jpeg;base64,${base64}`;
  };

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret || apiKey === 'YOUR_CLOUDINARY_API_KEY') {
    return base64Fallback();
  }

  try {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    return await new Promise((resolve) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { width: 1200, height: 1200, crop: 'limit' },
            { quality: 'auto', fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload stream error, falling back to base64:', error.message);
            resolve(base64Fallback());
          } else {
            resolve(result.secure_url);
          }
        }
      );
      stream.end(fileBuffer);
    });
  } catch (err) {
    console.error('Cloudinary configuration/upload error, falling back to base64:', err.message);
    return base64Fallback();
  }
};
