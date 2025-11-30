
import React, { useState } from 'react';
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import AssetStudio from './components/AssetStudio';
import IdeaVault from './components/IdeaVault';
import PublishingCenter from './components/PublishingCenter';
import Login from './components/Login';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
      return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Layout onLogout={() => setIsAuthenticated(false)} />}>
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Navigate to="/" replace />} />
          <Route path="projects/:id" element={<Editor />} />
          <Route path="assets" element={<AssetStudio />} />
          <Route path="ideas" element={<IdeaVault />} />
          <Route path="publishing" element={<PublishingCenter />} />
          <Route path="settings" element={<div className="p-8 text-slate-500">Settings Placeholder</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

export default App;
