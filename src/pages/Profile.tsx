import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getSupabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { User, Briefcase, Mail, Shield, Check, Info, AlertCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [role, setRole] = useState(profile?.role || 'client');
  const [bio, setBio] = useState(profile?.bio || '');
  const [contactInfo, setContactInfo] = useState(profile?.contactInfo || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setIsUpdating(true);
    setMsg({ text: '', type: '' });
    try {
      const supabase = getSupabase();
      const { error } = await supabase
        .from('profiles')
        .update({
          displayName,
          role,
          bio,
          contactInfo,
          updatedAt: new Date().toISOString()
        })
        .eq('uid', profile.uid);
      
      if (error) throw error;
      
      await refreshProfile();
      setMsg({ text: 'Profile updated successfully!', type: 'success' });
    } catch (error) {
      console.error(error);
      setMsg({ text: 'Failed to update profile.', type: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="serif text-5xl mb-4 italic">Account Settings</h1>
        <p className="text-neutral-500 font-light text-lg">Personalize your profile and role within the MindEase ecosystem.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-12">
        <div className="md:col-span-1">
          <div className="bg-white p-10 rounded-[3rem] border border-neutral-100 shadow-xl shadow-brand-accent/5 text-center">
            <div className="relative inline-block mb-6">
              <img 
                src={profile?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=5A5A40&color=fff`} 
                alt="Profile"
                className="w-32 h-32 rounded-[2.5rem] object-cover ring-4 ring-brand-bg shadow-lg"
              />
              <div className="absolute -bottom-2 -right-2 p-2 bg-brand-accent text-white rounded-xl shadow-lg">
                <Check className="w-4 h-4" />
              </div>
            </div>
            <h2 className="serif text-2xl mb-1">{displayName}</h2>
            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">{role}</p>
            
            <div className="mt-10 p-6 bg-brand-bg rounded-2xl border border-brand-accent/5 text-left flex gap-3">
              <Info className="w-5 h-5 text-brand-accent flex-none" />
              <p className="text-[10px] leading-relaxed text-neutral-500 font-medium">Changing your role to 'Counselor' allows you to manage appointments and clinical notes.</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <form onSubmit={handleUpdate} className="bg-white p-12 rounded-[3.5rem] shadow-2xl shadow-brand-accent/5 border border-neutral-100 space-y-10">
            {msg.text && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 rounded-2xl flex items-center gap-4 text-sm font-bold uppercase tracking-widest ${
                  msg.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}
              >
                {msg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {msg.text}
              </motion.div>
            )}

            <div className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Display Name</label>
                  <div className="relative">
                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300 w-4 h-4" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-neutral-50 pl-14 pr-6 py-4 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-accent font-light"
                      placeholder="Your Name"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4 flex justify-between">
                    System Role <Shield className="w-3 h-3 opacity-50" />
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300 w-4 h-4" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full bg-neutral-50 pl-14 pr-6 py-4 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-accent font-medium appearance-none"
                    >
                      <option value="client">Client</option>
                      <option value="counselor">Counselor</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Professional Bio / Story</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-neutral-50 p-8 rounded-[2rem] border-none outline-none focus:ring-2 focus:ring-brand-accent font-light min-h-[140px] resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Contact Information</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-11 -translate-y-1/2 text-neutral-300 w-4 h-4" />
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className="w-full bg-neutral-50 pl-14 pr-6 py-4 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-accent font-light"
                    placeholder="Phone or public email"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full bg-brand-accent text-white py-6 rounded-full hover:bg-brand-accent-light transition-all shadow-2xl shadow-brand-accent/20 font-bold text-lg disabled:opacity-50"
            >
              {isUpdating ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
