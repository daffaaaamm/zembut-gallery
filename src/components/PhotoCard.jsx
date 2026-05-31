import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, MoreVertical, Edit2, Download, Trash2, FolderPlus, Eye } from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';

export default function PhotoCard({ photo, index, onOpenLightbox, onOpenAddPhotoToAlbum }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const {
    selectedPhotoIds,
    toggleSelectPhoto,
    toggleFavorite,
    deletePhotos,
    setRenameTarget
  } = useGalleryStore();

  const isSelected = selectedPhotoIds.includes(photo.id);
  const dragFileRef = useRef(null);

  // Animations configuration
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
        delay: index * 0.05 // Stagger effect
      }
    }
  };

  const handleSelectClick = (e) => {
    e.stopPropagation();
    toggleSelectPhoto(photo.id);
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toggleFavorite(photo.id);
  };

  const handleRenameClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    setRenameTarget({ type: 'photo', id: photo.id, name: photo.name });
  };

  const handleDownloadClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    const link = document.createElement('a');
    link.href = photo.url;
    link.download = `${photo.name || 'photo'}.${photo.format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    deletePhotos(photo.id);
  };

  const handleAddToAlbumClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    onOpenAddPhotoToAlbum(photo.id);
  };

  const handleMouseDown = () => {
    // Start pre-fetching the image file as a Blob/File
    if (!dragFileRef.current) {
      fetch(photo.url)
        .then(res => res.blob())
        .then(blob => {
          const mimeMap = {
            'PNG': 'image/png',
            'JPG': 'image/jpeg',
            'JPEG': 'image/jpeg',
            'WEBP': 'image/webp',
            'GIF': 'image/gif'
          };
          const mimeType = mimeMap[photo.format.toUpperCase()] || 'image/jpeg';
          const fileName = `${photo.name || 'photo'}.${photo.format.toLowerCase()}`;
          dragFileRef.current = new File([blob], fileName, { type: mimeType });
        })
        .catch(err => console.error("Failed to pre-fetch image for drag:", err));
    }
  };

  const handleDragStart = (e) => {
    // Generate absolute URL for the download
    const absoluteUrl = photo.url.startsWith('http') 
      ? photo.url 
      : `${window.location.origin}${photo.url}`;
    
    // Map format to MIME type
    const mimeMap = {
      'PNG': 'image/png',
      'JPG': 'image/jpeg',
      'JPEG': 'image/jpeg',
      'WEBP': 'image/webp',
      'GIF': 'image/gif'
    };
    const mimeType = mimeMap[photo.format.toUpperCase()] || 'image/jpeg';
    
    // Format: MIME:filename.ext:absolute-url
    const fileName = `${photo.name || 'photo'}.${photo.format.toLowerCase()}`;
    const downloadData = `${mimeType}:${fileName}:${absoluteUrl}`;
    
    // 1. Set Chromium DownloadURL (for dragging to desktop/File Explorer)
    e.dataTransfer.setData('DownloadURL', downloadData);
    
    // 2. Set URI list and plain text (for general browser drop inputs)
    e.dataTransfer.setData('text/uri-list', absoluteUrl);
    e.dataTransfer.setData('text/plain', absoluteUrl);
    
    // 3. Set HTML img tag (widely supported by rich editors like Google Docs, Slack, etc.)
    e.dataTransfer.setData('text/html', `<img src="${absoluteUrl}" alt="${fileName}" />`);
    
    // 4. Add the actual File object if pre-fetched on mousedown (for ChatGPT / file drop targets)
    if (dragFileRef.current) {
      try {
        e.dataTransfer.items.add(dragFileRef.current);
      } catch (err) {
        console.error("Failed to add file to dataTransfer items:", err);
      }
    }
    
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleDragEnd = () => {
    // Clear ref to free memory after drag completes
    dragFileRef.current = null;
  };

  return (
    <motion.div
      layout // Animates grid sorting / reflow smoothly (FLIP technique)
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      draggable="true"
      onMouseDown={handleMouseDown}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileHover={{ 
        y: -6, 
        scale: isSelected ? 0.96 : 1.02, // Selected card stays slightly scaled down to signify active mode
        transition: { duration: 0.25, ease: 'easeOut' } 
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => {
        setIsHovered(false);
        setIsMenuOpen(false);
      }}
      onClick={(e) => {
        // If clicking on the card itself, open lightbox
        onOpenLightbox();
      }}
      className={`relative rounded-2xl overflow-hidden cursor-zoom-in aspect-square transition-shadow duration-300 ${
        isSelected 
          ? 'ring-2 ring-cyber-blue shadow-lg shadow-cyber-blue/20 scale-[0.95]' 
          : 'shadow-md border border-white/5 shadow-cyber-dark/30 hover:shadow-cyber-blue/10'
      }`}
    >
      {/* Background Image */}
      <img
        src={photo.url}
        alt={photo.name}
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Glassmorphic Overlay on Hover or if Selected */}
      <div 
        className={`absolute inset-0 bg-gradient-to-t from-cyber-dark/85 via-transparent to-cyber-dark/40 transition-opacity duration-300 flex flex-col justify-between p-3 ${
          isHovered || isSelected || isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Top bar: Selection Checkbox & Actions Button */}
        <div className="flex items-center justify-between pointer-events-auto">
          {/* Checkmark Checkbox Badge */}
          <button
            onClick={handleSelectClick}
            className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all duration-200 ${
              isSelected
                ? 'bg-cyber-blue border-cyber-blue text-white shadow-md shadow-cyber-blue/30 scale-100'
                : 'bg-cyber-dark/60 border-white/20 hover:border-cyber-blue text-transparent hover:text-white/40'
            }`}
          >
            {/* Pop animation for checkmark badge */}
            <motion.span
              animate={isSelected ? { scale: [0, 1.2, 1] } : { scale: 0 }}
              transition={{ type: 'spring', damping: 10, stiffness: 200 }}
              className="text-xs font-bold font-sans"
            >
              ✓
            </motion.span>
          </button>

          {/* Quick Actions Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1.5 rounded-lg bg-cyber-dark/60 border border-white/5 hover:border-white/20 hover:bg-cyber-dark/80 text-gray-300 hover:text-white transition-all"
            >
              <MoreVertical size={14} />
            </button>

            {/* Dropdown Menu - Framer Motion Transition */}
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="absolute right-0 mt-1.5 w-44 rounded-xl border border-white/10 bg-cyber-gray/95 backdrop-blur-md p-1.5 shadow-xl shadow-cyber-dark/60 z-10"
              >
                <button
                  onClick={handleRenameClick}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left"
                >
                  <Edit2 size={13} />
                  <span>Rename</span>
                </button>
                <button
                  onClick={handleAddToAlbumClick}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left"
                >
                  <FolderPlus size={13} />
                  <span>Add to Album</span>
                </button>
                <button
                  onClick={handleDownloadClick}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left"
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
                <div className="h-[1px] bg-white/5 my-1" />
                <button
                  onClick={handleDeleteClick}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-cyber-pink hover:bg-cyber-pink/5 transition-all text-left font-medium"
                >
                  <Trash2 size={13} />
                  <span>Delete Asset</span>
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Bottom bar: Title & Quick Hover Toggle Favorite */}
        <div className="flex items-end justify-between pointer-events-auto mt-auto">
          <div className="max-w-[80%]">
            <h4 className="text-xs font-semibold text-white truncate drop-shadow">{photo.name}</h4>
            <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">{photo.format} • {photo.size}</p>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick Preview Icon */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenLightbox();
              }}
              className="p-1.5 rounded-lg bg-cyber-dark/50 hover:bg-cyber-dark/80 text-gray-300 hover:text-white border border-transparent hover:border-white/10 transition-all"
              title="Full Preview"
            >
              <Eye size={13} />
            </button>

            {/* Favorite Heart Toggle */}
            <button
              onClick={handleFavoriteClick}
              className={`p-1.5 rounded-lg border transition-all duration-200 ${
                photo.isFavorite
                  ? 'bg-cyber-pink/20 border-cyber-pink/35 text-cyber-pink'
                  : 'bg-cyber-dark/50 border-transparent hover:border-white/10 text-gray-300 hover:text-cyber-pink'
              }`}
            >
              <Heart size={13} fill={photo.isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Selected Indicator for Non-Hover view */}
      {isSelected && !isHovered && !isMenuOpen && (
        <div className="absolute top-3 left-3 w-6 h-6 rounded-lg bg-cyber-blue flex items-center justify-center text-white border border-cyber-blue shadow-md shadow-cyber-blue/30 pointer-events-none">
          <span className="text-xs font-bold font-sans">✓</span>
        </div>
      )}
    </motion.div>
  );
}
