import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop Pure Cold-Pressed Oils & Vedic Bilona Ghee',
  description:
    'Browse 100% pure Kacchi Ghani mustard oil, yellow & white mustard oil, sesame oil, coconut oil, badam rogan, and A2 Gir Cow Bilona ghee. Free same-day delivery in Delhi NCR.',
  alternates: { canonical: '/shop' },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
