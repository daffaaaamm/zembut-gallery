import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud } from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';
import { API_URL } from '../utils/api';

// Recursively traverse directory entries and collect only image files
const traverseEntry = (entry) => {
  return new Promise((resolve) => {
    if (entry.isFile) {
      entry.file(
        (file) => {
          if (file.type.startsWith('image/')) {
            resolve([file]);
          } else {
            resolve([]);
          }
        },
        () => resolve([])
      );
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const allEntries = [];

      const readBatch = () => {
        dirReader.readEntries(
          async (entries) => {
            if (entries.length === 0) {
              const promises = allEntries.map(traverseEntry);
              const files = await Promise.all(promises);
              resolve(files.flat());
            } else {
              allEntries.push(...entries);
              readBatch();
            }
          },
          () => resolve([])
        );
      };

      readBatch();
    } else {
      resolve([]);
    }
  });
};

export default function DropzoneOverlay({ children }) {
  const { 
    addPhotos, 
    activeAlbumId, 
    albums, 
    createAlbum, 
    getAlbumPath, 
    setAlbumParentIdContext,
    setActiveTab,
    setActiveAlbumId
  } = useGalleryStore();

  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [dragCounter, setDragCounter] = useState(0);

  const isDragActive = dragCounter > 0;

  const processEntries = useCallback(async (entries) => {
    setIsUploading(true);
    setUploadStatus('Analyzing dropped items...');
    try {
      const folderEntries = [];
      const flatFileEntries = [];

      // Separate directories (folders) from flat files
      for (const entry of entries) {
        if (entry.isDirectory) {
          folderEntries.push(entry);
        } else if (entry.isFile) {
          flatFileEntries.push(entry);
        }
      }

      // 1. Process directories: Create separate albums and upload nested photos
      for (const folderEntry of folderEntries) {
        const albumName = folderEntry.name;
        setUploadStatus(`Reading folder: ${albumName}...`);
        const images = await traverseEntry(folderEntry);

        // Resolve physical path hierarchy
        const parentPath = activeAlbumId ? getAlbumPath(activeAlbumId) : '';
        const fullAlbumPath = parentPath ? `${parentPath}/${albumName}` : albumName;

        if (images.length > 0) {
          setUploadStatus(`Uploading folder "${albumName}" (${images.length} images)...`);
          const formData = new FormData();
          formData.append('albumName', fullAlbumPath);
          images.forEach((file) => {
            formData.append('files', file);
          });

          const response = await fetch(`${API_URL}/api/upload`, {
            method: 'POST',
            body: formData,
          });
          const data = await response.json();
          if (data.files && data.files.length > 0) {
            const newPhotoIds = data.files.map((p) => p.id);

            // Temporarily set active album as parent context for album creation
            setAlbumParentIdContext(activeAlbumId);

            // Create the new album dynamically matching the folder name
            const newAlbumId = createAlbum(
              albumName,
              `Uploaded via folder drag-and-drop: ${albumName}`,
              newPhotoIds
            );

            // Reset parent context
            setAlbumParentIdContext(null);

            // Link files with new album ID
            const updatedFiles = data.files.map((file) => ({
              ...file,
              albums: [newAlbumId],
            }));

            addPhotos(updatedFiles);

            // Open the new album so user can see the uploaded photos!
            setActiveAlbumId(newAlbumId);
            setActiveTab('gallery');
          }
        }
      }

      // 2. Process flat files dropped directly on the current view
      const flatImages = [];
      for (const fileEntry of flatFileEntries) {
        const files = await traverseEntry(fileEntry);
        flatImages.push(...files);
      }

      if (flatImages.length > 0) {
        setUploadStatus(`Uploading ${flatImages.length} media files...`);
        const activeAlbum = activeAlbumId ? albums.find((a) => a.id === activeAlbumId) : null;
        const formData = new FormData();
        if (activeAlbum) {
          formData.append('albumName', activeAlbum.name);
        }
        flatImages.forEach((file) => {
          formData.append('files', file);
        });

        const response = await fetch(`${API_URL}/api/upload`, {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        if (data.files && data.files.length > 0) {
          const updatedFiles = data.files.map((file) => ({
            ...file,
            albums: activeAlbumId ? [activeAlbumId] : [],
          }));
          addPhotos(updatedFiles);

          // If uploaded to root, switch to 'gallery' tab so user can see them
          if (!activeAlbumId) {
            setActiveTab('gallery');
          }
        }
      }
      setUploadStatus('Upload complete!');
    } catch (err) {
      console.error("Failed to upload files:", err);
      setUploadStatus('Upload failed. Please try again.');
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadStatus('');
      }, 1000);
    }
  }, [addPhotos, activeAlbumId, albums, createAlbum, getAlbumPath, setAlbumParentIdContext, setActiveTab, setActiveAlbumId]);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => prev + 1);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((prev) => Math.max(0, prev - 1));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(0);

    const dataTransfer = e.dataTransfer || e.nativeEvent?.dataTransfer;
    const items = dataTransfer?.items;

    if (items) {
      const entries = Array.from(items)
        .map((item) => (item.kind === 'file' ? item.webkitGetAsEntry() : null))
        .filter((entry) => entry !== null);
      
      processEntries(entries);
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    noDrag: true,
    noClick: true,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    }
  });

  return (
    <div 
      {...getRootProps()}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative min-h-screen w-full"
    >
      <input {...getInputProps()} />
      
      {children}

      <AnimatePresence>
        {(isDragActive || isUploading) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-dark/85 backdrop-blur-md p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className={`w-full max-w-xl h-96 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center bg-cyber-gray/40 transition-all duration-300 ${
                isUploading 
                  ? 'border-cyber-purple shadow-lg shadow-cyber-purple/20' 
                  : 'border-cyber-blue animate-pulse-glow'
              }`}
            >
              {isUploading ? (
                <>
                  {/* Uploading Spinner / Animation */}
                  <div className="relative w-20 h-20 mb-6">
                    {/* Glowing outer ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-cyber-purple/25 animate-ping" />
                    {/* Rotating spinner ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-t-cyber-purple border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    {/* Inner glowing core with upload icon */}
                    <div className="absolute inset-2 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 flex items-center justify-center text-cyber-purple shadow-inner">
                      <UploadCloud size={24} className="animate-bounce" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold font-display text-white mb-2">
                    {uploadStatus.includes('complete') ? 'Upload Complete!' : 'Uploading Assets...'}
                  </h3>
                  <p className="text-gray-400 text-sm text-center max-w-xs px-6 font-mono text-[10px] tracking-wider leading-relaxed">
                    {uploadStatus}
                  </p>
                  
                  {/* Progress Indicator Bar */}
                  <div className="w-64 h-1.5 bg-white/5 rounded-full mt-6 overflow-hidden border border-white/5 relative">
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ 
                        width: uploadStatus.includes('complete') ? "100%" : ["5%", "85%"] 
                      }}
                      transition={{ 
                        width: uploadStatus.includes('complete') ? { duration: 0.3 } : { repeat: Infinity, duration: 10, ease: "easeOut" } 
                      }}
                      className="h-full bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="p-4 bg-cyber-blue/10 rounded-full text-cyber-blue mb-4 border border-cyber-blue/20"
                  >
                    <UploadCloud size={48} />
                  </motion.div>
                  <h3 className="text-2xl font-bold font-display text-white mb-2">Drop your media files</h3>
                  <p className="text-gray-400 text-sm text-center max-w-xs">
                    Supports PNG, JPEG, WEBP and GIF. Uploaded files will be added to your gallery immediately.
                  </p>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
