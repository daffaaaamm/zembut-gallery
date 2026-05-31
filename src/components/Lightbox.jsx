import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  Download, 
  Edit2, 
  Heart,
  Calendar,
  Layers,
  HardDrive
} from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';

export default function Lightbox({ filteredPhotos }) {
  const [showInfo, setShowInfo] = useState(true);

  const {
    lightboxIndex,
    setLightboxIndex,
    toggleFavorite,
    setRenameTarget
  } = useGalleryStore();

  const isOpen = lightboxIndex !== null && filteredPhotos.length > 0;
  const currentPhoto = isOpen ? filteredPhotos[lightboxIndex] : null;

  // Keyboard navigation listeners
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lightboxIndex, filteredPhotos]);

  if (!isOpen || !currentPhoto) return null;

  const handleClose = () => {
    setLightboxIndex(null);
  };

  const handleNext = () => {
    if (lightboxIndex < filteredPhotos.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    } else {
      setLightboxIndex(0); // wrap to start
    }
  };

  const handlePrev = () => {
    if (lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    } else {
      setLightboxIndex(filteredPhotos.length - 1); // wrap to end
    }
  };

  const handleFavoriteClick = () => {
    toggleFavorite(currentPhoto.id);
  };

  const handleRenameClick = () => {
    setRenameTarget({ type: 'photo', id: currentPhoto.id, name: currentPhoto.name });
  };

  const handleDownloadClick = () => {
    const link = document.createElement('a');
    link.href = currentPhoto.url;
    link.download = `${currentPhoto.name || 'photo'}.${currentPhoto.format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Human readable date formatting
  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex bg-cyber-dark/95 backdrop-blur-md overflow-hidden"
      >
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative h-full justify-between py-4 select-none">
          {/* Top Actions Nav */}
          <div className="flex items-center justify-between px-6 z-10">
            {/* Title / Counter */}
            <div className="text-left">
              <h2 className="text-sm font-semibold text-white truncate max-w-xs">{currentPhoto.name}</h2>
              <span className="text-[10px] text-gray-500 font-mono">
                {lightboxIndex + 1} of {filteredPhotos.length}
              </span>
            </div>

            {/* Quick Utility Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleFavoriteClick}
                className={`p-2 rounded-xl border transition-all duration-200 ${
                  currentPhoto.isFavorite
                    ? 'bg-cyber-pink/20 border-cyber-pink/35 text-cyber-pink shadow-lg shadow-cyber-pink/5'
                    : 'bg-white/5 border-white/5 hover:border-white/10 text-gray-300 hover:text-cyber-pink'
                }`}
                title="Favorite"
              >
                <Heart size={16} fill={currentPhoto.isFavorite ? 'currentColor' : 'none'} />
              </button>

              <button
                onClick={handleRenameClick}
                className="p-2 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 text-gray-300 hover:text-white transition-all"
                title="Rename File"
              >
                <Edit2 size={16} />
              </button>

              <button
                onClick={handleDownloadClick}
                className="p-2 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 text-gray-300 hover:text-cyber-blue transition-all"
                title="Download Asset"
              >
                <Download size={16} />
              </button>

              <button
                onClick={() => setShowInfo(!showInfo)}
                className={`p-2 rounded-xl border transition-all duration-200 ${
                  showInfo
                    ? 'bg-cyber-blue/20 border-cyber-blue/35 text-cyber-blue'
                    : 'bg-white/5 border-white/5 hover:border-white/10 text-gray-300 hover:text-white'
                }`}
                title="Toggle Information"
              >
                <Info size={16} />
              </button>

              {/* Close Lightbox */}
              <button
                onClick={handleClose}
                className="p-2 rounded-xl bg-cyber-pink/10 border border-cyber-pink/20 text-cyber-pink hover:bg-cyber-pink/25 hover:text-white transition-all ml-4"
                title="Close Viewer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Central Image Viewer Slider */}
          <div className="flex-1 flex items-center justify-between px-4 relative my-4">
            {/* Prev Trigger */}
            <button
              onClick={handlePrev}
              className="p-3.5 rounded-full bg-cyber-gray/70 border border-white/5 hover:border-cyber-blue/30 text-gray-300 hover:text-cyber-blue shadow-xl backdrop-blur-sm transition-all hover:scale-105 active:scale-95 z-10"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Immersive Image Display with Spring Scale Transition */}
            <div className="flex-1 h-full flex items-center justify-center max-w-[80vw] select-none">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentPhoto.id}
                  src={currentPhoto.url}
                  alt={currentPhoto.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                  className="max-w-full max-h-[75vh] rounded-2xl object-contain shadow-2xl shadow-black/80 border border-white/5"
                />
              </AnimatePresence>
            </div>

            {/* Next Trigger */}
            <button
              onClick={handleNext}
              className="p-3.5 rounded-full bg-cyber-gray/70 border border-white/5 hover:border-cyber-blue/30 text-gray-300 hover:text-cyber-blue shadow-xl backdrop-blur-sm transition-all hover:scale-105 active:scale-95 z-10"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Bottom Space / Meta (optional simple bar) */}
          <div className="text-center text-xs text-gray-500 font-mono">
            NEBULA VIEWER v1.0.4 • PRESS ESC TO EXIT
          </div>
        </div>

        {/* Metadata Details Sliding Panel */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 200 }}
              className="w-80 h-full border-l border-white/5 bg-cyber-gray/95 backdrop-blur-md p-6 flex flex-col gap-6 shadow-2xl z-20 flex-shrink-0"
            >
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide font-display">Asset Metadata</h3>
                <p className="text-[10px] text-gray-500 font-mono mt-1 uppercase">Properties & Info</p>
              </div>

              <div className="h-[1px] bg-white/5" />

              {/* Data Items */}
              <div className="space-y-5">
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-1">Asset Title</label>
                  <p className="text-xs font-semibold text-white break-words">{currentPhoto.name}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/10">
                    <HardDrive size={15} />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase block">Format & Size</label>
                    <p className="text-xs text-white mt-0.5">{currentPhoto.format} • {currentPhoto.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyber-purple/10 text-cyber-purple border border-cyber-purple/10">
                    <Calendar size={15} />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase block">Upload Timestamp</label>
                    <p className="text-xs text-white mt-0.5">{formatDate(currentPhoto.uploadDate)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyber-pink/10 text-cyber-pink border border-cyber-pink/10">
                    <Layers size={15} />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase block">Favorites Status</label>
                    <p className="text-xs text-white mt-0.5">{currentPhoto.isFavorite ? 'Starred Asset' : 'Standard File'}</p>
                  </div>
                </div>
              </div>

              <div className="h-[1px] bg-white/5 mt-auto" />

              {/* Action Banner */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-[11px] text-gray-400 font-sans leading-relaxed">
                Tip: Drag files directly onto the main gallery to upload them in bulk. Use the Spacebar / Arrow keys to slide between images.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
