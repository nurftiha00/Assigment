import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ArrowRight, Sparkles, MessageSquare, Calendar, ShieldCheck } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { loginWithGoogle, user, profile } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-brand-bg gap-8 p-6 md:p-10">
      {/* Welcome Banner */}
      <section className="relative bg-gradient-to-r from-brand-accent to-[#E3A086] rounded-[2.5rem] p-10 md:p-16 text-white overflow-hidden shrink-0 shadow-xl shadow-brand-accent/20">
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="serif text-4xl md:text-6xl italic mb-4">
              Good morning{user ? `, ${profile?.displayName?.split(' ')[0]}` : ''}.
            </h1>
            <p className="opacity-90 text-lg md:text-xl leading-relaxed mb-8">
              Take a deep breath. Today is a fresh start for your mental well-being. How are you feeling right now?
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('/ai-chat')} className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium backdrop-blur-md transition-all border border-white/10 italic">Peaceful</button>
              <button onClick={() => navigate('/ai-chat')} className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium backdrop-blur-md transition-all border border-white/10 italic">Anxious</button>
              <button onClick={() => navigate('/ai-chat')} className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium backdrop-blur-md transition-all border border-white/10 italic">Tired</button>
            </div>
            {!user && (
              <div className="mt-10">
                 <button
                  onClick={loginWithGoogle}
                  className="bg-white text-brand-accent px-10 py-4 rounded-2xl hover:bg-brand-bg transition-all font-bold text-lg shadow-lg"
                >
                  Join MindEase
                </button>
              </div>
            )}
          </motion.div>
        </div>
        <div className="absolute right-[-40px] bottom-[-40px] w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-[-20px] left-[-20px] w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      </section>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left: Quick Actions & Sidebar Info */}
        <div className="lg:col-span-3 flex flex-col gap-8">
          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-brand-border">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-text-soft mb-6">Quick Actions</h3>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => navigate('/counselors')}
                className="w-full bg-brand-primary text-white py-4 rounded-2xl font-semibold text-sm hover:bg-brand-primary-dark transition-all shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-3"
              >
                <Calendar className="w-4 h-4" /> New Appointment
              </button>
              <button 
                onClick={() => navigate('/ai-chat')}
                className="w-full bg-brand-peach text-brand-brown py-4 rounded-2xl font-semibold text-sm hover:bg-[#EDDBC5] transition-all flex items-center justify-center gap-3"
              >
                <Sparkles className="w-4 h-4" /> Start AI Chat
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-brand-border flex-grow overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-text-soft mb-6">Recommended Experts</h3>
            <div className="space-y-6">
              {[
                { name: 'Dr. Julianne Vane', spec: 'Anxiety Specialist', color: 'bg-[#D6E0D0]', status: 'Online Now', sColor: 'bg-green-500' },
                { name: 'Marcus Chen', spec: 'CBT Practitioner', color: 'bg-brand-peach', status: 'Next: 2 PM', sColor: 'bg-brand-text-soft' }
              ].map((expert) => (
                <div key={expert.name} onClick={() => navigate('/counselors')} className="group p-4 bg-brand-bg rounded-2xl border border-transparent hover:border-brand-primary transition-all cursor-pointer">
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`w-10 h-10 rounded-full ${expert.color} overflow-hidden flex items-center justify-center font-bold text-xs`}>
                      {expert.name[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-brand-text">{expert.name}</h4>
                      <p className="text-[10px] text-brand-primary font-medium tracking-tight">{expert.spec}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-2 text-[10px] text-brand-text-soft font-medium">
                    <div className={`w-1.5 h-1.5 rounded-full ${expert.sColor}`} /> {expert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle: Feature Bento Boxes */}
        <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
           {/* Support Box */}
           <div className="bg-white rounded-[2rem] shadow-sm border border-brand-border flex flex-col overflow-hidden group hover:border-brand-primary/20 transition-all">
            <div className="p-6 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse"></div>
                <span className="text-xs font-bold tracking-tight uppercase text-brand-text-soft">Professional Guidance</span>
              </div>
            </div>
            <div className="p-8 flex-grow">
              <div className="w-16 h-16 bg-brand-peach rounded-[1.5rem] flex items-center justify-center mb-6 text-brand-brown group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="serif text-2xl mb-4 italic">Certified Experts</h3>
              <p className="text-sm text-brand-text-soft leading-relaxed">
                Connect with vetted counselors who specialize in a wide range of mental health challenges.
              </p>
            </div>
            <button onClick={() => navigate('/counselors')} className="p-5 bg-brand-bg text-brand-primary font-bold text-xs uppercase tracking-widest border-t border-brand-border hover:bg-brand-peach/20 transition-all">
              Browse Directory →
            </button>
           </div>

           {/* Health Tips Box */}
           <div className="bg-white rounded-[2rem] shadow-sm border border-brand-border flex flex-col overflow-hidden group hover:border-brand-primary/20 transition-all">
            <div className="p-6 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-tight uppercase text-brand-text-soft italic">Wellness Tips</span>
              </div>
            </div>
            <div className="p-8 flex-grow">
              <div className="w-16 h-16 bg-[#D6E0D0] rounded-[1.5rem] flex items-center justify-center mb-6 text-brand-primary-dark group-hover:scale-110 transition-transform">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="serif text-2xl mb-4 italic">Daily Wisdom</h3>
              <p className="text-sm text-brand-text-soft leading-relaxed">
                Unlock bite-sized resources for stress management, focus, and emotional regulation.
              </p>
            </div>
            <button onClick={() => navigate('/tips')} className="p-5 bg-brand-bg text-brand-primary font-bold text-xs uppercase tracking-widest border-t border-brand-border hover:bg-brand-peach/20 transition-all">
              View All Tips →
            </button>
           </div>

           {/* Full Width Info Box */}
           <div className="md:col-span-2 bg-[#F0EBE5] rounded-[2rem] p-10 flex flex-col md:flex-row items-center gap-10">
              <div className="flex-none w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-brand-primary shadow-sm shadow-black/5">
                <MessageSquare className="w-10 h-10" />
              </div>
              <div className="text-center md:text-left">
                <h3 className="serif text-3xl mb-3 flex items-center justify-center md:justify-start gap-4 italic font-normal">
                  Private & Secure Sessions
                </h3>
                <p className="text-brand-text-soft leading-relaxed max-w-xl">
                  Every message and session is protected by state-of-the-art encryption. Your journey remains strictly between you and your counselor.
                </p>
              </div>
           </div>
        </div>

        {/* Right: Personal Activity / Stats */}
        <div className="lg:col-span-3 flex flex-col gap-8">
           <div className="bg-brand-primary rounded-[2.5rem] p-8 text-white shadow-xl shadow-brand-primary/20 flex flex-col grow justify-between min-h-[300px]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70 mb-2">Guided Breathing</p>
                <h2 className="serif text-4xl italic font-light">Mindfulness Moment</h2>
              </div>
              <div className="space-y-4">
                <p className="text-xs opacity-80 leading-relaxed italic">"One moment of presence can change your entire afternoon."</p>
                <button 
                  onClick={() => navigate('/ai-chat')}
                  className="w-full bg-white text-brand-primary py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-lg"
                >
                  Start Timer <ArrowRight className="w-4 h-4" />
                </button>
              </div>
           </div>

           <div className="bg-white rounded-[2rem] border border-brand-border p-8 shadow-sm">
             <h3 className="text-xs font-bold uppercase tracking-widest text-brand-text-soft mb-6">Activity Bar</h3>
             <div className="flex items-center gap-4 text-[10px] text-brand-text-soft font-bold uppercase tracking-wider">
               <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
               System Encrypted
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
