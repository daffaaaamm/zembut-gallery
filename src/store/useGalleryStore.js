import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { API_URL } from '../utils/api';

export const useGalleryStore = create(
  persist(
    (set, get) => ({
  // Core Data
  photos: [
    {
      id: 'p1',
      url: '/images/neon-city.png',
      name: 'Neon City Grid',
      format: 'PNG',
      size: '1.8 MB',
      uploadDate: '2026-05-30T10:30:00.000Z',
      isFavorite: false,
      albums: ['a1'],
    },
    {
      id: 'p2',
      url: '/images/neural-network.png',
      name: 'AI Neural Network',
      format: 'PNG',
      size: '2.3 MB',
      uploadDate: '2026-05-29T14:15:00.000Z',
      isFavorite: true,
      albums: ['a1'],
    },
    {
      id: 'p3',
      url: '/images/cyber-landscape.png',
      name: 'Synthwave Cyber Landscape',
      format: 'PNG',
      size: '1.2 MB',
      uploadDate: '2026-05-28T08:45:00.000Z',
      isFavorite: false,
      albums: [],
    },
    {
      id: 'p4',
      url: '/images/glass-abstract.png',
      name: 'Glassmorphic Abstract Forms',
      format: 'PNG',
      size: '3.1 MB',
      uploadDate: '2026-05-27T17:20:00.000Z',
      isFavorite: false,
      albums: [],
    },
  ],
  albums: [
    {
      id: 'a1',
      name: 'Futuristic Visuals',
      description: 'Cyberpunk and high-tech digital artwork assets.',
    },
  ],

  // Navigation & Filtering
  activeTab: 'albums', // 'gallery' | 'favorites' | 'albums'
  activeAlbumId: null, // string | null (when viewing a specific album)
  searchQuery: '',

  // Selection state
  selectedPhotoIds: [],

  // UI State
  lightboxIndex: null, // number | null (active index in the currently filtered list)
  renameTarget: null, // { type: 'photo' | 'album', id: string, name: string } | null
  isCreateAlbumModalOpen: false,
  isUploadAlbumModalOpen: false,
  albumParentIdContext: null,

  // --- ACTIONS ---

  // Tabs / Navigation
  setActiveTab: (tab) => set({ activeTab: tab, activeAlbumId: null, selectedPhotoIds: [] }),
  setActiveAlbumId: (albumId) => set({ activeAlbumId: albumId, selectedPhotoIds: [] }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Photo actions
  addPhotos: (newPhotosList) => set((state) => ({
    photos: [...newPhotosList, ...state.photos]
  })),

  deletePhotos: (idsToDelete) => {
    const list = Array.isArray(idsToDelete) ? idsToDelete : [idsToDelete];
    const { photos } = get();
    const urlsToDelete = photos
      .filter((p) => list.includes(p.id) && p.id.startsWith('upload-'))
      .map((p) => p.url);

    if (urlsToDelete.length > 0) {
      fetch(`${API_URL}/api/delete-photos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls: urlsToDelete }),
      }).catch((err) => console.error("Failed to delete photos from server:", err));
    }

    set((state) => ({
      photos: state.photos.filter((p) => !list.includes(p.id)),
      selectedPhotoIds: state.selectedPhotoIds.filter((id) => !list.includes(id)),
    }));
  },

  renamePhoto: (id, newName) => set((state) => ({
    photos: state.photos.map((p) => (p.id === id ? { ...p, name: newName } : p)),
  })),

  toggleFavorite: (id) => set((state) => ({
    photos: state.photos.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p)),
  })),

  // Album actions
  createAlbum: (name, description, photoIds = []) => {
    const newAlbumId = `album-${Date.now()}`;
    const parentId = get().albumParentIdContext || null;
    set((state) => {
      const newAlbum = {
        id: newAlbumId,
        name,
        description: description || 'No description provided.',
        parentId
      };

      // Update photo relations
      const updatedPhotos = state.photos.map((p) => {
        if (photoIds.includes(p.id)) {
          const albums = p.albums.includes(newAlbumId) ? p.albums : [...p.albums, newAlbumId];
          return { ...p, albums };
        }
        return p;
      });

      return {
        albums: [...state.albums, newAlbum],
        photos: updatedPhotos,
      };
    });
    return newAlbumId;
  },

  renameAlbum: (id, newName) => {
    const { albums, getAlbumPath } = get();
    const album = albums.find((a) => a.id === id);
    if (!album) return;

    const oldPath = getAlbumPath(id);

    // Compute the new path manually using the new name
    const updatedAlbums = albums.map((a) => (a.id === id ? { ...a, name: newName } : a));
    const pathParts = [];
    let currentId = id;
    while (currentId) {
      const a = updatedAlbums.find((x) => x.id === currentId);
      if (a) {
        pathParts.unshift(a.id === id ? newName : a.name);
        currentId = a.parentId;
      } else {
        break;
      }
    }
    const newPath = pathParts.join('/');

    if (id.startsWith('album-') && oldPath && newPath && oldPath !== newPath) {
      fetch(`${API_URL}/api/rename-album`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ oldPath, newPath }),
      })
      .then((res) => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
      })
      .catch((err) => console.error("Failed to rename album directory on server:", err));
    }

    // Every photo whose URL starts with `/storage/album/${oldPath}/` needs to be updated to start with `/storage/album/${newPath}/`
    const oldUrlPrefix = `/storage/album/${oldPath}/`;
    const newUrlPrefix = `/storage/album/${newPath}/`;

    set((state) => ({
      albums: updatedAlbums,
      photos: state.photos.map((p) => {
        if (p.url.startsWith(oldUrlPrefix)) {
          return {
            ...p,
            url: p.url.replace(oldUrlPrefix, newUrlPrefix),
          };
        }
        return p;
      }),
    }));
  },

  deleteAlbum: (id) => {
    const { albums, getAlbumPath } = get();
    const album = albums.find((a) => a.id === id);
    if (!album) return;

    // Recursively collect all descendant album IDs
    const getDescendants = (parentId) => {
      const ids = [parentId];
      const queue = [parentId];
      while (queue.length > 0) {
        const current = queue.shift();
        const children = albums.filter((a) => a.parentId === current);
        for (const child of children) {
          if (!ids.includes(child.id)) {
            ids.push(child.id);
            queue.push(child.id);
          }
        }
      }
      return ids;
    };

    const deletedIds = getDescendants(id);
    
    // Collect all physical album paths for deletion check
    const deletedPaths = deletedIds.map(albumId => getAlbumPath(albumId)).filter(Boolean);

    // Check if a photo is physically inside a deleted album path
    const isPhysicalDescendant = (url) => {
      return deletedPaths.some(path => {
        const localPrefix = `/storage/album/${path}/`;
        const cloudPrefix = `/album/${path}/`;
        return url.startsWith(localPrefix) || url.includes(cloudPrefix);
      });
    };

    // Find photos that need to be physically deleted
    const { photos } = get();
    const physicalPhotosToDelete = photos.filter((p) => isPhysicalDescendant(p.url));
    const urlsToDelete = physicalPhotosToDelete.map((p) => p.url);

    // Delete physical files from backend
    if (urlsToDelete.length > 0) {
      fetch(`${API_URL}/api/delete-photos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls: urlsToDelete }),
      }).catch((err) => console.error("Failed to delete album photos from server:", err));
    }

    // Call API to delete physical directory (backward compatibility for local files)
    const albumPath = getAlbumPath(id);
    if (id.startsWith('album-') && albumPath) {
      fetch(`${API_URL}/api/delete-album`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: albumPath }),
      }).catch((err) => console.error("Failed to delete album directory from server:", err));
    }

    set((state) => {
      // Filter out photos that were physically in the deleted album path
      const remainingPhotos = state.photos
        .filter((p) => !isPhysicalDescendant(p.url))
        .map((p) => ({
          ...p,
          albums: p.albums.filter((aId) => !deletedIds.includes(aId)),
        }));

      return {
        albums: state.albums.filter((a) => !deletedIds.includes(a.id)),
        photos: remainingPhotos,
        activeAlbumId: deletedIds.includes(state.activeAlbumId) ? null : state.activeAlbumId,
        selectedPhotoIds: state.selectedPhotoIds.filter((pId) => {
          const photo = state.photos.find((p) => p.id === pId);
          return photo && !isPhysicalDescendant(photo.url);
        }),
      };
    });
  },

  addPhotosToAlbum: (albumId, photoIds) => set((state) => ({
    photos: state.photos.map((p) => {
      if (photoIds.includes(p.id)) {
        return {
          ...p,
          albums: p.albums.includes(albumId) ? p.albums : [...p.albums, albumId],
        };
      }
      return p;
    }),
  })),

  removePhotosFromAlbum: (albumId, photoIds) => set((state) => ({
    photos: state.photos.map((p) => {
      if (photoIds.includes(p.id)) {
        return {
          ...p,
          albums: p.albums.filter((id) => id !== albumId),
        };
      }
      return p;
    }),
  })),

  // Selection actions
  toggleSelectPhoto: (id) => set((state) => {
    const exists = state.selectedPhotoIds.includes(id);
    return {
      selectedPhotoIds: exists
        ? state.selectedPhotoIds.filter((pId) => pId !== id)
        : [...state.selectedPhotoIds, id],
    };
  }),

  setSelectedPhotoIds: (ids) => set({ selectedPhotoIds: ids }),

  selectAllPhotos: (filteredPhotos) => set((state) => {
    const filteredIds = filteredPhotos.map(p => p.id);
    const allSelected = filteredIds.every(id => state.selectedPhotoIds.includes(id));

    if (allSelected) {
      // Unselect all in the filtered view
      return {
        selectedPhotoIds: state.selectedPhotoIds.filter(id => !filteredIds.includes(id))
      };
    } else {
      // Select all in the filtered view (union)
      const newSelection = Array.from(new Set([...state.selectedPhotoIds, ...filteredIds]));
      return { selectedPhotoIds: newSelection };
    }
  }),

  clearSelection: () => set({ selectedPhotoIds: [] }),

  // UI state actions
  setLightboxIndex: (index) => set({ lightboxIndex: index }),
  setRenameTarget: (target) => set({ renameTarget: target }),
  setIsCreateAlbumModalOpen: (isOpen) => set({ isCreateAlbumModalOpen: isOpen }),
  setIsUploadAlbumModalOpen: (isOpen) => set({ isUploadAlbumModalOpen: isOpen }),
  setAlbumParentIdContext: (id) => set({ albumParentIdContext: id }),
  
  getAlbumPath: (albumId) => {
    const { albums } = get();
    const pathParts = [];
    let currentId = albumId;
    while (currentId) {
      const album = albums.find(a => a.id === currentId);
      if (album) {
        pathParts.unshift(album.name);
        currentId = album.parentId;
      } else {
        break;
      }
    }
    return pathParts.join('/');
  },

    }),
    {
      name: 'nebula-gallery-storage',
      partialize: (state) => ({
        photos: state.photos,
        albums: state.albums,
      }),
    }
  )
);
