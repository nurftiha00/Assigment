/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Login from './pages/Login';
import Register from './pages/Register';
import Counselors from './pages/Counselors';
import AIChat from './pages/AIChat';
import Tips from './pages/Tips';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Booking from './pages/Booking';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow pt-20">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/counselors" element={<Counselors />} />
              <Route path="/ai-chat" element={<AIChat />} />
              <Route path="/tips" element={<Tips />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/book/:counselorId" element={
                <ProtectedRoute>
                  <Booking />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <footer className="bg-neutral-900 text-neutral-400 py-12 mt-20">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p className="serif text-2xl text-white mb-4">MindEase</p>
              <p className="text-sm">Empowering your mental journey with care and technology.</p>
              <div className="mt-8 pt-8 border-t border-white/10 text-xs">
                © {new Date().getFullYear()} MindEase. All rights reserved.
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
