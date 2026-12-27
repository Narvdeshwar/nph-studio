import { Metadata } from 'next';
import { Footer } from '@/components/premium/Footer';
import { TeamList } from '@/components/premium/TeamList';

export const metadata: Metadata = {
  title: "Our Team | NPH Studio",
  description: "Meet the founder-led engineering team behind NPH Studio. We are highly specialized full-stack engineers building scalable products.",
  alternates: {
    canonical: 'https://www.nph-studio.in/team',
  },
  openGraph: {
    url: 'https://www.nph-studio.in/team',
    title: 'The Engineers | NPH Studio',
    description: 'Meet the founder-led engineering team behind NPH Studio.',
  }
};

export default function TeamPage() {
  return (
    <div className="relative bg-background text-foreground min-h-screen font-sans">
      {/* Team Page Header + Roster */}
      <TeamList />

      <Footer />
    </div>
  );
}
