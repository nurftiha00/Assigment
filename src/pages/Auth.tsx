import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { HeartPulse, ShieldCheck, Sparkles, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const Auth: React.FC = () => {
  const { loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 bg-brand-bg">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[3rem] p-12 shadow-2xl shadow-brand-primary/5 border border-brand-border text-center"
      >
        <div className="w-20 h-20 bg-brand-primary rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-brand-primary/20">
          <HeartPulse className="text-white w-10 h-10" />
        </div>
        
        <h1 className="serif text-4xl mb-4 italic text-brand-text">Welcome to MindEase</h1>
        <p className="text-brand-text-soft font-light mb-12">Your gateway to emotional resilience and expert mental support.</p>

        <div className="space-y-4">
          <button
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-4 bg-white border-2 border-brand-border p-5 rounded-2xl hover:border-brand-primary transition-all group"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            <span className="font-bold text-brand-text">Continue with Google</span>
          </button>

          <Link
            to="/login"
            className="w-full flex items-center justify-center gap-4 bg-brand-peach/30 border-2 border-transparent p-5 rounded-2xl hover:bg-brand-peach/50 transition-all group"
          >
            <Mail className="w-5 h-5 text-brand-brown" />
            <span className="font-bold text-brand-brown">Sign in with Email</span>
          </Link>

          <Link
            to="/register"
            className="w-full flex items-center justify-center gap-2 pt-4 text-sm font-bold text-brand-primary hover:underline transition-all"
          >
            Create a new account <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="relative py-8">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-brand-border"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold text-brand-text-soft bg-white px-4 italic">Secure Access & Privacy</div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="p-4 bg-brand-bg rounded-2xl flex flex-col gap-2 border border-brand-border">
              <ShieldCheck className="w-4 h-4 text-brand-primary" />
              <p className="text-[9px] font-bold text-brand-text uppercase tracking-widest leading-none">Confidential</p>
            </div>
            <div className="p-4 bg-brand-bg rounded-2xl flex flex-col gap-2 border border-brand-border">
              <Sparkles className="w-4 h-4 text-brand-primary" />
              <p className="text-[9px] font-bold text-brand-text uppercase tracking-widest leading-none">Personalized</p>
            </div>
          </div>
        </div>

        <p className="mt-12 text-[10px] text-brand-text-soft font-medium leading-relaxed opacity-60">
          By signing in, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy & Security Policies</span>.
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
