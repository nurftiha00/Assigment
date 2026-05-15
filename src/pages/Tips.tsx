import React, { useEffect, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { Tip } from '../types';
import { motion } from 'motion/react';
import { BookOpen, Brain, Zap, Heart, Users, Shield } from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Stress Management': <Zap className="w-5 h-5" />,
  'Anxiety': <Brain className="w-5 h-5" />,
  'Self-Confidence': <Shield className="w-5 h-5" />,
  'Study Pressure': <BookOpen className="w-5 h-5" />,
  'Family Problems': <Users className="w-5 h-5" />,
  'Emotional Control': <Heart className="w-5 h-5" />,
};

const Tips: React.FC = () => {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    const fetchTips = async () => {
      const { data, error } = await supabase
        .from('tips')
        .select('*')
        .order('createdAt', { ascending: false });
      
      if (!error && data) {
        setTips(data as Tip[]);
      }
      setLoading(false);
    };

    fetchTips();

    const channel = supabase
      .channel('tips-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tips' },
        () => fetchTips()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const categories = Array.from(new Set(tips.map(t => t.category)));
  const filteredTips = selectedCategory ? tips.filter(t => t.category === selectedCategory) : tips;

  // Add some fallback tips if database is empty
  const defaultTips: Partial<Tip>[] = [
    {
      id: 'default-1',
      title: "The 4-7-8 Breathing Technique",
      content: "Breathe in for 4 seconds, hold for 7, and exhale for 8. This simple practice regulates your nervous system and reduces immediate stress.",
      category: "Stress Management"
    },
    {
      id: 'default-2',
      title: "Morning Journaling",
      content: "Spend 5 minutes every morning writing down your thoughts, no matter how small. It helps clear mental clutter and focus on your goals.",
      category: "Emotional Control"
    },
    {
      id: 'default-3',
      title: "Setting Small Boundaries",
      content: "Learn to say 'no' to one small thing today. Protecting your time is a form of self-respect that builds long-term confidence.",
      category: "Self-Confidence"
    }
  ];

  const displayTips = tips.length > 0 ? filteredTips : defaultTips;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:p-10">
      <div className="text-center mb-20">
        <h1 className="serif text-5xl md:text-7xl mb-6 italic text-brand-text">Wellness Resources</h1>
        <p className="text-brand-text-soft max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
          Simple strategies and bite-sized wisdom to help you navigate life's challenges with grace and resilience.
        </p>
      </div>

      {/* Category Pills */}
      {tips.length > 0 && (
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
              !selectedCategory ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'bg-white border border-brand-border text-brand-text-soft hover:border-brand-primary'
            }`}
          >
            All Tips
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                selectedCategory === cat ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' : 'bg-white border border-brand-border text-brand-text-soft hover:border-brand-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading && tips.length === 0 ? (
        <div className="flex justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand-primary"></div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayTips.map((tip, i) => (
            <motion.div
              key={tip.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-10 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-brand-primary/5 transition-all border border-brand-border flex flex-col group"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-primary group-hover:scale-110 transition-transform">
                  {CATEGORY_ICONS[tip.category!] || <Zap className="w-6 h-6" />}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-text-soft">{tip.category}</span>
              </div>
              <h3 className="serif text-2xl mb-4 text-brand-text leading-snug group-hover:text-brand-primary transition-colors italic">{tip.title}</h3>
              <p className="text-brand-text-soft leading-relaxed font-light mb-10 flex-grow text-sm">
                {tip.content}
              </p>
              <div className="pt-8 border-t border-dashed border-brand-border flex items-center justify-between">
                <button className="text-brand-primary font-bold text-xs uppercase tracking-widest hover:translate-x-1 transition-transform flex items-center gap-2">
                  Read more →
                </button>
                <Heart className="w-4 h-4 text-brand-accent opacity-20 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tips;
