import React, { useState } from 'react';
import { useGalleryStore } from './store/useGalleryStore';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import PhotoCard from './components/PhotoCard';
import AlbumCard from './components/AlbumCard';
import Lightbox from './components/Lightbox';
import RenameModal from './components/Modals/RenameModal';
import CreateAlbumModal from './components/Modals/CreateAlbumModal';
import UploadAlbumModal from './components/Modals/UploadAlbumModal';
import AddToAlbumModal from './components/Modals/AddToAlbumModal';
import DropzoneOverlay from './components/DropzoneOverlay';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  ChevronLeft, 
  Trash2, 
  PenLine, 
  FolderOpen,
  Image as ImageIcon,
  Heart,
  Layers,
  Plus,
  FolderPlus
} from 'lucide-react';

export default function App() {
  const {
    photos,
    albums,
    activeTab,
    activeAlbumId,
    setActiveAlbumId,
    setActiveTab,
    searchQuery,
    selectedPhotoIds,
    setLightboxIndex,
    setRenameTarget,
    deleteAlbum,
    setIsCreateAlbumModalOpen,
    setIsUploadAlbumModalOpen,
    setAlbumParentIdContext
  } = useGalleryStore();

  // Handle breadcrumbs and hierarchical back navigation
  const getBreadcrumbs = () => {
    const list = [];
    let current = activeAlbumId ? albums.find((a) => a.id === activeAlbumId) : null;
    while (current) {
      list.unshift(current);
      current = current.parentId ? albums.find((a) => a.id === current.parentId) : null;
    }
    return list;
  };

  const handleBack = () => {
    if (activeAlbum && activeAlbum.parentId) {
      setActiveAlbumId(activeAlbum.parentId);
    } else {
      setActiveAlbumId(null);
      setActiveTab('albums');
    }
  };

  // Modal State for adding photo(s) to album
  const [isAddToAlbumOpen, setIsAddToAlbumOpen] = useState(false);
  const [addToAlbumPhotoIds, setAddToAlbumPhotoIds] = useState([]);

  // Find active album if set
  const activeAlbum = activeAlbumId ? albums.find((a) => a.id === activeAlbumId) : null;

  // Filter photos based on active view and search query
  const filteredPhotos = photos.filter((photo) => {
    // 1. Tab / Album Check
    if (activeAlbumId) {
      if (!photo.albums.includes(activeAlbumId)) return false;
    } else if (activeTab === 'favorites') {
      if (!photo.isFavorite) return false;
    }

    // 2. Search Query Check
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const nameMatch = photo.name.toLowerCase().includes(query);
      const formatMatch = photo.format.toLowerCase().includes(query);
      return nameMatch || formatMatch;
    }

    return true;
  });

  // Filtered albums list (only root-level albums are shown on the main collections page)
  const filteredAlbums = albums.filter((album) => {
    if (album.parentId) return false;

    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const nameMatch = album.name.toLowerCase().includes(query);
      const descMatch = album.description.toLowerCase().includes(query);
      return nameMatch || descMatch;
    }
    return true;
  });

  // Open album selection modal for a single photo
  const handleOpenAddPhotoToAlbum = (photoId) => {
    setAddToAlbumPhotoIds([photoId]);
    setIsAddToAlbumOpen(true);
  };

  // Open album selection modal for all selected photos
  const handleOpenAddSelectedToAlbum = () => {
    setAddToAlbumPhotoIds(selectedPhotoIds);
    setIsAddToAlbumOpen(true);
  };

  const handleRemoveAlbum = () => {
    if (activeAlbumId) {
      deleteAlbum(activeAlbumId);
    }
  };

  const handleRenameAlbum = () => {
    if (activeAlbum) {
      setRenameTarget({ type: 'album', id: activeAlbum.id, name: activeAlbum.name });
    }
  };

  // Framer Motion grid stagger animations
  const gridVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  return (
    <DropzoneOverlay>
      <div className="flex bg-cyber-dark min-h-screen text-gray-200">
        {/* Sidebar Navigation */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
          {/* Header/Navbar */}
          <Navbar 
            filteredPhotos={filteredPhotos} 
            onOpenAddPhotosToAlbum={handleOpenAddSelectedToAlbum} 
          />

          {/* Interactive Layout Views */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
            
            {/* 1. VIEWING A SPECIFIC ALBUM DETAILS AREA */}
            {activeAlbumId && activeAlbum && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-6 rounded-2xl glass-panel glass-panel-glow flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={handleBack}
                      className="p-2 rounded-xl bg-white/5 border border-white/5 hover:border-cyber-purple/30 text-gray-400 hover:text-cyber-purple transition-all mt-1 cursor-pointer"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <div className="text-left">
                      {/* Breadcrumbs */}
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono flex-wrap">
                        <button 
                          onClick={() => {
                            setAlbumParentIdContext(null);
                            setActiveAlbumId(null);
                            setActiveTab('albums');
                          }}
                          className="hover:text-cyber-purple transition-colors cursor-pointer"
                        >
                          Collections
                        </button>
                        {getBreadcrumbs().map((crumb, index) => {
                          const isLast = index === getBreadcrumbs().length - 1;
                          return (
                            <React.Fragment key={crumb.id}>
                              <span>/</span>
                              {isLast ? (
                                <span className="text-cyber-purple font-semibold">{crumb.name}</span>
                              ) : (
                                <button
                                  onClick={() => setActiveAlbumId(crumb.id)}
                                  className="hover:text-cyber-purple transition-colors cursor-pointer"
                                >
                                  {crumb.name}
                                </button>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                      <h2 className="text-2xl font-bold font-display text-white mt-2">{activeAlbum.name}</h2>
                      {activeAlbum.description && (
                        <p className="text-sm text-gray-400 mt-1 max-w-xl">{activeAlbum.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <button
                      onClick={handleRenameAlbum}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-white/3 border border-white/5 hover:border-white/10 transition-all cursor-pointer"
                    >
                      <PenLine size={14} />
                      <span>Rename Album</span>
                    </button>
                    <button
                      onClick={handleRemoveAlbum}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-cyber-pink hover:text-white bg-cyber-pink/5 hover:bg-cyber-pink/80 border border-cyber-pink/15 hover:border-transparent transition-all cursor-pointer"
                    >
                      <Trash2 size={14} />
                      <span>Delete Album</span>
                    </button>
                  </div>
                </motion.div>

                {/* Sub-albums Section inside Album View */}
                <div className="mb-8 text-left">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider font-mono">
                        Sub-Collections ({albums.filter(a => a.parentId === activeAlbumId).length})
                      </h3>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">Nested albums inside {activeAlbum.name}</p>
                    </div>
                    
                    {/* Sub-album Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setAlbumParentIdContext(activeAlbumId);
                          setIsCreateAlbumModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer"
                      >
                        <Plus size={13} className="text-cyber-purple" />
                        <span>New Sub-Album</span>
                      </button>
                      <button
                        onClick={() => {
                          setAlbumParentIdContext(activeAlbumId);
                          setIsUploadAlbumModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer"
                      >
                        <FolderPlus size={13} className="text-cyber-blue" />
                        <span>Upload Sub-Album</span>
                      </button>
                    </div>
                  </div>

                  {albums.filter(a => a.parentId === activeAlbumId).length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                      {albums
                        .filter(a => a.parentId === activeAlbumId)
                        .map((subAlbum, idx) => (
                          <AlbumCard key={subAlbum.id} album={subAlbum} index={idx} />
                        ))}
                    </div>
                  ) : null}
                </div>
              </>
            )}

            {/* 2. SECTION TITLE BAR (for non-album views) */}
            {!activeAlbumId && (
              <div className="flex items-center justify-between mb-6 text-left">
                <div>
                  <h2 className="text-xl font-bold font-display text-white flex items-center gap-2.5">
                    {activeTab === 'gallery' && (
                      <>
                        <ImageIcon size={20} className="text-cyber-blue" />
                        <span>All Media Assets</span>
                      </>
                    )}
                    {activeTab === 'favorites' && (
                      <>
                        <Heart size={20} className="text-cyber-pink" fill="currentColor" />
                        <span>Favorites</span>
                      </>
                    )}
                    {activeTab === 'albums' && (
                      <>
                        <Layers size={20} className="text-cyber-purple" />
                        <span>Collections</span>
                      </>
                    )}
                  </h2>
                  <p className="text-xs text-gray-500 font-mono mt-1">
                    {activeTab === 'gallery' && `TOTAL ARCHIVE: ${photos.length} FILE${photos.length !== 1 ? 'S' : ''}`}
                    {activeTab === 'favorites' && `STARRED FILES: ${filteredPhotos.length}`}
                    {activeTab === 'albums' && `ACTIVE ALBUMS: ${filteredAlbums.length}`}
                  </p>
                </div>
              </div>
            )}

            {/* 3. CONDITIONAL GRID VIEWS */}
            <AnimatePresence mode="wait">
              {activeTab === 'albums' && !activeAlbumId ? (
                /* Albums Grid View */
                filteredAlbums.length === 0 ? (
                  <motion.div
                    key="empty-albums"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-[50vh] flex flex-col items-center justify-center border border-dashed border-white/5 rounded-3xl bg-cyber-gray/10"
                  >
                    <div className="p-4 bg-cyber-purple/5 border border-cyber-purple/10 text-cyber-purple rounded-2xl mb-4">
                      <Layers size={36} className="animate-pulse" />
                    </div>
                    <h3 className="text-lg font-bold font-display text-white mb-1">No collections found</h3>
                    <p className="text-xs text-gray-500 max-w-xs text-center leading-relaxed">
                      {searchQuery ? "No albums match your search query." : "Create custom albums to organize your futuristic UI kits and digital works."}
                    </p>
                    {!searchQuery && (
                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={() => setIsCreateAlbumModalOpen(true)}
                          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyber-purple to-cyber-pink hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-md shadow-cyber-purple/15 border border-white/10"
                        >
                          Create Album
                        </button>
                        <button
                          onClick={() => setIsUploadAlbumModalOpen(true)}
                          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 glass-button hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer border border-white/5"
                        >
                          Upload Album
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="albums-grid"
                    variants={gridVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {filteredAlbums.map((album, idx) => (
                      <AlbumCard key={album.id} album={album} index={idx} />
                    ))}
                  </motion.div>
                )
              ) : (
                /* Photos Grid View (Gallery, Favorites, or Album contents) */
                filteredPhotos.length === 0 ? (
                  <motion.div
                    key="empty-photos"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-[50vh] flex flex-col items-center justify-center border border-dashed border-white/5 rounded-3xl bg-cyber-gray/10"
                  >
                    <div className="p-4 bg-cyber-blue/5 border border-cyber-blue/10 text-cyber-blue rounded-2xl mb-4">
                      <Sparkles size={36} className="animate-pulse" />
                    </div>
                    <h3 className="text-lg font-bold font-display text-white mb-1">
                      {searchQuery ? "No matching assets" : "Your cyber library is empty"}
                    </h3>
                    <p className="text-xs text-gray-500 max-w-xs text-center leading-relaxed mb-4">
                      {searchQuery 
                        ? "Try adjusting search terms or browsing folders." 
                        : activeTab === 'favorites' 
                        ? "Click the heart button on photo cards to store your favorites here."
                        : "Drag and drop images anywhere on this page to quickly upload them."}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="photos-grid"
                    variants={gridVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                  >
                    {filteredPhotos.map((photo, idx) => (
                      <PhotoCard
                        key={photo.id}
                        photo={photo}
                        index={idx}
                        onOpenLightbox={() => setLightboxIndex(idx)}
                        onOpenAddPhotoToAlbum={handleOpenAddPhotoToAlbum}
                      />
                    ))}
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Global Modals / Panels */}
      <Lightbox filteredPhotos={filteredPhotos} />
      <RenameModal />
      <CreateAlbumModal />
      <UploadAlbumModal />
      <AddToAlbumModal 
        isOpen={isAddToAlbumOpen} 
        onClose={() => setIsAddToAlbumOpen(false)} 
        photoIds={addToAlbumPhotoIds} 
      />
    </DropzoneOverlay>
  );
}
