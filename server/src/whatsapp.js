import axios from 'axios';

export async function sendWhatsApp({ phone, name, type, expiryDate }) {
  const number = `91${phone}`;
  if (!process.env.WHATSAPP_PHONE_NUMBER_ID || !process.env.WHATSAPP_ACCESS_TOKEN) {
    console.log(`[WhatsApp preview] ${type} message queued for ${name} (${number})${expiryDate ? `, expires ${expiryDate.toDateString()}` : ''}`);
    return { delivered: false, mode: 'preview' };
  }
  await axios.post(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    messaging_product: 'whatsapp', to: number, type: 'template',
    template: { name: process.env.WHATSAPP_TEMPLATE_NAME, language: { code: 'en' } }
  }, { headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}` } });
  return { delivered: true };
}
