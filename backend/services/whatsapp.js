/**
 * whatsapp.js — WhatsApp Notification Service for Radiant Wears
 * Dispatches real-time order alerts to store owner: +91 8160793312
 */

export const STORE_OWNER_WHATSAPP = '918160793312'; // +91 8160793312

/**
 * Format order details into a clean WhatsApp markdown message
 */
export function formatOrderWhatsAppMessage(order) {
  const {
    orderId,
    customer = {},
    items = [],
    shipping = {},
    payment = {},
    totals = {},
    createdAt
  } = order;

  const customerName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || 'Valued Customer';
  const customerPhone = customer.phone || 'Not provided';
  const customerEmail = customer.email || 'Not provided';

  const address = customer.address || shipping.address || '';
  const city = customer.city || '';
  const state = customer.state || '';
  const zip = customer.zip || '';
  const country = customer.country || 'India';

  const itemsFormatted = items.map((it, idx) => {
    const qty = it.quantity || 1;
    const size = it.size ? ` [Size: ${it.size}]` : '';
    const color = it.color ? ` [Color: ${it.color}]` : '';
    const price = it.price ? ` - ₹${(it.price * qty).toLocaleString('en-IN')}` : '';
    return `${idx + 1}. *${it.name}* x${qty}${size}${color}${price}`;
  }).join('\n');

  const totalAmount = totals.total 
    ? (typeof totals.total === 'number' ? `₹${totals.total.toLocaleString('en-IN')}` : totals.total)
    : 'N/A';

  const paymentMethod = payment.method 
    ? payment.method.toUpperCase().replace('_', ' ')
    : 'CASH ON DELIVERY';

  const timeString = createdAt 
    ? new Date(createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
    : new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

  return `🛍️ *NEW ORDER RECEIVED — RADIANT WEARS*
━━━━━━━━━━━━━━━━━━━━
📦 *Order ID:* ${orderId}
📅 *Date:* ${timeString}

👤 *Customer Details:*
• *Name:* ${customerName}
• *Phone:* ${customerPhone}
• *Email:* ${customerEmail}

📍 *Delivery Address:*
${address}
${city}${city && state ? ', ' : ''}${state} - ${zip}
${country}

🛒 *Ordered Items (${items.length}):*
${itemsFormatted}

💳 *Payment Mode:* ${paymentMethod}
💰 *Total Amount:* *${totalAmount}*
━━━━━━━━━━━━━━━━━━━━
⚡ _Radiant Wears Automated Store Alert_`;
}

/**
 * Generates the direct WhatsApp click-to-chat URL
 */
export function getWhatsAppDirectUrl(messageText, phone = STORE_OWNER_WHATSAPP) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(messageText)}`;
}

/**
 * Dispatches notification to store owner phone via configured gateways
 */
export async function sendWhatsAppNotification(order) {
  const message = formatOrderWhatsAppMessage(order);
  const directLink = getWhatsAppDirectUrl(message, STORE_OWNER_WHATSAPP);

  console.log('\n============================================================');
  console.log(`📲 [WHATSAPP ORDER NOTIFICATION TO +91 8160793312]`);
  console.log('============================================================');
  console.log(message);
  console.log('============================================================\n');

  let automatedSent = false;
  let gatewayError = null;

  // 1. Check if CallMeBot API Key is present for automated free WhatsApp delivery
  const callMeBotKey = process.env.CALLMEBOT_API_KEY;
  if (callMeBotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=+${STORE_OWNER_WHATSAPP}&text=${encodeURIComponent(message)}&apikey=${callMeBotKey}`;
      const res = await fetch(url, { method: 'GET' });
      if (res.ok) {
        console.log(`[WhatsApp Service] CallMeBot message delivered to +91 8160793312`);
        automatedSent = true;
      } else {
        const text = await res.text();
        console.warn(`[WhatsApp Service] CallMeBot returned status ${res.status}:`, text);
      }
    } catch (err) {
      console.warn(`[WhatsApp Service] CallMeBot dispatch failed:`, err.message);
      gatewayError = err.message;
    }
  }

  // 2. Check if a custom WhatsApp Webhook URL is set
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl && !automatedSent) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: STORE_OWNER_WHATSAPP,
          message,
          order
        })
      });
      if (res.ok) {
        automatedSent = true;
        console.log(`[WhatsApp Service] Webhook notification delivered.`);
      }
    } catch (err) {
      console.warn(`[WhatsApp Service] Webhook dispatch failed:`, err.message);
    }
  }

  return {
    success: true,
    targetPhone: `+${STORE_OWNER_WHATSAPP}`,
    message,
    whatsappDirectUrl: directLink,
    automatedSent,
    gatewayError
  };
}
