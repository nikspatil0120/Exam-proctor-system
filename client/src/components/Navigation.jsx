import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = ({ user, onLogout }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getNavItems = () => {
    switch (user.role) {
      case 'student':
        return [
          { path: '/student', label: 'Dashboard', icon: '🏠' },
          { path: '/student/exams', label: 'Available Exams', icon: '📚' },
          { path: '/student/marks', label: 'View Marks', icon: '📊' }
        ];
      case 'teacher':
        return [
          { path: '/teacher', label: 'Dashboard', icon: '🏠' },
          { path: '/teacher/create', label: 'Create Exam', icon: '📝' },
          { path: '/teacher/exams', label: 'Manage Exams', icon: '📚' },
          { path: '/teacher/manage-students', label: 'Manage Students', icon: '🧑‍🎓' },
          { path: '/teacher/results', label: 'Results', icon: '📈' }
        ];
      case 'admin':
        // Restrict admin to just Dashboard and System Logs
        return [
          { path: '/admin', label: 'Dashboard', icon: '🏠' },
          { path: '/admin/logs', label: 'System Logs', icon: '📋' }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const isActive = (path) => {
    if (path === `/${user.role}`) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className={`bg-white/90 backdrop-blur-md border-r border-white/20 transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header */}
      <div className="p-4 border-b border-white/20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">🎓</span>
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-lg font-bold text-gray-900">Checkmate</h1>
              <p className="text-xs text-gray-600">Exam Proctoring</p>
            </div>
          )}
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-white/20">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-600 capitalize">{user.role}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 group ${
              isActive(item.path)
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
            }`}
            title={isCollapsed ? item.label : ''}
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            {!isCollapsed && (
              <span className="text-sm font-medium truncate">{item.label}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="absolute bottom-4 left-4">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-all duration-200"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg
            className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Logout Button */}
      <div className="p-4 border-t border-white/20 mt-auto">
        <button
          onClick={onLogout}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 text-red-600 hover:bg-red-50 hover:text-red-700 ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <span className="text-lg flex-shrink-0">🚪</span>
          {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Navigation;
