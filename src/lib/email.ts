const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

export async function sendMakaziEmail(to: string, subject: string, htmlContent: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !senderEmail) {
    console.error('MakaziFlow email skipped: BREVO_API_KEY or BREVO_SENDER_EMAIL is not configured.');
    return false;
  }
  try {
    const response = await fetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: { 'accept': 'application/json', 'api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'MakaziFlow', email: senderEmail },
        to: [{ email: to }], subject, htmlContent
      }),
      cache: 'no-store'
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('MakaziFlow email delivery failed:', response.status, detail.slice(0, 500));
      return false;
    }
    return true;
  } catch (error) {
    console.error('MakaziFlow email request failed:', error);
    return false;
  }
}
