import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderPlus, Folder } from 'lucide-react';
import { useGalleryStore } from '../../store/useGalleryStore';

export default function CreateAlbumModal() {
  const { 
    isCreateAlbumModalOpen, 
    setIsCreateAlbumModalOpen, 
    photos, 
    createAlbum,
    albumParentIdContext,
    albums
  } = useGalleryStore();

  const parentAlbum = albumParentIdContext ? albums.find(a => a.id === albumParentIdContext) : null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState([]);

  if (!isCreateAlbumModalOpen) return null;

  const handleClose = () => {
    setName('');
    setDescription('');
    setSelectedPhotos([]);
    setIsCreateAlbumModalOpen(false);
  };

  const handlePhotoToggle = (id) => {
    setSelectedPhotos((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    createAlbum(name.trim(), description.trim(), selectedPhotos);
    handleClose();
  };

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
          className="relative w-full max-w-lg glass-panel glass-panel-glow rounded-2xl overflow-hidden p-6 z-10 flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-cyber-purple">
              <FolderPlus size={18} />
              <h3 className="text-base font-bold font-display text-white">
                {parentAlbum ? `Create Sub-Album in ${parentAlbum.name}` : 'Create New Album'}
              </h3>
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
                placeholder="E.g., Cinematic Shaders, Retro Assets..."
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
                placeholder="A brief description of this album..."
              />
            </div>

            {/* Select Photos Grid */}
            <div className="flex-1 flex flex-col min-h-[160px]">
              <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-2">
                Associate Assets ({selectedPhotos.length} selected)
              </label>
              
              {photos.length === 0 ? (
                <div className="flex-1 flex items-center justify-center border border-white/5 rounded-xl bg-white/2">
                  <p className="text-xs text-gray-500 italic">No photos found. Upload some first.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto border border-white/5 rounded-xl bg-white/2 p-3 max-h-[220px]">
                  <div className="grid grid-cols-4 gap-2">
                    {photos.map((photo) => {
                      const isSelected = selectedPhotos.includes(photo.id);
                      return (
                        <div
                          key={photo.id}
                          onClick={() => handlePhotoToggle(photo.id)}
                          className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border transition-all duration-200 ${
                            isSelected
                              ? 'border-cyber-purple ring-1 ring-cyber-purple'
                              : 'border-transparent hover:border-white/20'
                          }`}
                        >
                          <img
                            src={photo.url}
                            alt={photo.name}
                            className={`w-full h-full object-cover select-none pointer-events-none transition-transform duration-300 ${
                              isSelected ? 'scale-90 opacity-90' : 'scale-100 opacity-60'
                            }`}
                          />
                          {isSelected && (
                            <div className="absolute top-1 right-1 w-4 h-4 rounded-md bg-cyber-purple text-white flex items-center justify-center text-[10px] font-bold">
                              ✓
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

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
                disabled={!name.trim()}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyber-purple to-cyber-pink hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                Create Album
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
