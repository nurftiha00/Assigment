import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getSupabase } from '../lib/supabase';
import { Appointment } from '../types';
import { motion } from 'motion/react';
import { Calendar, Clock, CheckCircle2, XCircle, FileText, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!profile) return;

    const supabase = getSupabase();
    const fetchAppointments = async () => {
      let query = supabase.from('appointments').select('*');
      
      if (profile.role === 'client') {
        query = query.eq('clientId', profile.uid);
      } else if (profile.role === 'counselor') {
        query = query.eq('counselorId', profile.uid);
      }

      const { data, error } = await query.order('dateTime', { ascending: false });
      
      if (!error && data) {
        setAppointments(data as Appointment[]);
      }
      setLoading(false);
    };

    fetchAppointments();

    const channel = supabase
      .channel('appointments-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
        },
        () => {
          fetchAppointments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const supabase = getSupabase();
      await supabase
        .from('appointments')
        .update({ status, updatedAt: new Date().toISOString() })
        .eq('id', id);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const saveNotes = async (id: string) => {
    try {
      const supabase = getSupabase();
      await supabase
        .from('appointments')
        .update({ sessionNotes: noteText, updatedAt: new Date().toISOString() })
        .eq('id', id);
      setEditingNotes(null);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="flex justify-center p-20">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand-accent"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
        <div>
          <h1 className="serif text-5xl md:text-7xl mb-4 italic text-brand-text">My Dashboard</h1>
          <p className="text-brand-text-soft text-lg md:text-xl font-light">
            Welcome back, <span className="text-brand-primary font-medium italic">{profile?.displayName?.split(' ')[0]}</span>. Here is your wellness overview.
          </p>
        </div>
        <div className="bg-white px-8 py-5 rounded-[2rem] border border-brand-border shadow-sm flex items-center gap-8 w-full md:w-auto">
           <div className="text-left">
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft mb-2">Account Type</p>
             <p className="text-sm font-bold text-brand-primary uppercase tracking-wider italic">{profile?.role}</p>
           </div>
           <div className="w-px h-10 bg-brand-border" />
           <div className="text-left">
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft mb-2">System Status</p>
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               <p className="text-xs font-bold text-brand-text tracking-tight uppercase">Active & Secure</p>
             </div>
           </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        {/* Main Appointment List */}
        <div className="lg:col-span-8 space-y-10">
          <div className="flex items-center gap-6">
            <h2 className="serif text-3xl italic text-brand-text">Appointments</h2>
            <div className="flex-grow h-px bg-brand-border" />
            <div className="text-[10px] font-bold text-brand-text-soft uppercase tracking-[0.2em]">
              Total sessions ({appointments.length})
            </div>
          </div>

          <div className="space-y-6">
            {appointments.map((apt, i) => (
              <motion.div
                key={apt.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-10 rounded-[2.5rem] border border-brand-border flex flex-col md:flex-row justify-between items-start md:items-center gap-10 group hover:shadow-xl hover:shadow-brand-primary/5 transition-all"
              >
                <div className="flex gap-8 items-center">
                  <div className="flex-none p-5 bg-brand-bg rounded-3xl text-brand-primary border border-brand-primary/10 group-hover:scale-105 transition-transform">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="serif text-2xl font-normal tracking-tight text-brand-text italic">
                        {new Date(apt.dateTime).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                      </h3>
                      <span className={`text-[9px] uppercase font-bold tracking-[0.2em] px-3 py-1 rounded-full ${
                        apt.status === 'approved' ? 'bg-green-50 text-green-600 border border-green-200/50' :
                        apt.status === 'rejected' ? 'bg-red-50 text-red-600 border border-red-200/50' :
                        apt.status === 'completed' ? 'bg-brand-peach/40 text-brand-brown border border-brand-peach' :
                        'bg-orange-50 text-orange-600 border border-orange-200/50'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-6 text-[10px] text-brand-text-soft font-bold uppercase tracking-widest leading-none">
                      <span className="flex items-center gap-2 italic"><Clock className="w-3.5 h-3.5" /> {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="opacity-20">|</span>
                      <span className="flex items-center gap-2 italic">{apt.type} Session</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                  {profile?.role === 'counselor' && apt.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleStatusUpdate(apt.id, 'approved')}
                        className="flex-grow md:flex-grow-0 p-5 bg-green-50 text-green-600 rounded-2xl hover:bg-green-100 transition-colors border border-green-200/50"
                        title="Approve"
                      >
                        <CheckCircle2 className="w-5 h-5 mx-auto" />
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(apt.id, 'rejected')}
                        className="flex-grow md:flex-grow-0 p-5 bg-red-50 text-red-600 rounded-2xl hover:bg-red-100 transition-colors border border-red-200/50"
                        title="Reject"
                      >
                        <XCircle className="w-5 h-5 mx-auto" />
                      </button>
                    </>
                  )}
                  {apt.status === 'approved' && profile?.role === 'counselor' && (
                    <button 
                      onClick={() => handleStatusUpdate(apt.id, 'completed')}
                      className="flex-grow md:flex-grow-0 p-5 bg-brand-primary text-white rounded-2xl hover:bg-brand-primary-dark transition-all shadow-lg shadow-brand-primary/20 font-bold uppercase tracking-widest text-[10px] flex items-center gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5" /> Mark Completed
                    </button>
                  )}
                  {(apt.status === 'completed' || apt.status === 'approved') && profile?.role === 'counselor' && (
                    <button 
                      onClick={() => {
                        setEditingNotes(apt.id);
                        setNoteText(apt.sessionNotes || '');
                      }}
                      className="flex-grow md:flex-grow-0 p-5 bg-brand-peach text-brand-brown rounded-2xl hover:bg-brand-peach/80 transition-all border border-brand-peach"
                      title="Session Notes"
                    >
                      <FileText className="w-5 h-5 mx-auto" />
                    </button>
                  )}
                  {apt.status !== 'completed' && (
                    <button className="flex-grow md:flex-grow-0 p-5 bg-brand-bg text-brand-text-soft rounded-2xl hover:bg-brand-border transition-colors border border-brand-border">
                      <MessageCircle className="w-5 h-5 mx-auto" />
                    </button>
                  )}
                </div>
                
                {editingNotes === apt.id && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="w-full mt-6 p-10 bg-brand-bg rounded-[2.5rem] border border-brand-primary/20"
                  >
                    <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft mb-6 italic">Clinical Session Notes</label>
                    <textarea 
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="w-full bg-white p-8 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-primary/20 mb-8 min-h-[150px] font-light text-brand-text text-sm leading-relaxed"
                      placeholder="Capture key observations and future focus areas..."
                    />
                    <div className="flex gap-4">
                      <button onClick={() => saveNotes(apt.id)} className="bg-brand-primary text-white px-10 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-lg shadow-brand-primary/20">Save Notes</button>
                      <button onClick={() => setEditingNotes(null)} className="px-10 py-4 rounded-xl text-[10px] font-bold uppercase tracking-widest text-brand-text-soft hover:bg-white transition-colors">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
            {appointments.length === 0 && (
              <div className="py-32 text-center bg-white rounded-[3rem] border border-dashed border-brand-border">
                <Calendar className="w-16 h-16 mx-auto mb-6 opacity-10 text-brand-text" />
                <p className="serif text-2xl italic text-brand-text-soft opacity-60">No sessions scheduled yet.</p>
                <button onClick={() => navigate('/counselors')} className="mt-6 text-brand-primary font-bold text-[10px] uppercase tracking-widest hover:underline italic">Book your first session →</button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-brand-accent text-white p-12 rounded-[3rem] shadow-xl shadow-brand-accent/20 relative overflow-hidden">
            <h3 className="serif text-3xl mb-8 italic">Wellness Focus</h3>
            <div className="space-y-8 relative z-10">
              <div className="flex justify-between items-center pb-5 border-b border-white/20">
                <span className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em]">Upcoming</span>
                <span className="text-4xl serif font-light">{appointments.filter(a => a.status === 'approved').length}</span>
              </div>
              <div className="flex justify-between items-center pb-5 border-b border-white/20">
                <span className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em]">Completed</span>
                <span className="text-4xl serif font-light">{appointments.filter(a => a.status === 'completed').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em]">Pending</span>
                <span className="text-4xl serif font-light">{appointments.filter(a => a.status === 'pending').length}</span>
              </div>
            </div>
            <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-brand-border">
            <h3 className="serif text-2xl mb-10 italic text-brand-text">Daily Sanctuary</h3>
            <div className="space-y-6">
              <button 
                onClick={() => navigate('/ai-chat')}
                className="w-full p-6 text-left bg-brand-bg rounded-2xl hover:bg-brand-peach/40 transition-all group border border-transparent hover:border-brand-peach"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform shadow-sm">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-[10px] uppercase tracking-widest text-brand-text">Guided Support</p>
                    <p className="text-xs text-brand-text-soft italic">Open AI Companion</p>
                  </div>
                </div>
              </button>
              <button 
                onClick={() => navigate('/tips')}
                className="w-full p-6 text-left bg-brand-bg rounded-2xl hover:bg-[#D6E0D0]/40 transition-all group border border-transparent hover:border-[#D6E0D0]"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform shadow-sm">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-[10px] uppercase tracking-widest text-brand-text">Wellness Wisdom</p>
                    <p className="text-xs text-brand-text-soft italic">Read Today's Tip</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
