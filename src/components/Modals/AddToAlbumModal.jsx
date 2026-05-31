import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderHeart, Plus } from 'lucide-react';
import { useGalleryStore } from '../../store/useGalleryStore';

export default function AddToAlbumModal({ isOpen, onClose, photoIds = [] }) {
  const { 
    albums, 
    addPhotosToAlbum,
    setIsCreateAlbumModalOpen
  } = useGalleryStore();

  if (!isOpen) return null;

  const handleAlbumSelect = (albumId) => {
    addPhotosToAlbum(albumId, photoIds);
    onClose();
  };

  const handleCreateNewAlbum = () => {
    onClose();
    setIsCreateAlbumModalOpen(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-cyber-dark/80 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative w-full max-w-sm glass-panel glass-panel-glow rounded-2xl overflow-hidden p-6 z-10 flex flex-col max-h-[70vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-cyber-blue">
              <FolderHeart size={18} />
              <h3 className="text-base font-bold font-display text-white">Add to Album</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <p className="text-xs text-gray-400 mb-4 font-sans">
            Add {photoIds.length} item{photoIds.length > 1 ? 's' : ''} to an album.
          </p>

          {/* Albums List */}
          <div className="flex-1 overflow-y-auto space-y-2 mb-4 max-h-[300px]">
            {albums.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-white/5 rounded-xl">
                <p className="text-xs text-gray-500 italic mb-3">No albums found.</p>
                <button
                  type="button"
                  onClick={handleCreateNewAlbum}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-semibold text-cyber-blue bg-cyber-blue/10 border border-cyber-blue/15 hover:bg-cyber-blue/20 transition-all"
                >
                  <Plus size={12} />
                  <span>Create Album</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {albums.map((album) => (
                  <button
                    key={album.id}
                    onClick={() => handleAlbumSelect(album.id)}
                    className="w-full flex items-center justify-between p-3 rounded-xl border border-white/5 bg-white/2 hover:bg-white/5 hover:border-cyber-blue/25 text-left text-xs font-semibold text-white transition-all duration-200"
                  >
                    <span>{album.name}</span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      Assign
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            {albums.length > 0 && (
              <button
                type="button"
                onClick={handleCreateNewAlbum}
                className="flex items-center gap-1.5 text-xs text-cyber-blue hover:text-white transition-colors font-semibold"
              >
                <Plus size={14} />
                <span>New Album</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 glass-button"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
