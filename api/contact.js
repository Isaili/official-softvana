// Función de Vercel: POST /api/contact
// La clave de Resend se configura en Vercel → Settings → Environment Variables.
import { ContactError, sendContact } from '../lib/contact-mail.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Método no permitido.' });
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await sendContact(body);
    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof ContactError) {
      return res.status(error.status).json({ ok: false, message: error.message });
    }
    console.error('Error al enviar el formulario de contacto:', error);
    return res.status(502).json({ ok: false, message: 'No pudimos enviar tu mensaje.' });
  }
}
