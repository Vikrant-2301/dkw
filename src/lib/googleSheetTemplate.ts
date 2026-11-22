export interface OrderSheetPayload {
  orderId: string;
  date: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  itemsSummary: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  notes?: string;
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `
/**
 * Delhi Kolhu Wale (DKW) - Order Sync Script
 * 1. Open your Google Sheet
 * 2. Click Extensions -> Apps Script
 * 3. Replace all code with this snippet
 * 4. Click Deploy -> New deployment
 * 5. Select type: "Web app"
 * 6. Set Description: "DKW Order Webhook"
 * 7. Set Execute as: "Me"
 * 8. Set Who has access: "Anyone"
 * 9. Click Deploy, authorize access, and copy the Web App URL into the DKW Admin Panel!
 */

function setupSheetHeaders() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Order ID",
      "Date & Time",
      "Customer Name",
      "Phone",
      "Email",
      "Delivery Address",
      "City",
      "State",
      "Pincode",
      "Ordered Items",
      "Subtotal (₹)",
      "Shipping Fee (₹)",
      "Total Amount (₹)",
      "Payment Method",
      "Status",
      "Notes"
    ]);
    sheet.getRange(1, 1, 1, 16).setFontWeight("bold").setBackground("#5A171D").setFontColor("#FFE2A0");
    sheet.setFrozenRows(1);
  }
}

function doPost(e) {
  try {
    setupSheetHeaders();
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.orderId || "",
      data.date || new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      data.customerName || "",
      "'" + (data.phone || ""),
      data.email || "",
      data.address || "",
      data.city || "",
      data.state || "",
      "'" + (data.pincode || ""),
      data.itemsSummary || "",
      data.subtotal || 0,
      data.shippingFee || 0,
      data.total || 0,
      data.paymentMethod || "",
      data.status || "Pending Confirmation",
      data.notes || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success", orderId: data.orderId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`.trim();
