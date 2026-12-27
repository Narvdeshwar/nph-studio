import { Metadata } from 'next';
import { Footer } from '@/components/premium/Footer';
import { ServicesList } from '@/components/premium/ServicesList';

export const metadata: Metadata = {
  title: "Services & Pricing | NPH Studio",
  description: "Transparent pricing for full-stack product development. Explore our packages for Landing Pages, Full-Stack MVPs, and AI/RAG integrations.",
  alternates: {
    canonical: 'https://www.nph-studio.in/services',
  },
  openGraph: {
    url: 'https://www.nph-studio.in/services',
    title: 'Services & Pricing | NPH Studio',
    description: 'Explore premium engineering services: Landing Pages, MVPs, and RAG/AI Pipelines.',
  }
};

export default function ServicesPage() {
  return (
    <div className="relative bg-background text-foreground min-h-screen font-sans">
      {/* Services Page Header + Pricing/Tiers */}
      <ServicesList />

      <Footer />
    </div>
  );
}
