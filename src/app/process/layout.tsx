import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Kacchi Ghani & Bilona Process',
  description:
    'See how Delhi Kolhu Wale cold-presses 100% Sortex-cleaned Rajasthan seeds below 38°C and churns earthen clay-pot Vedic Bilona ghee live in front of you.',
  alternates: { canonical: '/process' },
};

export default function ProcessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
