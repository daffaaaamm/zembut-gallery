import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Folder, MoreVertical, Edit2, Trash2, Layers } from 'lucide-react';
import { useGalleryStore } from '../store/useGalleryStore';

export default function AlbumCard({ album, index }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const {
    photos,
    albums,
    setActiveAlbumId,
    deleteAlbum,
    setRenameTarget
  } = useGalleryStore();

  // Find sub-albums and photos belonging to this album
  const subAlbums = albums.filter((a) => a.parentId === album.id);
  const subAlbumCount = subAlbums.length;
  const albumPhotos = photos.filter((p) => p.albums.includes(album.id));
  const photoCount = albumPhotos.length;
  const totalCount = subAlbumCount + photoCount;
  const coverPhoto = photoCount > 0 ? albumPhotos[0] : null;

  // Contextual label based on contents
  let badgeLabel = 'items';
  if (subAlbumCount > 0 && photoCount === 0) {
    badgeLabel = subAlbumCount === 1 ? 'folder' : 'folders';
  } else if (photoCount > 0 && subAlbumCount === 0) {
    badgeLabel = photoCount === 1 ? 'file' : 'files';
  } else {
    badgeLabel = totalCount === 1 ? 'item' : 'items';
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
        delay: index * 0.05
      }
    }
  };

  const handleCardClick = () => {
    setActiveAlbumId(album.id);
  };

  const handleRenameClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    setRenameTarget({ type: 'album', id: album.id, name: album.name });
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    if (confirm(`Are you sure you want to delete the album "${album.name}"? Photos will not be deleted.`)) {
      deleteAlbum(album.id);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => {
        setIsHovered(false);
        setIsMenuOpen(false);
      }}
      onClick={handleCardClick}
      className="group cursor-pointer flex flex-col h-full rounded-2xl bg-cyber-gray/40 border border-white/5 overflow-hidden transition-all duration-300 hover:border-cyber-purple/20 hover:shadow-lg hover:shadow-cyber-purple/5"
    >
      {/* Cover / Stack Preview */}
      <div className="relative aspect-video w-full bg-cyber-dark overflow-hidden border-b border-white/5">
        {coverPhoto ? (
          <img
            src={coverPhoto.url}
            alt={album.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-cyber-gray via-cyber-dark to-cyber-purple/10 flex items-center justify-center text-cyber-purple/40">
            <Layers size={40} className="animate-pulse" />
          </div>
        )}

        {/* Absolute Item Count Badge */}
        <div className="absolute bottom-3 left-3 bg-cyber-dark/80 backdrop-blur-md border border-white/5 px-2.5 py-1 rounded-lg text-[10px] font-semibold font-mono text-gray-300 flex items-center gap-1.5 shadow-md">
          <Folder size={11} className="text-cyber-purple" />
          <span>{totalCount} {badgeLabel}</span>
        </div>

        {/* Action Dropdown Indicator */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1.5 rounded-lg bg-cyber-dark/85 backdrop-blur-sm border border-white/10 text-gray-300 hover:text-white transition-all shadow-md"
          >
            <MoreVertical size={13} />
          </button>

          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="absolute right-0 mt-1.5 w-36 rounded-xl border border-white/10 bg-cyber-gray/95 backdrop-blur-md p-1.5 shadow-xl shadow-cyber-dark/80 z-10"
            >
              <button
                onClick={handleRenameClick}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[11px] text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left"
              >
                <Edit2 size={12} />
                <span>Rename</span>
              </button>
              <div className="h-[1px] bg-white/5 my-1" />
              <button
                onClick={handleDeleteClick}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[11px] text-cyber-pink hover:bg-cyber-pink/5 transition-all text-left font-medium"
              >
                <Trash2 size={12} />
                <span>Delete Album</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Album Meta */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          <h3 className="text-sm font-semibold text-white group-hover:text-cyber-purple transition-colors truncate">
            {album.name}
          </h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            {album.description || 'No description.'}
          </p>
        </div>
        
        <span className="text-[10px] text-cyber-purple font-semibold font-mono tracking-wide uppercase mt-4 select-none group-hover:translate-x-1 transition-transform duration-300 inline-flex items-center gap-1">
          Open Album →
        </span>
      </div>
    </motion.div>
  );
}
