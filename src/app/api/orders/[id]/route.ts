import { NextRequest, NextResponse } from 'next/server';
import { getOrdersCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { status, adminNotes } = body;

    const ordersCol = await getOrdersCollection();
    const updateFields: Record<string, unknown> = { updatedAt: new Date() };

    if (status) updateFields.status = status;
    if (typeof adminNotes === 'string') updateFields.adminNotes = adminNotes;

    const result = await ordersCol.updateOne(
      { orderId: id },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, updated: updateFields });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const ordersCol = await getOrdersCollection();
    const order = await ordersCol.findOne({ orderId: id.toUpperCase() });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        shippingFee: order.shippingFee,
        total: order.total,
        paymentMethod: order.paymentMethod,
        status: order.status,
        dateFormatted: order.dateFormatted,
        createdAt: order.createdAt,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
