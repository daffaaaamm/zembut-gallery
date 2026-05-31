import React, { useRef, useState } from 'react';
import { useGalleryStore } from '../store/useGalleryStore';
import { API_URL } from '../utils/api';
import { 
  Image as ImageIcon, 
  Heart, 
  Folder, 
  Plus, 
  Upload,
  Sparkles,
  FolderPlus,
  Menu
} from 'lucide-react';

export default function Sidebar() {
  const fileInputRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const {
    activeTab,
    setActiveTab,
    albums,
    activeAlbumId,
    setActiveAlbumId,
    setIsCreateAlbumModalOpen,
    setIsUploadAlbumModalOpen,
    addPhotos,
    setAlbumParentIdContext
  } = useGalleryStore();

  const rootAlbums = albums.filter((album) => !album.parentId);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const activeAlbum = activeAlbumId ? albums.find((a) => a.id === activeAlbumId) : null;

    const formData = new FormData();
    if (activeAlbum) {
      formData.append('albumName', activeAlbum.name);
    }
    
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
        // Associate files with active album in store if viewing one
        const updatedFiles = data.files.map((file) => ({
          ...file,
          albums: activeAlbumId ? [activeAlbumId] : [],
        }));
        addPhotos(updatedFiles);

        // If not inside an active album, switch view to the all photos tab
        if (!activeAlbumId) {
          setActiveTab('gallery');
        }
      }
    } catch (err) {
      console.error("Failed to upload files to backend:", err);
    }

    e.target.value = null; // reset
  };

  return (
    <div 
      className={`glass-panel border-r border-white/5 flex flex-col h-screen sticky top-0 py-8 z-20 flex-shrink-0 transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20 px-3 items-center' : 'w-72 px-5'
      }`}
    >
      {/* Brand Logo & Toggle */}
      <div className={`flex ${isCollapsed ? 'flex-col items-center gap-4' : 'items-center justify-between'} px-2 mb-8 select-none w-full`}>
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyber-blue via-cyber-purple to-cyber-pink p-[1px] flex-shrink-0">
                <div className="w-full h-full rounded-xl bg-cyber-dark flex items-center justify-center">
                  <Sparkles size={20} className="text-cyber-blue animate-pulse" />
                </div>
              </div>
              <div className="text-left">
                <h1 className="text-lg font-bold font-display tracking-wider text-white leading-none">ZEMBUT</h1>
                <span className="text-[10px] text-cyber-blue font-mono tracking-widest">GALLERY</span>
              </div>
            </div>
            <button
              onClick={() => setIsCollapsed(true)}
              title="Collapse Sidebar"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Menu size={18} />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsCollapsed(false)}
              title="Expand Sidebar"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyber-blue via-cyber-purple to-cyber-pink p-[1px] flex-shrink-0">
              <div className="w-full h-full rounded-xl bg-cyber-dark flex items-center justify-center">
                <Sparkles size={20} className="text-cyber-blue animate-pulse" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Tabs */}
      <div className="space-y-1 mb-8 w-full">
        {/* Albums Tab (First) */}
        <button
          onClick={() => setActiveTab('albums')}
          title="Albums"
          className={`w-full flex items-center ${isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'} rounded-xl text-sm font-medium transition-all duration-300 ${
            activeTab === 'albums' && !activeAlbumId
              ? 'bg-cyber-purple/15 text-cyber-purple border border-cyber-purple/20'
              : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Folder size={18} className="flex-shrink-0" />
          {!isCollapsed && <span>Albums</span>}
        </button>

        {/* Favorites Tab (Second) */}
        <button
          onClick={() => setActiveTab('favorites')}
          title="Favorites"
          className={`w-full flex items-center ${isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'} rounded-xl text-sm font-medium transition-all duration-300 ${
            activeTab === 'favorites'
              ? 'bg-cyber-pink/15 text-cyber-pink border border-cyber-pink/20'
              : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Heart size={18} className="flex-shrink-0" />
          {!isCollapsed && <span>Favorites</span>}
        </button>

        {/* All Photos Tab (Third) */}
        <button
          onClick={() => setActiveTab('gallery')}
          title="All Photos"
          className={`w-full flex items-center ${isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'} rounded-xl text-sm font-medium transition-all duration-300 ${
            activeTab === 'gallery' && !activeAlbumId
              ? 'bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20'
              : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <ImageIcon size={18} className="flex-shrink-0" />
          {!isCollapsed && <span>All Photos</span>}
        </button>
      </div>

      {/* Quick Albums List */}
      <div className="flex-1 overflow-y-auto mb-6 pr-1 w-full">
        {!isCollapsed ? (
          <div className="flex items-center justify-between px-2 mb-3">
            <span className="text-xs font-semibold text-gray-500 tracking-wider uppercase font-display">My Albums</span>
            <button 
              onClick={() => {
                setAlbumParentIdContext(null);
                setIsCreateAlbumModalOpen(true);
              }}
              className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>
        ) : (
          <div className="flex justify-center mb-3">
            <button 
              onClick={() => {
                setAlbumParentIdContext(null);
                setIsCreateAlbumModalOpen(true);
              }}
              title="Create Album"
              className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>
        )}

        {rootAlbums.length === 0 ? (
          !isCollapsed && <p className="text-xs text-gray-500 italic px-2 py-1">No albums created yet.</p>
        ) : (
          <div className="space-y-1 w-full">
            {rootAlbums.map((album) => (
              <button
                key={album.id}
                onClick={() => {
                  setAlbumParentIdContext(null);
                  setActiveAlbumId(album.id);
                }}
                title={album.name}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'px-4 py-2.5 gap-3'} rounded-lg text-xs font-medium transition-all duration-300 text-left truncate ${
                  activeAlbumId === album.id
                    ? 'bg-cyber-purple/15 text-cyber-purple border border-cyber-purple/25'
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-cyber-purple flex-shrink-0" />
                {!isCollapsed && <span className="truncate flex-1">{album.name}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Upload Action */}
      <div className={`pt-4 border-t border-white/5 ${isCollapsed ? 'space-y-3' : 'space-y-2'} w-full`}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={handleUploadClick}
              title="Upload Media"
              className="w-10 h-10 flex items-center justify-center bg-gradient-to-r from-cyber-blue to-cyber-purple text-white rounded-xl hover:opacity-90 hover:scale-105 active:scale-95 transition-all border border-white/10 cursor-pointer shadow-md shadow-cyber-blue/15"
            >
              <Upload size={16} />
            </button>
            <button
              onClick={() => setIsUploadAlbumModalOpen(true)}
              title="Upload Album"
              className="w-10 h-10 flex items-center justify-center glass-button text-gray-300 hover:text-white rounded-xl hover:scale-105 active:scale-95 transition-all border border-white/5 cursor-pointer"
            >
              <FolderPlus size={14} className="text-cyber-purple" />
            </button>
          </div>
        ) : (
          <>
            <button
              onClick={handleUploadClick}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyber-blue to-cyber-purple text-white py-3 px-4 rounded-xl text-sm font-semibold hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-cyber-blue/15 transition-all duration-300 border border-white/10 cursor-pointer"
            >
              <Upload size={16} />
              <span>Upload Media</span>
            </button>
            <button
              onClick={() => setIsUploadAlbumModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 glass-button text-gray-300 hover:text-white py-2.5 px-4 rounded-xl text-xs font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border border-white/5 cursor-pointer"
            >
              <FolderPlus size={14} className="text-cyber-purple" />
              <span>Upload Album</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
