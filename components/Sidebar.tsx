import React from 'react';
import type { ViewType } from '../types';
import { CloseIcon } from './icons';

interface NavItem {
    viewName: ViewType;
    label: string;
    icon: JSX.Element;
}

interface SidebarProps {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  navItems: NavItem[];
}

const NavLink: React.FC<{
  viewName: ViewType;
  label: string;
  icon: JSX.Element;
  currentView: ViewType;
  onClick: (view: ViewType) => void;
}> = ({ viewName, label, icon, currentView, onClick }) => {
  const isActive = currentView === viewName;
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick(viewName);
      }}
      className={`flex items-center px-4 py-3 my-1 transition-colors duration-200 transform rounded-lg ${
        isActive ? 'bg-sidebar-accent text-white' : 'text-gray-400 hover:bg-sidebar-accent hover:text-white'
      }`}
    >
      {React.cloneElement(icon, { className: 'h-6 w-6 mr-3' })}
      <span className="font-medium">{label}</span>
    </a>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, sidebarOpen, setSidebarOpen, navItems }) => {
  const handleNavClick = (view: ViewType) => {
    setCurrentView(view);
    if(window.innerWidth < 1024) { // Close sidebar on mobile after click
        setSidebarOpen(false);
    }
  };
    
  return (
    <>
      {/* Overlay for mobile */}
      <div 
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 px-4 py-8 overflow-y-auto bg-sidebar border-r rtl:border-r-0 rtl:border-l transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between">
            <a href="#" className="text-2xl font-bold text-white">
                Savanna<span className="text-primary-light">Sync</span>
            </a>
            <button className="text-gray-400 lg:hidden" onClick={() => setSidebarOpen(false)}>
                <CloseIcon className="w-6 h-6"/>
            </button>
        </div>

        <nav className="mt-8">
            {navItems.map(item => (
                 <NavLink
                    key={item.viewName}
                    viewName={item.viewName}
                    label={item.label}
                    icon={item.icon}
                    currentView={currentView}
                    onClick={handleNavClick}
                />
            ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;