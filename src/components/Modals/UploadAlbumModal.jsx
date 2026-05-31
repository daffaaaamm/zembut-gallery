import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderPlus, UploadCloud, Trash2, FolderUp } from 'lucide-react';
import { useGalleryStore } from '../../store/useGalleryStore';
import { API_URL } from '../../utils/api';

export default function UploadAlbumModal() {
  const {
    isUploadAlbumModalOpen,
    setIsUploadAlbumModalOpen,
    addPhotos,
    createAlbum,
    setActiveAlbumId,
    setActiveTab,
    albumParentIdContext,
    getAlbumPath
  } = useGalleryStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);

  const filesInputRef = useRef(null);
  const folderInputRef = useRef(null);

  // Revoke object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file.preview));
    };
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    const filesWithPreviews = acceptedFiles.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file),
      })
    );
    setFiles((prev) => [...prev, ...filesWithPreviews]);
  }, []);

  const { getRootProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
  });

  const handleFilesSelected = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const imageFiles = selectedFiles.filter((file) => file.type.startsWith('image/'));
    
    const filesWithPreviews = imageFiles.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file),
      })
    );
    setFiles((prev) => [...prev, ...filesWithPreviews]);
    e.target.value = null; // reset
  };

  const removeFile = (index) => {
    setFiles((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleClose = () => {
    files.forEach((file) => URL.revokeObjectURL(file.preview));
    setName('');
    setDescription('');
    setFiles([]);
    setIsUploadAlbumModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || files.length === 0) return;

    const parentPath = albumParentIdContext ? getAlbumPath(albumParentIdContext) : '';
    const fullAlbumPath = parentPath ? `${parentPath}/${name.trim()}` : name.trim();

    const formData = new FormData();
    formData.append('albumName', fullAlbumPath);
    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (data.files && data.files.length > 0) {
        const newPhotoIds = data.files.map((p) => p.id);

        // 1. Add photos to store
        addPhotos(data.files);

        // 2. Create the album linking these photo IDs
        const newAlbumId = createAlbum(name.trim(), description.trim(), newPhotoIds);

        // 3. Switch view to the new album
        setActiveAlbumId(newAlbumId);
        setActiveTab('gallery');
      }
    } catch (err) {
      console.error("Failed to upload album to backend:", err);
    }

    // 4. Close modal and clean up local previews
    files.forEach((file) => URL.revokeObjectURL(file.preview));
    setName('');
    setDescription('');
    setFiles([]);
    setIsUploadAlbumModalOpen(false);
  };

  if (!isUploadAlbumModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-cyber-dark/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative w-full max-w-lg glass-panel glass-panel-glow rounded-2xl overflow-hidden p-6 z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-cyber-blue">
              <FolderUp size={18} />
              <h3 className="text-base font-bold font-display text-white">Upload New Album</h3>
            </div>
            <button
              onClick={handleClose}
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-y-auto space-y-4 pr-1">
            {/* Album Name */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-1.5">
                Album Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white glass-input font-medium"
                placeholder="E.g., Project UI Assets, Cyber Shaders..."
                autoFocus
              />
            </div>

            {/* Album Description */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-1.5">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white glass-input font-medium resize-none"
                placeholder="Brief details about files in this album..."
              />
            </div>

            {/* Dropzone Area */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-1.5">
                Select Photo Files or Folder
              </label>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${
                  isDragActive
                    ? 'border-cyber-blue bg-cyber-blue/5 shadow-md shadow-cyber-blue/5'
                    : 'border-white/10 hover:border-white/20 bg-white/2'
                }`}
              >
                {/* Standard files input */}
                <input
                  ref={filesInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFilesSelected}
                  className="hidden"
                />
                
                {/* Folder input */}
                <input
                  ref={folderInputRef}
                  type="file"
                  multiple
                  webkitdirectory=""
                  directory=""
                  accept="image/*"
                  onChange={handleFilesSelected}
                  className="hidden"
                />

                <div className="flex flex-col items-center justify-center">
                  <UploadCloud size={28} className="text-gray-400 mb-2" />
                  <p className="text-xs text-gray-300 font-medium">
                    Drag and drop your images or folder here, or
                  </p>
                  
                  <div className="flex gap-2.5 mt-3 justify-center">
                    <button
                      type="button"
                      onClick={() => filesInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
                    >
                      Choose Files
                    </button>
                    <button
                      type="button"
                      onClick={() => folderInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
                    >
                      Choose Folder
                    </button>
                  </div>

                  <p className="text-[10px] text-gray-500 font-mono mt-3">
                    Supports PNG, JPG, JPEG, WEBP, GIF
                  </p>
                </div>
              </div>
            </div>

            {/* Image Previews */}
            {files.length > 0 && (
              <div className="flex-1 flex flex-col">
                <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-2">
                  Queued Files ({files.length})
                </label>
                <div className="border border-white/5 rounded-xl bg-white/2 p-3 max-h-[160px] overflow-y-auto">
                  <div className="grid grid-cols-4 gap-2">
                    {files.map((file, idx) => (
                      <div
                        key={idx}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-white/5 bg-cyber-dark/40"
                      >
                        <img
                          src={file.preview}
                          alt="preview"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="p-1 rounded-md bg-cyber-pink text-white hover:scale-105 transition-all"
                            title="Remove file"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 glass-button"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || files.length === 0}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyber-blue to-cyber-purple hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-cyber-blue/10"
              >
                Upload Album
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
