import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit3 } from 'lucide-react';
import { useGalleryStore } from '../../store/useGalleryStore';

export default function RenameModal() {
  const { renameTarget, setRenameTarget, renamePhoto, renameAlbum } = useGalleryStore();
  const [newName, setNewName] = useState('');

  // Update input field state when rename target changes
  useEffect(() => {
    if (renameTarget) {
      setNewName(renameTarget.name || '');
    }
  }, [renameTarget]);

  if (!renameTarget) return null;

  const handleClose = () => {
    setRenameTarget(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    if (renameTarget.type === 'photo') {
      renamePhoto(renameTarget.id, newName.trim());
    } else if (renameTarget.type === 'album') {
      renameAlbum(renameTarget.id, newName.trim());
    }

    setRenameTarget(null);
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

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative w-full max-w-md glass-panel glass-panel-glow rounded-2xl overflow-hidden p-6 z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2 text-cyber-blue">
              <Edit3 size={18} />
              <h3 className="text-base font-bold font-display text-white">
                Rename {renameTarget.type === 'photo' ? 'Asset' : 'Album'}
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
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block mb-2">
                New Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white glass-input font-medium"
                placeholder={`Enter new ${renameTarget.type} name...`}
                autoFocus
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 glass-button"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyber-blue to-cyber-purple hover:opacity-90 transition-opacity"
              >
                Save Changes
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
