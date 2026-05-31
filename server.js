import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Create local storage folders (used for local fallback and multer temp files)
const STORAGE_DIR = path.join(__dirname, 'storage');
const TMP_DIR = path.join(STORAGE_DIR, 'tmp');
const FOTO_DIR = path.join(STORAGE_DIR, 'foto');
const ALBUM_DIR = path.join(STORAGE_DIR, 'album');

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(FOTO_DIR, { recursive: true });
fs.mkdirSync(ALBUM_DIR, { recursive: true });

// Serve static files from the storage directory (backward compatibility)
app.use('/storage', express.static(STORAGE_DIR));

// Configure multer to upload to tmp directory initially
const upload = multer({ dest: TMP_DIR });

// Helper to extract Cloudinary public ID from URL
const getPublicIdFromUrl = (url) => {
  const parts = url.split('/upload/');
  if (parts.length < 2) return null;
  
  const pathWithVersion = parts[1];
  const cleanPath = pathWithVersion.replace(/^v\d+\//, ''); // Remove version segment
  
  const lastDotIndex = cleanPath.lastIndexOf('.');
  if (lastDotIndex === -1) return cleanPath;
  return cleanPath.substring(0, lastDotIndex); // Remove extension
};

// Upload files API
app.post('/api/upload', upload.array('files'), async (req, res) => {
  try {
    const { albumName } = req.body;
    const uploadedFiles = req.files || [];

    if (uploadedFiles.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    let folderPath = 'gallery/foto';
    if (albumName && albumName.trim() !== '') {
      const cleanAlbumPath = albumName.trim().replace(/[^a-zA-Z0-9_\-\s\/]/g, '');
      folderPath = `gallery/album/${cleanAlbumPath}`;
    }

    const uploadPromises = uploadedFiles.map(async (file) => {
      const ext = path.extname(file.originalname);
      const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\-\s]/g, '');
      const uniquePublicId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(file.path, {
        folder: folderPath,
        public_id: uniquePublicId,
        resource_type: 'auto'
      });

      // Move / delete temporary file from local disk immediately after successful upload
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      const sizeStr = `${sizeMB} MB`;
      const format = result.format ? result.format.toUpperCase() : ext.replace('.', '').toUpperCase();

      return {
        id: `upload-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        url: result.secure_url,
        name: baseName,
        format: format || 'JPG',
        size: sizeStr,
        uploadDate: new Date().toISOString(),
        isFavorite: false,
        albums: []
      };
    });

    const fileInfos = await Promise.all(uploadPromises);
    res.json({ files: fileInfos });
  } catch (error) {
    console.error('Error in /api/upload:', error);
    // Cleanup any uploaded temp files in case of failure
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((file) => {
        if (fs.existsSync(file.path)) {
          try { fs.unlinkSync(file.path); } catch (e) {}
        }
      });
    }
    res.status(500).json({ error: 'Failed to process uploads' });
  }
});

// Delete files API
app.post('/api/delete-photos', async (req, res) => {
  try {
    const { urls } = req.body; // array of urls e.g., ["/storage/foto/file.png"] or Cloudinary URLs
    if (!urls || !Array.isArray(urls)) {
      return res.status(400).json({ error: 'Invalid URL list' });
    }

    const deletePromises = urls.map(async (url) => {
      if (url.startsWith('https://res.cloudinary.com/')) {
        // Cloudinary file
        const publicId = getPublicIdFromUrl(url);
        if (publicId) {
          await cloudinary.uploader.destroy(publicId);
        }
      } else if (url.startsWith('/storage/')) {
        // Local file (backward compatibility)
        const relativePath = url.substring('/storage/'.length);
        const fullPath = path.join(STORAGE_DIR, relativePath);
        
        const relative = path.relative(STORAGE_DIR, fullPath);
        const isInside = relative && !relative.startsWith('..') && !path.isAbsolute(relative);
        
        if (isInside) {
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
          }
        }
      }
    });

    await Promise.all(deletePromises);
    res.json({ success: true });
  } catch (error) {
    console.error('Error in /api/delete-photos:', error);
    res.status(500).json({ error: 'Failed to delete files' });
  }
});

// Delete album folder API
app.post('/api/delete-album', (req, res) => {
  // Directory deletion on Cloudinary is a no-op because empty folders are not persisted.
  // Physical resources are cleaned up by /api/delete-photos.
  res.json({ success: true });
});

// Rename album folder API
app.post('/api/rename-album', (req, res) => {
  // Folder renaming on Cloudinary is a no-op since public URLs are immutable.
  // Frontend handles the metadata renaming on the fly.
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Nebula Gallery Server running on http://localhost:${PORT}`);
});
