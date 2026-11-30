import nodemailer from 'nodemailer';
import { SITE_CONFIG } from '@/config/site';

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  date: string;
}

export async function getEmailConfig() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER || 'delhikolhuwale@gmail.com';
  const pass = (process.env.SMTP_PASS || 'snbnubmxykzmdqlz').replace(/\s+/g, '');
  const from = process.env.SMTP_FROM || `"Delhi Kolhu Wale" <${user}>`;
  const adminEmail = process.env.ADMIN_EMAIL || user;

  return { host, port, user, pass, from, adminEmail };
}

export function createTransporter(config: { host: string; port: number; user: string; pass: string }) {
  if (!config.host || !config.user || !config.pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

export async function sendOrderEmails(order: OrderEmailData): Promise<{ customerSent: boolean; adminSent: boolean; error?: string }> {
  try {
    const config = await getEmailConfig();
    const transporter = createTransporter(config);

    if (!transporter) {
      console.log(`[Email Simulation] SMTP not fully configured. Order #${order.orderId} recorded.`);
      return { customerSent: false, adminSent: false, error: 'SMTP credentials not configured yet' };
    }

    const itemsRowsHtml = order.items
      .map(
        (it) => `
        <tr style="border-bottom: 1px solid #F1E5D1;">
          <td style="padding: 12px 8px; font-weight: bold; color: #321B12;">${it.name} <span style="font-weight: normal; color: #765C4A; font-size: 12px;">(${it.size})</span></td>
          <td style="padding: 12px 8px; text-align: center; color: #5A171D; font-weight: bold;">x${it.quantity}</td>
          <td style="padding: 12px 8px; text-align: right; color: #321B12;">₹${it.price}</td>
          <td style="padding: 12px 8px; text-align: right; font-weight: bold; color: #5A171D;">₹${it.total}</td>
        </tr>
      `
      )
      .join('');

    // 1. Customer Confirmation Email (if customer provided email)
    let customerSent = false;
    if (order.email && order.email.includes('@')) {
      try {
        await transporter.sendMail({
          from: config.from,
          to: order.email,
          subject: `✅ Order Confirmed #${order.orderId} — Delhi Kolhu Wale`,
          html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #FFF9ED; border: 1px solid #E8D5B5; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(90, 23, 29, 0.08);">
              <div style="background: #5A171D; padding: 24px; text-align: center; color: #FFE2A0;">
                <h1 style="margin: 0; font-size: 26px; font-family: Georgia, serif; letter-spacing: 0.05em;">DELHI KOLHU WALE</h1>
                <p style="margin: 6px 0 0; font-size: 13px; color: #F4C75F; font-weight: 600;">दिल्ली कोल्हू वाले · आँखों के सामने निकलता, भरोसे से बिकता है</p>
              </div>

              <div style="padding: 28px 24px;">
                <div style="background: #E8F5E9; border: 1px solid #C8E6C9; border-radius: 10px; padding: 14px 18px; margin-bottom: 24px;">
                  <h2 style="margin: 0 0 6px; color: #2E7D32; font-size: 18px;">धन्यवाद, आपका ऑर्डर प्राप्त हो गया है!</h2>
                  <p style="margin: 0; color: #388E3C; font-size: 13px;">Order <strong>#${order.orderId}</strong> is confirmed. Our workshop will pack your fresh, unadulterated oils & ghee.</p>
                </div>

                <div style="background: #FFFFFF; border: 1px solid #E8D5B5; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                  <h3 style="margin: 0 0 14px; font-size: 15px; color: #5A171D; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #F4A51C; padding-bottom: 6px;">Order Details</h3>
                  <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                    <thead>
                      <tr style="background: #FAF0DC; color: #765C4A; font-size: 12px;">
                        <th style="padding: 8px; text-align: left;">Product</th>
                        <th style="padding: 8px; text-align: center;">Qty</th>
                        <th style="padding: 8px; text-align: right;">Price</th>
                        <th style="padding: 8px; text-align: right;">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsRowsHtml}
                    </tbody>
                  </table>

                  <div style="margin-top: 16px; border-top: 1px dashed #E8D5B5; padding-top: 12px; font-size: 13px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #555;">
                      <span>Subtotal:</span>
                      <span>₹${order.subtotal}</span>
                    </div>
                    ${order.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #2E7D32;">
                      <span>Coupon Discount:</span>
                      <span>-₹${order.discount}</span>
                    </div>` : ''}
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #555;">
                      <span>Shipping Fee:</span>
                      <span>${order.shippingFee === 0 ? '<strong style="color: #2E7D32;">FREE</strong>' : `₹${order.shippingFee}`}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: bold; color: #5A171D; border-top: 1px solid #E8D5B5; padding-top: 8px;">
                      <span>Total Amount:</span>
                      <span>₹${order.total}</span>
                    </div>
                  </div>
                </div>

                <div style="background: #FAF0DC; border: 1px solid #E8D5B5; border-radius: 12px; padding: 16px; font-size: 13px; color: #4A2916;">
                  <h4 style="margin: 0 0 8px; color: #5A171D;">Delivery Address:</h4>
                  <p style="margin: 0; line-height: 1.6;">
                    <strong>${order.customerName}</strong><br />
                    ${order.address}, ${order.city}, ${order.state} - ${order.pincode}<br />
                    Phone: ${order.phone}
                  </p>
                </div>

                <div style="margin-top: 24px; text-align: center; font-size: 12px; color: #8A7E6E;">
                  <p style="margin: 0 0 6px;">Questions? Call us at <strong>${SITE_CONFIG.contact.phone}</strong> or reply to this email.</p>
                  <p style="margin: 0;">Store Address: ${SITE_CONFIG.address.full}</p>
                </div>
              </div>
            </div>
          `,
        });
        customerSent = true;
      } catch (err) {
        console.error('Customer confirmation email failed:', err);
      }
    }

    // 2. Admin Alert Email (Store Owner)
    let adminSent = false;
    const adminRecipient = config.adminEmail;
    if (adminRecipient) {
      try {
        await transporter.sendMail({
          from: config.from,
          to: adminRecipient,
          subject: `🔔 NEW ORDER #${order.orderId} — ₹${order.total} from ${order.customerName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; background: #FFF8E7; border: 2px solid #5A171D; border-radius: 12px;">
              <h2 style="color: #5A171D; margin-top: 0;">New DKW Store Order Placed!</h2>
              <p><strong>Order ID:</strong> ${order.orderId}</p>
              <p><strong>Customer:</strong> ${order.customerName} (<a href="tel:${order.phone}">${order.phone}</a>)</p>
              <p><strong>Delivery Address:</strong> ${order.address}, ${order.city} - ${order.pincode}</p>
              <p><strong>Total Amount:</strong> <span style="font-size: 18px; color: #2E7D32; font-weight: bold;">₹${order.total}</span> (${order.paymentMethod})</p>
              
              <h3>Items:</h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                ${itemsRowsHtml}
              </table>

              <div style="margin-top: 20px; padding: 12px; background: #fff; border: 1px solid #E8D5B5; border-radius: 8px;">
                <a href="https://wa.me/91${order.phone.replace(/[^0-9]/g, '').slice(-10)}?text=${encodeURIComponent(`Hello ${order.customerName}, this is Delhi Kolhu Wale regarding your order #${order.orderId}.`)}" style="display: inline-block; padding: 10px 18px; background: #25D366; color: white; text-decoration: none; font-weight: bold; border-radius: 6px;">
                  Open WhatsApp Chat with Customer
                </a>
              </div>
            </div>
          `,
        });
        adminSent = true;
      } catch (err) {
        console.error('Admin order alert email failed:', err);
      }
    }

    return { customerSent, adminSent };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Error sending order emails:', msg);
    return { customerSent: false, adminSent: false, error: msg };
  }
}
