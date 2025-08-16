'use client';

import { useState } from 'react';
import { deleteLoom, updateLoom, toggleFavorite } from '@/utils/api';

export default function VideoCard({ loom, onFavoriteToggled, onDeleteToggled }: any) {
  const [showPlayer, setShowPlayer] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState(loom.title || '');
  const [editDescription, setEditDescription] = useState(loom.description || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loom) {
    return (
      <div className="border p-4 rounded mb-4 text-center text-gray-500">
        No video data available.
      </div>
    );
  }

  const handleFavorite = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!loom.loomID) return;
    try {
      await toggleFavorite(loom.loomID);
      onFavoriteToggled?.();
    } catch (err) {
      setError('Failed to toggle favorite.');
      console.error(err);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!loom.loomID) return;
    setLoading(true);
    setError(null);
    try {
      await deleteLoom(loom.loomID);
      onDeleteToggled?.();
    } catch (err) {
      setError('Failed to delete loom.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditSave = async () => {
    if (!loom.loomID) return;
    setLoading(true);
    setError(null);
    try {
      await updateLoom(loom.loomID, editTitle, editDescription);
      onFavoriteToggled?.(); // or separate onEdit callback if you prefer
      setShowEditModal(false);
    } catch (err) {
      setError('Failed to update loom.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = () => {
    if (loom.url) setShowPlayer(true);
  };

  return (
    <>
      <div
        className="bg-white shadow-lg rounded-xl mb-6 flex items-center transition-transform hover:scale-105 hover:shadow-2xl cursor-pointer border border-gray-200 overflow-hidden group"
        style={{ minHeight: 140 }}
        onClick={handleCardClick}
      >
        <div className="flex-1 p-4 flex flex-col justify-center">
          <h3 className="text-lg font-bold mb-2 text-gray-900 truncate">{loom.title || 'Untitled Loom'}</h3>
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <span>{loom.createdAt ? new Date(loom.createdAt).toLocaleString() : ''}</span>
          </div>
          {loom.url && loom.url !== '' ? (
            <div className="rounded-lg overflow-hidden border border-gray-100 bg-gray-50 group-hover:border-indigo-400 transition-all">
              <video
                src={loom.url}
                className="w-48 h-28 object-cover pointer-events-none opacity-80 group-hover:opacity-100"
                muted
                playsInline
                preload="metadata"
                poster={loom.thumbnail || undefined}
              />
            </div>
          ) : (
            <div className="text-gray-400 italic mt-2">No video URL</div>
          )}
        </div>

        {/* Buttons container */}
        <div className="flex flex-col gap-2 px-4">
          {/* Favorite button */}
          <button
            onClick={handleFavorite}
            className={`text-2xl focus:outline-none ${
              loom.favorite ? 'text-red-500' : 'text-slate-400'
            } hover:text-red-400 transition-colors`}
            disabled={!loom.loomID || loading}
            title={loom.favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <i className={loom.favorite ? 'fas fa-heart' : 'far fa-heart'}></i>
          </button>

          {/* Delete button */}
          <button
            onClick={handleDelete}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            title="Delete Video"
            disabled={loading}
          >
            Delete
          </button>

          {/* Edit button */}
          <button
            onClick={e => {
              e.stopPropagation();
              setShowEditModal(true);
              setError(null);
            }}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            title="Edit Video"
            disabled={loading}
          >
            Edit
          </button>
        </div>
      </div>

      {/* Show error if any */}
      {error && (
        <div className="text-red-500 text-sm mb-4 px-4">
          {error}
        </div>
      )}

      {/* Video Player Modal */}
      {showPlayer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70"
          onClick={() => setShowPlayer(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl p-4 max-w-2xl w-full relative"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-2xl"
              onClick={() => setShowPlayer(false)}
            >
              &times;
            </button>
            <video
              src={loom.url}
              controls
              autoPlay
              className="w-full rounded-lg"
              style={{ maxHeight: '70vh' }}
            />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Edit Video</h2>
            <input
              className="w-full mb-3 p-2 border rounded"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              placeholder="Title"
              disabled={loading}
            />
            <textarea
              className="w-full mb-3 p-2 border rounded"
              rows={4}
              value={editDescription}
              onChange={e => setEditDescription(e.target.value)}
              placeholder="Description"
              disabled={loading}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded border"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                className="px-4 py-2 rounded bg-blue-600 text-white"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
