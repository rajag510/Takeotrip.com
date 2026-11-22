export type Mail = { to: string; subject: string; text: string };

export interface Notifier {
  email(mail: Mail): Promise<boolean>;
  whatsapp(toDigits: string, body: string): Promise<boolean>;
  whatsappEnabled(): boolean;
}

export function createNotifier(env: NodeJS.ProcessEnv = process.env): Notifier {
  const resendKey = env.RESEND_API_KEY || '';
  const from = env.VISA_EMAIL_FROM || '';
  const waToken = env.WHATSAPP_TOKEN || '';
  const waPhone = env.WHATSAPP_PHONE_ID || '';
  const waTemplate = env.WHATSAPP_TEMPLATE || '';
  const waLang = env.WHATSAPP_TEMPLATE_LANG || 'en';
  return {
    whatsappEnabled: () => Boolean(waToken && waPhone && waTemplate),
    async email(mail) {
      if (!resendKey || !from) return false;
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${resendKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from, to: mail.to, subject: mail.subject, text: mail.text }),
      });
      return response.ok;
    },
    async whatsapp(toDigits, body) {
      if (!waToken || !waPhone || !waTemplate) return false;
      const response = await fetch(`https://graph.facebook.com/v20.0/${waPhone}/messages`, {
        method: 'POST',
        headers: { authorization: `Bearer ${waToken}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: toDigits,
          type: 'template',
          template: {
            name: waTemplate,
            language: { code: waLang },
            components: [{ type: 'body', parameters: [{ type: 'text', text: body.slice(0, 900) }] }],
          },
        }),
      });
      return response.ok;
    },
  };
}

export function whatsappChatLink(digits: string): string | null {
  const clean = digits.replace(/\D/g, '');
  if (clean.length < 8) return null;
  return `https://wa.me/${clean}`;
}
