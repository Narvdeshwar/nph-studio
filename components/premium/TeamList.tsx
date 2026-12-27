'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { TextMask } from '@/components/premium/TextMask';
import { useLanguage } from '@/lib/i18n';


const TEAM_META = [
  {
    initials: 'N',
    color: '#FF5A36',
    image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=200&auto=format&fit=crop',
    linkedin: 'https://www.linkedin.com/company/nph-studio'
  },
  {
    initials: 'HP',
    color: '#7C3AED',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200&auto=format&fit=crop',
    linkedin: 'https://www.linkedin.com/company/nph-studio'
  },
  {
    initials: 'PS',
    color: '#161616',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',
    linkedin: 'https://www.linkedin.com/company/nph-studio'
  }
];

interface TeamMember {
  name: string;
  role: string;
  description: string;
  initials: string;
  color: string;
  image?: string;
  linkedin?: string;
}

function TeamCard({ member, index }: { member: TeamMember, index: number }) {
  const { lang, t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="relative rounded-[32px] p-8 sm:p-12 border border-border bg-surface flex flex-col sm:flex-row gap-8 items-center sm:items-start group overflow-hidden"
    >
      {/* Optimized Hover Glow */}
      <div
        className="absolute top-0 right-0 w-96 h-96 opacity-0 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none"
        style={{ background: `radial-gradient(circle at center, ${member.color}, transparent 70%)` }}
      />

      {/* Avatar / Photo */}
      <div className="w-32 h-32 flex-shrink-0 rounded-full bg-zinc-100 flex items-center justify-center text-3xl font-black text-foreground shadow-inner relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
        <div className="absolute inset-0 opacity-10" style={{ backgroundColor: member.color }} />
        {member.image ? (
          <Image src={member.image} alt={member.name} fill unoptimized className="object-cover relative z-10" />
        ) : (
          <span className="relative z-10">{member.initials}</span>
        )}
      </div>

      <div className="flex-1 text-center sm:text-left z-10">
        <span className="text-muted text-sm font-bold uppercase tracking-widest mb-2 block">{member.role}</span>
        <h3
          className={`text-3xl sm:text-4xl font-black uppercase mb-4 text-foreground ${
            lang === 'hi' ? 'leading-[1.22] tracking-normal' : 'tracking-tighter'
          }`}
        >
          {member.name}
        </h3>
        <p className="text-muted leading-relaxed text-lg max-w-2xl mb-6">{member.description}</p>
        
        {member.linkedin && (
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors">
            {t.teamPage.viewLinkedin} <span className="text-lg leading-none">↗</span>
          </a>
        )}
      </div>

    </motion.div>
  );
}

export function TeamList() {
  const { lang, t } = useLanguage();

  const team: TeamMember[] = t.teamPage.members.map((m, idx) => ({
    name: m.name,
    role: m.role,
    description: m.bio,
    initials: TEAM_META[idx]?.initials ?? 'NP',
    color: TEAM_META[idx]?.color ?? '#FF5A36',
    image: TEAM_META[idx]?.image,
    linkedin: TEAM_META[idx]?.linkedin,
  }));

  return (
    <>
      {/* Team Page Header */}
      <section className="relative pt-[25vh] pb-[5vh] px-8 sm:px-20 text-center bg-background z-20">
        <h1
          key={lang}
          className={`text-[12vw] sm:text-[8vw] font-bold uppercase mb-6 flex flex-col items-center ${
            lang === 'hi'
              ? 'leading-[1.22] tracking-normal'
              : 'leading-[0.85] tracking-tighter'
          }`}
        >
          <TextMask>{t.teamPage.headerTitle1}</TextMask>
          <TextMask delay={0.1}>{t.teamPage.headerTitle2}</TextMask>
        </h1>
        <p className="text-muted text-xl max-w-2xl mx-auto uppercase tracking-widest font-medium">
          {t.teamPage.headerSubtitle}
        </p>
      </section>

      <section className="w-full bg-background relative z-10 py-32">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col gap-8">
            {team.map((member, i) => (
              <TeamCard key={i} member={member} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
