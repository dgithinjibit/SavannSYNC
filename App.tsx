import React, { useState, useEffect } from 'react';
import type { ViewType, User } from './types';
import { UserRole } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/dashboard/DashboardView';
import SchoolsView from './components/schools/SchoolsView';
import AlertsView from './components/alerts/AlertsView';
import LedgerView from './components/ledger/LedgerView';
import AuthPage from './components/auth/AuthPage';
import { DashboardIcon, SchoolIcon, AlertIcon, LedgerIcon, AcademicCapIcon, UserGroupIcon, BuildingOfficeIcon } from './components/icons';
import SchoolDashboardView from './components/school_head/SchoolDashboardView';
import ClassesView from './components/school_head/ClassesView';
import TeacherDashboardView from './components/teacher/TeacherDashboardView';
import UnassignedTeacherView from './components/teacher/UnassignedTeacherView';

const countyNavItems = [
    { viewName: 'dashboard' as ViewType, label: 'Dashboard', icon: <DashboardIcon /> },
    { viewName: 'schools' as ViewType, label: 'Schools', icon: <SchoolIcon /> },
    { viewName: 'alerts' as ViewType, label: 'Compliance Alerts', icon: <AlertIcon /> },
    { viewName: 'ledger' as ViewType, label: 'Transparent Ledger', icon: <LedgerIcon /> },
];

const schoolHeadNavItems = [
    { viewName: 'dashboard' as ViewType, label: 'School Overview', icon: <DashboardIcon /> },
    { viewName: 'classes' as ViewType, label: 'Classes & Resources', icon: <AcademicCapIcon /> },
];

const classTeacherNavItems = [
    { viewName: 'teacher_dashboard' as ViewType, label: 'My Class', icon: <UserGroupIcon /> },
];

const unassignedTeacherNavItems = [
    { viewName: 'unassigned_teacher_dashboard' as ViewType, label: 'School Info', icon: <BuildingOfficeIcon /> },
];


const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('savannaSyncUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('savannaSyncUser');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    if (user) {
      if (user.role === UserRole.SchoolHead || user.role === UserRole.ClassTeacher || user.role === UserRole.Teacher) {
        document.documentElement.className = 'theme-plum';
      } else {
        document.documentElement.className = 'theme-blue';
      }
    } else {
      document.documentElement.className = 'theme-blue'; // Default for login page
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: User) => {
    localStorage.setItem('savannaSyncUser', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    
    let defaultView: ViewType = 'dashboard';
    if (loggedInUser.role === UserRole.ClassTeacher) defaultView = 'teacher_dashboard';
    if (loggedInUser.role === UserRole.Teacher) defaultView = 'unassigned_teacher_dashboard';
    setCurrentView(defaultView);
  };

  const handleLogout = () => {
    localStorage.removeItem('savannaSyncUser');
    setUser(null);
    setCurrentView('dashboard'); 
  };
  
  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('savannaSyncUser', JSON.stringify(updatedUser));
  };

  const navItems = user?.role === UserRole.SchoolHead ? schoolHeadNavItems 
    : user?.role === UserRole.ClassTeacher ? classTeacherNavItems
    : user?.role === UserRole.Teacher ? unassignedTeacherNavItems
    : countyNavItems;

  useEffect(() => {
    // If the current view is not available for the user's role, reset to their default dashboard.
    if (user && !navItems.some(item => item.viewName === currentView)) {
        let defaultView: ViewType = 'dashboard';
        if (user.role === UserRole.ClassTeacher) defaultView = 'teacher_dashboard';
        if (user.role === UserRole.Teacher) defaultView = 'unassigned_teacher_dashboard';
        setCurrentView(defaultView);
    }
  }, [user, currentView, navItems]);


  const renderView = () => {
    if (!user) return null;

    if (user.role === UserRole.SchoolHead) {
        switch (currentView) {
            case 'dashboard':
                return <SchoolDashboardView user={user} />;
            case 'classes':
                return <ClassesView user={user} />;
            default:
                return <SchoolDashboardView user={user} />;
        }
    } else if (user.role === UserRole.ClassTeacher) {
        switch (currentView) {
            case 'teacher_dashboard':
                 return <TeacherDashboardView user={user} />;
            default:
                return <TeacherDashboardView user={user} />;
        }
    } else if (user.role === UserRole.Teacher) {
        switch (currentView) {
            case 'unassigned_teacher_dashboard':
                return <UnassignedTeacherView user={user} />;
            default:
                return <UnassignedTeacherView user={user} />;
        }
    }
    else { // County Officer
        switch (currentView) {
            case 'dashboard':
                return <DashboardView user={user} />;
            case 'schools':
                return <SchoolsView />;
            case 'alerts':
                return <AlertsView />;
            case 'ledger':
                return <LedgerView />;
            default:
                return <DashboardView user={user}/>;
        }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background text-gray-700">
        Loading SavannaSync...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-background font-sans text-gray-800">
      <Sidebar 
        navItems={navItems}
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          user={user} 
          onLogout={handleLogout} 
          onUpdateUser={handleUpdateUser}
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;