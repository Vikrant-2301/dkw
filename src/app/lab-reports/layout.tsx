import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lab Reports & Purity Testing',
  description:
    'Verified purity, zero argemone, zero mineral oil, and natural fatty acid profiles for Delhi Kolhu Wale cold-pressed oils and Bilona ghee.',
  alternates: { canonical: '/lab-reports' },
};

export default function LabReportsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
