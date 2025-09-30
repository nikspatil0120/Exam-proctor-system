import React from 'react';
import Navigation from './Navigation';
import Breadcrumb from './Breadcrumb';

const Layout = ({ children, user, onLogout }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex">
      {/* Sidebar Navigation */}
      <Navigation user={user} onLogout={onLogout} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6">
          {/* Breadcrumb Navigation */}
          <Breadcrumb user={user} />
          
          {/* Page Content */}
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
