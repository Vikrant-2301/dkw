export interface ProductVolume {
  size: string;
  price: number;
  originalPrice: number;
  packaging: string;
  inStock?: boolean;
}

export type ProductCategory = 'oil' | 'ghee' | 'all';

export interface Product {
  id: string;
  name: string;
  hindiName: string;
  slug: string;
  category: ProductCategory;
  availableTypes?: string; // e.g. 'लकड़ी का कोल्हू (Wood Pressed) व कच्ची घानी (Cold Pressed)' or 'गाय का बिलोना' / 'भैंस का बिलोना'
  sourcingNote?: string; // e.g. 'राजस्थान की 100% सॉर्टेक्स साफ सरसों'
  shortDesc: string;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
  featured: boolean;
  bestSeller: boolean;
  specialOffer?: string;
  isSpecialOffer?: boolean;
  specialDiscountPercent?: number;
  image: string;
  bottleImage?: string;
  showcaseImage?: string;
  additionalImages?: string[];
  volumes: ProductVolume[];
  benefits: string[];
  processHighlight: string;
  smokePoint?: string;
  nutritionalInfo?: {
    energy?: string;
    fat?: string;
    saturatedFat?: string;
    mufa?: string;
    pufa?: string;
    cholesterol?: string;
    vitamins?: string;
  };
  extractionDetails?: {
    method?: string;
    temperature?: string;
    rpm?: string;
    seedOrigin?: string;
    type?: string;
    pressType?: string;
  };
  labReportSummary?: {
    purity?: string;
    adulteration?: string;
    argemone?: string;
    freeFattyAcid?: string;
  };
}

export interface CartItem {
  product: Product;
  selectedVolume: ProductVolume;
  quantity: number;
}

export interface CustomerOrder {
  orderId: string;
  date: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  deliveryType?: 'standard' | 'delhi-express';
  paymentMethod: string;
  items: CartItem[];
  itemsSummary?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  notes?: string;
  status: 'pending_confirmation' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'Confirmed' | 'Processing' | 'Shipped';
  createdAt?: string | Date;
  dateFormatted?: string;
  googleSheetSynced?: boolean;
}

export interface CouponUsageRecord {
  orderId: string;
  customerName: string;
  phone: string;
  discountAmount: number;
  usedAt: string;
}

export interface Coupon {
  _id?: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscountCap?: number | null;
  expiryDate?: string | null;
  usageLimit?: number | null;
  usageCount: number;
  isActive: boolean;
  usedBy?: CouponUsageRecord[];
  createdAt: string;
  updatedAt?: string;
}
