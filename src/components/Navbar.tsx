import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogIn, LogOut, User, Menu, X, HeartPulse } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Navbar: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Counselors', path: '/counselors' },
    { name: 'AI Support', path: '/ai-chat' },
    { name: 'Health Tips', path: '/tips' },
  ];

  if (user) {
    navLinks.push({ name: 'Dashboard', path: '/dashboard' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-brand-border flex items-center justify-between px-8 h-16 shrink-0 shadow-sm">
      <div className="max-w-7xl mx-auto w-full flex justify-between items-center h-full">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-white transition-transform group-hover:scale-105">
            <HeartPulse className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-brand-text">MindEase</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 font-medium text-sm text-brand-text-soft">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="hover:text-brand-primary transition-colors py-1 border-b-2 border-transparent hover:border-brand-primary"
            >
              {link.name}
            </Link>
          ))}
          {user ? (
            <div className="flex items-center gap-4 pl-4 border-l border-brand-border">
              <div className="text-right">
                <p className="text-xs font-bold text-brand-text">{profile?.displayName || 'User'}</p>
                <p className="text-[10px] opacity-60 uppercase tracking-tighter">{profile?.role} Account</p>
              </div>
              <Link to="/profile" className="w-10 h-10 rounded-full bg-brand-peach border-2 border-white shadow-sm overflow-hidden flex items-center justify-center hover:scale-105 transition-transform">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-brand-brown" />
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="text-brand-text-soft hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="bg-brand-primary text-white px-6 py-2 rounded-xl font-semibold text-sm hover:bg-brand-primary-dark transition-all shadow-lg shadow-brand-primary/20"
            >
              Get Started
            </Link>
          )}
        </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-neutral-600 hover:text-brand-accent"
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-brand-border overflow-hidden"
          >
            <div className="px-6 py-8 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="block px-4 py-4 text-sm font-bold uppercase tracking-widest text-brand-text-soft hover:text-brand-primary hover:bg-brand-bg rounded-2xl transition-all"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {!user && (
                <Link
                  to="/auth"
                  onClick={() => setIsOpen(false)}
                  className="w-full mt-6 flex items-center justify-center gap-3 bg-brand-primary text-white p-5 rounded-2xl font-bold text-sm tracking-widest uppercase shadow-lg shadow-brand-primary/20"
                >
                  <LogIn className="w-4 h-4" />
                  Get Started
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
