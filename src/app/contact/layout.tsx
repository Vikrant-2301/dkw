import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact & Visit Our Krishna Nagar, Delhi Store',
  description:
    'Visit Delhi Kolhu Wale at A1/10, Near Chhachi Building, Main Road, Krishna Nagar, Delhi 110051. Open all 7 days, 9 AM – 11 PM. Call +91 9599207645.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
