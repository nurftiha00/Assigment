import React, { useEffect, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Search, Star } from 'lucide-react';

const Counselors: React.FC = () => {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const supabase = getSupabase();
    const fetchCounselors = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'counselor');
      
      if (!error && data) {
        setCounselors(data as UserProfile[]);
      }
      setLoading(false);
    };

    fetchCounselors();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: 'role=eq.counselor'
        },
        () => {
          fetchCounselors();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredCounselors = counselors.filter(c => 
    c.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.specialization?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:p-10">
      <div className="mb-16">
        <h1 className="serif text-5xl md:text-7xl mb-6 italic text-brand-text">Professional Counselors</h1>
        <p className="text-brand-text-soft max-w-xl text-lg md:text-xl font-light leading-relaxed">
          Connect with vetted experts dedicated to your mental well-being. Browse by specialization and book a session that fits your schedule.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-2xl mb-20 group">
        <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-brand-text-soft w-6 h-6 group-focus-within:text-brand-primary transition-colors" />
        <input
          type="text"
          placeholder="Search by name or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white pl-20 pr-8 py-6 rounded-[2.5rem] border border-brand-border focus:border-brand-primary-dark outline-none transition-all shadow-sm shadow-brand-primary/5 font-light text-lg"
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand-primary"></div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredCounselors.map((counselor, i) => (
            <motion.div
              key={counselor.uid}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-[3rem] overflow-hidden border border-brand-border hover:shadow-2xl hover:shadow-brand-primary/10 transition-all group flex flex-col"
            >
              <div className="p-10 flex-grow">
                <div className="flex items-start justify-between mb-8">
                  <div className="relative">
                    <img
                      src={counselor.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(counselor.displayName)}`}
                      alt={counselor.displayName}
                      className="w-24 h-24 rounded-[2rem] object-cover shadow-lg border-4 border-brand-bg transition-transform group-hover:scale-105"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-brand-primary text-white p-2 rounded-xl border-4 border-white">
                      <Star className="w-4 h-4 fill-white" />
                    </div>
                  </div>
                  <div className="bg-brand-bg px-4 py-2 rounded-full border border-brand-border flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-brand-text-soft uppercase tracking-widest leading-none">Available</span>
                  </div>
                </div>

                <h3 className="serif text-3xl mb-2 text-brand-text italic group-hover:text-brand-primary transition-colors">{counselor.displayName}</h3>
                <p className="text-brand-text-soft text-sm line-clamp-3 font-light leading-relaxed mb-8">
                  {counselor.bio || "Bringing warmth and professional clinical expertise to every session. Specialized in holistic emotional wellness."}
                </p>

                <div className="flex flex-wrap gap-2 mb-8">
                  {counselor.specialization?.map(spec => (
                    <span key={spec} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-brown bg-brand-peach/40 px-3 py-1.5 rounded-xl">
                      {spec}
                    </span>
                  ))}
                  {(!counselor.specialization || counselor.specialization.length === 0) && (
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft bg-brand-bg px-3 py-1.5 rounded-xl">General Practitioner</span>
                  )}
                </div>
              </div>

              <div className="px-10 pb-10 flex items-center justify-between mt-auto">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase text-brand-text-soft font-bold tracking-widest leading-none mb-2 opacity-60 italic">Session Rate</span>
                  <div className="text-brand-text">
                    <span className="text-xl font-bold font-serif">$65</span>
                    <span className="text-xs font-light text-brand-text-soft"> / 50min</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/book/${counselor.uid}`)}
                  className="bg-brand-primary text-white px-8 py-4 rounded-2xl hover:bg-brand-primary-dark transition-all shadow-xl shadow-brand-primary/20 font-bold text-sm tracking-wide"
                >
                  Book Session
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Counselors;
