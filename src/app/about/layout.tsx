import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us — Live Cold-Pressed Oil Mill in Krishna Nagar, Delhi',
  description:
    'Learn about Delhi Kolhu Wale (DKW): आँखों के सामने निकलता, भरोसे से बिकता है. Honest, chemical-free cold-pressed oils and Vedic Bilona ghee in East Delhi.',
  alternates: { canonical: '/about' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
