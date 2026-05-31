import React from 'react';
import { useGalleryStore } from '../store/useGalleryStore';
import { 
  Search, 
  Trash2, 
  Download, 
  Heart, 
  FolderPlus, 
  X,
  CheckSquare,
  Square,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar({ filteredPhotos, onOpenAddPhotosToAlbum }) {
  const {
    searchQuery,
    setSearchQuery,
    selectedPhotoIds,
    clearSelection,
    selectAllPhotos,
    deletePhotos,
    photos,
    toggleFavorite,
    setIsCreateAlbumModalOpen
  } = useGalleryStore();

  const isSelectionActive = selectedPhotoIds.length > 0;
  const allSelected = filteredPhotos.length > 0 && 
    filteredPhotos.every(p => selectedPhotoIds.includes(p.id));

  // Batch delete
  const handleBatchDelete = () => {
    deletePhotos(selectedPhotoIds);
    clearSelection();
  };

  // Batch favorite
  const handleBatchFavorite = () => {
    selectedPhotoIds.forEach(id => {
      const photo = photos.find(p => p.id === id);
      // Toggle favorite state
      if (photo) {
        toggleFavorite(id);
      }
    });
    clearSelection();
  };

  // Batch download
  const handleBatchDownload = () => {
    selectedPhotoIds.forEach(id => {
      const photo = photos.find(p => p.id === id);
      if (photo) {
        // Trigger a download
        const link = document.createElement('a');
        link.href = photo.url;
        link.download = `${photo.name || 'photo'}.${photo.format.toLowerCase()}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  };

  return (
    <div className="h-20 w-full flex items-center justify-between px-6 border-b border-white/5 sticky top-0 bg-cyber-dark/40 backdrop-blur-md z-30">
      <AnimatePresence mode="wait">
        {!isSelectionActive ? (
          /* Search Mode Navbar */
          <motion.div
            key="search-mode"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-4 w-full"
          >
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                placeholder="Search cyber assets, albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm text-white glass-input font-medium font-sans"
              />
            </div>

            {/* Quick Status Mock */}
            <div className="hidden sm:flex items-center gap-3 ml-auto">
              <span className="text-xs text-gray-500 font-mono">STATUS: ACTIVE</span>
              <div className="w-2.5 h-2.5 rounded-full bg-cyber-blue shadow-lg shadow-cyber-blue/50 animate-pulse" />
            </div>
          </motion.div>
        ) : (
          /* Batch Selection Mode Navbar */
          <motion.div
            key="selection-mode"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full flex items-center justify-between bg-gradient-to-r from-cyber-blue/10 via-cyber-purple/10 to-cyber-pink/10 border border-cyber-blue/25 rounded-2xl px-5 py-2.5 shadow-lg shadow-cyber-blue/5"
          >
            <div className="flex items-center gap-4">
              {/* Close Button to Clear Selection */}
              <button
                onClick={clearSelection}
                className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X size={18} />
              </button>

              <span className="text-sm font-semibold text-white font-display">
                {selectedPhotoIds.length} file{selectedPhotoIds.length > 1 ? 's' : ''} selected
              </span>

              {/* Select All Checkbox */}
              <button
                onClick={() => selectAllPhotos(filteredPhotos)}
                className="flex items-center gap-2 pl-3 border-l border-white/10 text-xs font-semibold text-gray-300 hover:text-cyber-blue transition-colors"
              >
                {allSelected ? (
                  <CheckSquare size={16} className="text-cyber-blue" />
                ) : (
                  <Square size={16} />
                )}
                <span>Select All</span>
              </button>
            </div>

            {/* Batch Actions */}
            <div className="flex items-center gap-2">
              {/* Add to Album */}
              <button
                onClick={onOpenAddPhotosToAlbum}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 transition-all"
                title="Add to Album"
              >
                <FolderPlus size={15} />
                <span className="hidden md:inline">Add to Album</span>
              </button>

              {/* Toggle Favorite */}
              <button
                onClick={handleBatchFavorite}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-cyber-pink hover:bg-cyber-pink/5 border border-transparent hover:border-cyber-pink/10 transition-all"
                title="Favorite Selected"
              >
                <Heart size={15} />
                <span className="hidden md:inline">Favorite</span>
              </button>

              {/* Download Selected */}
              <button
                onClick={handleBatchDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-cyber-blue hover:bg-cyber-blue/5 border border-transparent hover:border-cyber-blue/10 transition-all"
                title="Download Selected"
              >
                <Download size={15} />
                <span className="hidden md:inline">Download</span>
              </button>

              {/* Delete Selected */}
              <button
                onClick={handleBatchDelete}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-cyber-pink hover:bg-cyber-pink/10 border border-transparent hover:border-cyber-pink/20 transition-all ml-2"
                title="Delete Selected"
              >
                <Trash2 size={15} />
                <span className="hidden md:inline">Delete</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
