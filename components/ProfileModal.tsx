import React, { useState, useRef } from 'react';
import type { User } from '../types';
import { updateUser } from '../services/api';
import { CloseIcon, CameraIcon } from './icons';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUpdateUser: (user: User) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, onUpdateUser }) => {
  const [name, setName] = useState(user.name);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.avatarUrl || null);
  const [newAvatarFile, setNewAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setError('Image size should be less than 2MB.');
        return;
      }
      setError('');
      setNewAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveUpdates = async (avatarUrl?: string) => {
      try {
        const updates: Partial<Pick<User, 'name' | 'avatarUrl'>> = {};
        if (name !== user.name) updates.name = name;
        if (avatarUrl !== user.avatarUrl) updates.avatarUrl = avatarUrl;

        if (Object.keys(updates).length > 0) {
            const updatedUser = await updateUser(user.id, updates);
            if (updatedUser) {
                onUpdateUser(updatedUser);
            }
        }
        onClose();
      } catch (err) {
        setError('Failed to save profile. Please try again.');
      } finally {
        setLoading(false);
      }
  };


  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    if (newAvatarFile && avatarPreview) {
      // For this mock app, we store the base64 string directly.
      // In a real app, you'd upload the file and get a URL.
      await saveUpdates(avatarPreview);
    } else {
        // No new avatar, just save other changes (like name)
        await saveUpdates(user.avatarUrl);
    }
  };

  if (!isOpen) return null;
  
  const currentAvatar = avatarPreview || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(user.name)}`;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4"
      aria-labelledby="profile-modal-title"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 id="profile-modal-title" className="text-xl font-bold text-gray-800">Edit Profile</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 focus:outline-none" aria-label="Close modal">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 space-y-4">
            {error && <p className="text-sm text-red-600 bg-red-100 p-2 rounded">{error}</p>}
            <div className="flex flex-col items-center space-y-4">
                <div className="relative group">
                    <img src={currentAvatar} alt="Profile" className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"/>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center rounded-full transition-opacity"
                        aria-label="Change profile picture"
                    >
                       <CameraIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/gif"
                />
            </div>
            <div>
                <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent"
                />
            </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400">Cancel</button>
            <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light"
            >
                {loading ? 'Saving...' : 'Save Changes'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
