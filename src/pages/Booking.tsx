import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSupabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { UserProfile, AppointmentType } from '../types';
import { motion } from 'motion/react';
import { Calendar, Clock, Video, Home as HomeIcon, ChevronRight, Check } from 'lucide-react';

const Booking: React.FC = () => {
  const { counselorId } = useParams<{ counselorId: string }>();
  const { profile } = useAuth();
  const [counselor, setCounselor] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<AppointmentType>('online');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCounselor = async () => {
      if (!counselorId) return;
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('uid', counselorId)
        .single();
      
      if (!error && data) {
        setCounselor(data as UserProfile);
      }
      setLoading(false);
    };
    fetchCounselor();
  }, [counselorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !counselorId || !date || !time) return;

    setIsSubmitting(true);
    try {
      const supabase = getSupabase();
      const dateTime = new Date(`${date}T${time}`).toISOString();
      const { error } = await supabase
        .from('appointments')
        .insert({
          clientId: profile.uid,
          counselorId,
          dateTime,
          type,
          status: 'pending',
          notes,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      
      if (error) throw error;
      
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error) {
      console.error("Booking error:", error);
      alert('Error booking appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-20 text-center animate-pulse">Loading...</div>;
  if (!counselor) return <div className="p-20 text-center">Counselor not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12 flex items-center gap-4 text-sm font-bold uppercase tracking-[0.2em] text-neutral-400">
        <span>Counselors</span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-brand-accent">Booking</span>
      </div>

      <div className="grid md:grid-cols-5 gap-12">
        {/* Counselor Info */}
        <div className="md:col-span-2 space-y-8">
           <div className="bg-white p-10 rounded-[3rem] border border-neutral-100 shadow-xl shadow-brand-accent/5">
             <img 
               src={counselor.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(counselor.displayName)}&background=5A5A40&color=fff`} 
               alt={counselor.displayName}
               className="w-32 h-32 rounded-[2.5rem] object-cover mb-8 shadow-md"
             />
             <h2 className="serif text-3xl mb-2">{counselor.displayName}</h2>
             <p className="text-neutral-500 font-light text-sm mb-6 uppercase tracking-wider">{counselor.specialization?.join(' • ') || 'General Counselor'}</p>
             <div className="pt-8 border-t border-dashed border-neutral-100 space-y-4">
                <div className="flex items-center gap-4 text-sm text-neutral-600 font-light">
                   <Clock className="w-5 h-5 text-brand-accent opacity-50" />
                   <span>50 Minute Session</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-neutral-600 font-light">
                   <div className="p-1 bg-brand-accent/10 rounded-lg">
                    <Check className="w-3 h-3 text-brand-accent" />
                   </div>
                   <span>Instant Confirmation</span>
                </div>
             </div>
           </div>
        </div>

        {/* Booking Form */}
        <div className="md:col-span-3">
          <form onSubmit={handleSubmit} className="bg-white p-12 rounded-[3.5rem] shadow-2xl shadow-brand-accent/5 border border-neutral-100">
            {success ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center"
              >
                <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-green-200">
                  <Check className="w-10 h-10" />
                </div>
                <h3 className="serif text-4xl mb-4">Request Sent</h3>
                <p className="text-neutral-500 font-light italic">Hold tight! Redirecting you to your dashboard...</p>
              </motion.div>
            ) : (
              <div className="space-y-10">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Select Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300 w-5 h-5 pointer-events-none" />
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full bg-neutral-50 pl-14 pr-6 py-4 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-accent transition-all font-light"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Select Time</label>
                    <div className="relative">
                      <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-300 w-5 h-5 pointer-events-none" />
                      <input
                        type="time"
                        required
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full bg-neutral-50 pl-14 pr-6 py-4 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-accent transition-all font-light"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-6 text-center">Session Mode</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setType('online')}
                      className={`flex items-center justify-center gap-4 p-6 rounded-[2rem] border-2 transition-all group ${
                        type === 'online' ? 'border-brand-accent bg-brand-accent/5' : 'border-neutral-100 hover:border-neutral-200'
                      }`}
                    >
                      <div className={`p-3 rounded-xl transition-colors ${type === 'online' ? 'bg-brand-accent text-white' : 'bg-neutral-100 text-neutral-400 group-hover:bg-neutral-200'}`}>
                        <Video className="w-5 h-5" />
                      </div>
                      <span className={`font-bold text-sm ${type === 'online' ? 'text-brand-accent' : 'text-neutral-400'}`}>Virtual</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('physical')}
                      className={`flex items-center justify-center gap-4 p-6 rounded-[2rem] border-2 transition-all group ${
                        type === 'physical' ? 'border-brand-accent bg-brand-accent/5' : 'border-neutral-100 hover:border-neutral-200'
                      }`}
                    >
                      <div className={`p-3 rounded-xl transition-colors ${type === 'physical' ? 'bg-brand-accent text-white' : 'bg-neutral-100 text-neutral-400 group-hover:bg-neutral-200'}`}>
                        <HomeIcon className="w-5 h-5" />
                      </div>
                      <span className={`font-bold text-sm ${type === 'physical' ? 'text-brand-accent' : 'text-neutral-400'}`}>Physical</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-widest text-neutral-400 mb-4">Personal Note (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Briefly describe what you'd like to discuss..."
                    className="w-full bg-neutral-50 p-8 rounded-[2.5rem] border-none outline-none focus:ring-2 focus:ring-brand-accent transition-all font-light min-h-[160px] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-brand-accent text-white py-6 rounded-full hover:bg-brand-accent-light transition-all shadow-2xl shadow-brand-accent/20 font-bold text-lg disabled:opacity-50 disabled:scale-95"
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Appointment'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Booking;
