/**
 * Generates a click-to-WhatsApp (wa.me) link with a pre-filled reminder message.
 * No WhatsApp Business API is used in the MVP.
 */
export function buildWhatsAppReminderUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
