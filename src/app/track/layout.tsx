import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Check live delivery status of your Delhi Kolhu Wale cold-pressed oil or Bilona ghee order.',
  alternates: { canonical: '/track' },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
