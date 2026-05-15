import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'client' | 'counselor'>('client');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await signUp(email, password, { displayName, role });
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 bg-brand-bg">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-[3rem] p-12 shadow-2xl shadow-brand-primary/5 border border-brand-border"
      >
        <Link to="/auth" className="inline-flex items-center gap-2 text-brand-text-soft hover:text-brand-primary transition-colors mb-8 text-xs font-bold uppercase tracking-widest italic group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
        </Link>

        <h1 className="serif text-4xl mb-2 italic text-brand-text">Join MindEase</h1>
        <p className="text-brand-text-soft font-light mb-10 text-sm">Create your personal wellness account.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p>{error}</p>
            </motion.div>
          )}

          <div className="space-y-4">
            <div className="relative group">
              <User className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-text-soft w-4 h-4 group-focus-within:text-brand-primary transition-colors" />
              <input
                type="text"
                placeholder="Full name"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-brand-bg pl-14 pr-6 py-4 rounded-2xl border border-transparent focus:border-brand-primary/30 outline-none transition-all text-sm font-light text-brand-text"
              />
            </div>

            <div className="relative group">
              <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-text-soft w-4 h-4 group-focus-within:text-brand-primary transition-colors" />
              <input
                type="email"
                placeholder="Email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-brand-bg pl-14 pr-6 py-4 rounded-2xl border border-transparent focus:border-brand-primary/30 outline-none transition-all text-sm font-light text-brand-text"
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-text-soft w-4 h-4 group-focus-within:text-brand-primary transition-colors" />
              <input
                type="password"
                placeholder="Secure Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-brand-bg pl-14 pr-6 py-4 rounded-2xl border border-transparent focus:border-brand-primary/30 outline-none transition-all text-sm font-light text-brand-text"
              />
            </div>

            <div className="p-1 bg-brand-bg rounded-2xl border border-brand-border flex">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${role === 'client' ? 'bg-white text-brand-primary shadow-sm' : 'text-brand-text-soft'}`}
              >
                Seeker
              </button>
              <button
                type="button"
                onClick={() => setRole('counselor')}
                className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${role === 'counselor' ? 'bg-white text-brand-primary shadow-sm' : 'text-brand-text-soft'}`}
              >
                Counselor
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-primary-dark transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-50 disabled:scale-95 transition-all text-sm uppercase tracking-widest"
          >
            {loading ? 'Creating account...' : (
              <>
                <UserPlus className="w-4 h-4" /> Create Account
              </>
            )}
          </button>
        </form>

        <p className="mt-10 text-center text-xs text-brand-text-soft">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-primary font-bold hover:underline transition-all">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
