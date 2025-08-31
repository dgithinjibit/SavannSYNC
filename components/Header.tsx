import React, { useState } from 'react';
import { MenuIcon, UserIcon, LogoutIcon, QuestionMarkCircleIcon } from './icons';
import type { User } from '../types';
import { UserRole } from '../types';
import DocumentationModal from './DocumentationModal';
import ProfileModal from './ProfileModal';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  user: User;
  onLogout: () => void;
  onUpdateUser: (user: User) => void;
}

const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen, user, onLogout, onUpdateUser }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const avatarSrc = user.avatarUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(user.name)}`;

  return (
    <>
      <header className="relative z-10 flex items-center justify-between px-6 py-4 bg-white shadow-md">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-500 focus:outline-none lg:hidden"
          aria-label="Open sidebar"
        >
          <MenuIcon className="h-6 w-6" />
        </button>

        <div className="flex items-center ml-auto space-x-4">
          <button
            onClick={() => setDocModalOpen(true)}
            className="text-gray-500 hover:text-primary focus:outline-none"
            aria-label="Open documentation"
          >
            <QuestionMarkCircleIcon className="h-7 w-7" />
          </button>

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 focus:outline-none"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              <img
                className="h-10 w-10 rounded-full object-cover"
                src={avatarSrc}
                alt="User avatar"
              />
              <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-gray-700">{user.name}</p>
                  <p className="text-xs text-gray-500">
                    {user.role}
                    {user.role !== UserRole.SchoolHead && user.county ? `, ${user.county}` : ''}
                  </p>
              </div>
            </button>

            {dropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-48 bg-white rounded-md overflow-hidden shadow-xl z-20"
              >
                <button
                  onClick={() => {
                      setProfileModalOpen(true);
                      setDropdownOpen(false);
                  }}
                  className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-primary-light hover:text-white"
                >
                  <UserIcon className="h-5 w-5 mr-2" />
                  Profile
                </button>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-primary-light hover:text-white"
                >
                  <LogoutIcon className="h-5 w-5 mr-2" />
                  Logout
                </a>
              </div>
            )}
          </div>
        </div>
      </header>
      <DocumentationModal isOpen={docModalOpen} onClose={() => setDocModalOpen(false)} />
      <ProfileModal 
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
      />
    </>
  );
};

export default Header;