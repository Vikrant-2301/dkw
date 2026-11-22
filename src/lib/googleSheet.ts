import { OrderSheetPayload, GOOGLE_APPS_SCRIPT_TEMPLATE } from './googleSheetTemplate';
export type { OrderSheetPayload };
export { GOOGLE_APPS_SCRIPT_TEMPLATE };

export async function getGoogleSheetWebhookUrl(): Promise<string | null> {
  // First check settings from MongoDB, then fall back to env
  try {
    const { getSettingsCollection } = await import('@/lib/mongodb');
    const settingsCol = await getSettingsCollection();
    const doc = await settingsCol.findOne({ key: 'google_sheet_webhook' });
    if (doc?.url && typeof doc.url === 'string') {
      return doc.url.trim();
    }
  } catch {
    // fallback to env
  }
  return process.env.GOOGLE_SHEET_WEBHOOK_URL || null;
}

export async function syncOrderToGoogleSheet(
  order: OrderSheetPayload
): Promise<{ success: boolean; error?: string }> {
  try {
    const webhookUrl = await getGoogleSheetWebhookUrl();
    if (!webhookUrl) {
      return {
        success: false,
        error: 'Google Sheet webhook URL is not configured yet.',
      };
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      const text = await response.text();
      return { success: false, error: `Google Sheets API returned status ${response.status}: ${text}` };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error syncing order to Google Sheet:', message);
    return { success: false, error: message };
  }
}
