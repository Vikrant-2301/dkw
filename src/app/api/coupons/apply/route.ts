import { NextRequest, NextResponse } from 'next/server';
import { getCouponsCollection } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, subtotal = 0 } = body;

    const cleanCode = (code || '').trim().toUpperCase();

    if (!cleanCode) {
      return NextResponse.json({ success: false, message: 'Please enter a coupon code.' }, { status: 400 });
    }

    const numericSubtotal = Number(subtotal) || 0;

    // Check database coupons
    let coupon: any = null;
    try {
      const couponsCol = await getCouponsCollection();
      coupon = await couponsCol.findOne({ code: cleanCode });
    } catch (err) {
      console.warn('MongoDB coupons lookup failed, falling back to defaults:', err);
    }

    // Default built-in coupons for DKW
    if (!coupon) {
      if (cleanCode === 'DKW10' || cleanCode === 'PURE10') {
        coupon = {
          code: cleanCode,
          discountType: 'percentage',
          discountValue: 10,
          minOrderValue: 0,
          isActive: true,
        };
      } else if (cleanCode === 'DELHIKOLHU') {
        coupon = {
          code: cleanCode,
          discountType: 'percentage',
          discountValue: 15,
          minOrderValue: 500,
          isActive: true,
        };
      }
    }

    if (!coupon) {
      return NextResponse.json({ success: false, message: 'Invalid or unrecognized coupon code. Try DKW10' }, { status: 404 });
    }

    if (!coupon.isActive) {
      return NextResponse.json({ success: false, message: 'This coupon is currently inactive.' }, { status: 400 });
    }

    // Check expiry
    if (coupon.expiryDate) {
      const expDate = new Date(coupon.expiryDate);
      expDate.setHours(23, 59, 59, 999);
      if (new Date() > expDate) {
        return NextResponse.json({ success: false, message: 'This coupon has expired.' }, { status: 400 });
      }
    }

    // Check usage limit
    if (coupon.usageLimit && typeof coupon.usageLimit === 'number') {
      if ((coupon.usageCount || 0) >= coupon.usageLimit) {
        return NextResponse.json({ success: false, message: 'Coupon usage limit has been reached.' }, { status: 400 });
      }
    }

    // Check minimum order value
    if (coupon.minOrderValue && numericSubtotal < coupon.minOrderValue) {
      return NextResponse.json({
        success: false,
        message: `Minimum order value of ₹${coupon.minOrderValue} required for this coupon (Current: ₹${numericSubtotal}).`,
      }, { status: 400 });
    }

    // Calculate discount amount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((numericSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountCap && coupon.maxDiscountCap > 0) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscountCap);
      }
    } else {
      // Fixed flat discount
      discountAmount = Math.min(numericSubtotal, coupon.discountValue);
    }

    const descMsg =
      coupon.discountType === 'percentage'
        ? `${coupon.discountValue}% discount applied! Saved ₹${discountAmount}`
        : `Flat ₹${discountAmount} discount applied!`;

    return NextResponse.json({
      success: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      message: descMsg,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
