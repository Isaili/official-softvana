// Correos del formulario de contacto (Resend).
// Lo usan la función de Vercel (api/contact.js) y el servidor local de NestJS.
//   1. Aviso a Softvana con los datos del cliente.
//   2. Confirmación al cliente de que recibimos su mensaje.

const RESEND_URL = 'https://api.resend.com/emails';
const WHATSAPP = '529611077541';

const BRAND = {
  blue: '#1d3bff',
  lime: '#dcff3b',
  ink: '#0b0d12',
  ink2: '#4a5063',
  ink3: '#7a8094',
  bg: '#f3f4f9',
  card: '#ffffff',
  line: '#e6e8f0',
};

const PROJECT_TYPES = [
  'Aún no lo sé, quiero asesoría',
  'Página web o landing page',
  'Tienda o catálogo en línea',
  'Sistema web a la medida',
  'App para celular',
  'Inteligencia artificial o automatización',
  'Diseño UI/UX o marketing digital',
];

const LIMITS = { nombre: 120, negocio: 120, email: 160, telefono: 30, mensaje: 3000 };
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

export class ContactError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const clean = (value, max) =>
  String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);

/** Valida y limpia lo que llega del formulario. Lanza ContactError si falta algo. */
export function parseContact(body) {
  if (!body || typeof body !== 'object') throw new ContactError('Solicitud inválida.');
  // Campo trampa: las personas no lo ven; si viene lleno, es un robot
  if (body.botcheck) throw new ContactError('Solicitud inválida.');

  const data = {
    nombre: clean(body.nombre, LIMITS.nombre).replace(/\s+/g, ' '),
    negocio: clean(body.negocio, LIMITS.negocio).replace(/\s+/g, ' '),
    email: clean(body.email, LIMITS.email).toLowerCase(),
    telefono: clean(body.telefono, LIMITS.telefono),
    tipo: PROJECT_TYPES.includes(body.tipo_de_proyecto) ? body.tipo_de_proyecto : PROJECT_TYPES[0],
    mensaje: clean(body.mensaje, LIMITS.mensaje),
  };

  if (!data.nombre) throw new ContactError('Escribe tu nombre.');
  if (!EMAIL_RE.test(data.email)) throw new ContactError('Escribe un correo válido.');
  if (data.mensaje.length < 3) throw new ContactError('Cuéntanos un poco de tu negocio o idea.');
  return data;
}

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const multiline = (text) => escapeHtml(text).replace(/\r?\n/g, '<br>');

/** Número para wa.me: solo dígitos y con lada 52 si es de 10 dígitos. */
function whatsappNumber(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `52${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}

function button(href, label, { bg, color }) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 10px 0;">
  <tr><td style="border-radius:999px;background:${bg};">
    <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:13px 24px;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:${color};text-decoration:none;">${label}</a>
  </td></tr>
</table>`;
}

/** Marco común: cabecera oscura con el logo, tarjeta blanca y pie de contacto. */
function layout({ siteUrl, preheader, badge, body }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Softvana</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BRAND.bg};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">

    <!-- Cabecera -->
    <tr><td style="background:${BRAND.ink};border-radius:24px 24px 0 0;padding:28px 32px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" width="56" style="width:56px;">
            <img src="${siteUrl}/email/logo.png" width="48" height="48" alt="Softvana" style="display:block;border:0;width:48px;height:48px;">
          </td>
          <td valign="middle" style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:24px;line-height:26px;font-weight:bold;letter-spacing:0.5px;color:#ffffff;">SOFTVANA</div>
            <div style="display:inline-block;margin-top:3px;padding:1px 10px;background:${BRAND.blue};font-size:9px;line-height:13px;letter-spacing:4px;color:#ffffff;">SOFTWARE</div>
          </td>
          <td valign="middle" align="right" style="font-family:Arial,Helvetica,sans-serif;">
            <span style="display:inline-block;padding:7px 14px;border-radius:999px;background:${BRAND.lime};font-size:12px;font-weight:bold;color:${BRAND.ink};">${badge}</span>
          </td>
        </tr>
      </table>
    </td></tr>
    <tr><td style="height:4px;line-height:4px;font-size:0;background:${BRAND.blue};">&nbsp;</td></tr>

    <!-- Contenido -->
    <tr><td style="background:${BRAND.card};border-radius:0 0 24px 24px;padding:36px 32px;font-family:Arial,Helvetica,sans-serif;color:${BRAND.ink};">
      ${body}
    </td></tr>

    <!-- Pie -->
    <tr><td align="center" style="padding:24px 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:${BRAND.ink3};">
      <strong style="color:${BRAND.ink2};">Softvana</strong> · Desarrollo de software<br>
      Copainalá, Chiapas · México · Trabajo 100% remoto<br>
      <a href="https://wa.me/${WHATSAPP}" style="color:${BRAND.blue};text-decoration:none;">WhatsApp 961 107 7541</a>
      &nbsp;·&nbsp;
      <a href="${siteUrl}" style="color:${BRAND.blue};text-decoration:none;">${siteUrl.replace(/^https?:\/\//, '')}</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

function row(label, value) {
  return `<tr>
  <td style="padding:12px 0;border-bottom:1px solid ${BRAND.line};font-size:13px;color:${BRAND.ink3};width:150px;" valign="top">${label}</td>
  <td style="padding:12px 0;border-bottom:1px solid ${BRAND.line};font-size:15px;color:${BRAND.ink};" valign="top">${value}</td>
</tr>`;
}

/** Correo para Softvana: llegó un cliente nuevo. */
export function ownerEmail(data, { siteUrl }) {
  const wa = whatsappNumber(data.telefono);
  const reply = `mailto:${data.email}?subject=${encodeURIComponent('Tu proyecto con Softvana')}`;
  const body = `
      <p style="margin:0 0 8px;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${BRAND.blue};">Formulario de contacto</p>
      <h1 style="margin:0 0 24px;font-size:26px;line-height:32px;font-weight:bold;color:${BRAND.ink};">${escapeHtml(data.nombre)} quiere platicar de un proyecto</h1>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
        ${row('Nombre', escapeHtml(data.nombre))}
        ${row('Negocio o empresa', data.negocio ? escapeHtml(data.negocio) : '<span style="color:#9aa0b2;">No lo indicó</span>')}
        ${row('Correo', `<a href="mailto:${escapeHtml(data.email)}" style="color:${BRAND.blue};">${escapeHtml(data.email)}</a>`)}
        ${row('WhatsApp o teléfono', data.telefono ? escapeHtml(data.telefono) : '<span style="color:#9aa0b2;">No lo indicó</span>')}
        ${row('Le interesa', `<span style="display:inline-block;padding:4px 12px;border-radius:999px;background:#eef0ff;color:${BRAND.blue};font-size:13px;font-weight:bold;">${escapeHtml(data.tipo)}</span>`)}
      </table>

      <p style="margin:0 0 10px;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${BRAND.ink3};">Su negocio o idea</p>
      <div style="margin:0 0 28px;padding:20px 22px;border-left:4px solid ${BRAND.blue};border-radius:12px;background:${BRAND.bg};font-size:15px;line-height:24px;color:${BRAND.ink};">${multiline(data.mensaje)}</div>

      ${button(reply, 'Responder por correo', { bg: BRAND.blue, color: '#ffffff' })}
      ${wa ? button(`https://wa.me/${wa}?text=${encodeURIComponent(`Hola ${data.nombre}, te escribimos de Softvana sobre tu proyecto.`)}`, 'Escribir por WhatsApp', { bg: '#25d366', color: BRAND.ink }) : ''}
  `;
  const text = [
    `${data.nombre} quiere platicar de un proyecto`,
    '',
    `Nombre: ${data.nombre}`,
    `Negocio o empresa: ${data.negocio || 'No lo indicó'}`,
    `Correo: ${data.email}`,
    `WhatsApp o teléfono: ${data.telefono || 'No lo indicó'}`,
    `Le interesa: ${data.tipo}`,
    '',
    'Su negocio o idea:',
    data.mensaje,
  ].join('\n');

  return {
    subject: `Nuevo proyecto: ${data.nombre}${data.negocio ? ` · ${data.negocio}` : ''}`,
    html: layout({ siteUrl, preheader: `${data.tipo} — ${data.mensaje.slice(0, 90)}`, badge: 'Nuevo proyecto', body }),
    text,
  };
}

/**
 * Correo para el cliente: confirmamos que recibimos su mensaje.
 * No repite el texto libre que escribió, para que nadie pueda usar el
 * formulario para mandar su propio contenido a correos ajenos.
 */
export function clientEmail(data, { siteUrl }) {
  const firstName = data.nombre.split(' ')[0];
  const steps = [
    ['1', 'Revisamos tu mensaje', 'Leemos con calma lo que nos contaste de tu negocio o tu idea.'],
    ['2', 'Te contactamos', 'En menos de 24 horas hábiles te escribimos para entender bien lo que necesitas.'],
    ['3', 'Te enviamos una propuesta', 'Una cotización clara, con tiempos y entregas por etapas, antes de empezar.'],
  ]
    .map(
      ([n, title, desc]) => `<tr>
        <td valign="top" width="44" style="width:44px;padding:0 0 18px;">
          <div style="width:32px;height:32px;border-radius:50%;background:${BRAND.blue};color:#ffffff;font-size:14px;font-weight:bold;line-height:32px;text-align:center;">${n}</div>
        </td>
        <td valign="top" style="padding:4px 0 18px;">
          <div style="font-size:15px;font-weight:bold;color:${BRAND.ink};">${title}</div>
          <div style="margin-top:3px;font-size:14px;line-height:21px;color:${BRAND.ink2};">${desc}</div>
        </td>
      </tr>`,
    )
    .join('');

  const body = `
      <h1 style="margin:0 0 14px;font-size:28px;line-height:34px;font-weight:bold;color:${BRAND.ink};">¡Hola, ${escapeHtml(firstName)}! <span style="color:${BRAND.blue};">Recibimos tu mensaje.</span></h1>
      <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:${BRAND.ink2};">
        Gracias por contarnos de tu proyecto. Ya llegó a nuestro equipo y lo atenderán directamente
        las personas que lo diseñarían y programarían, sin intermediarios.
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border-radius:16px;background:${BRAND.bg};">
        <tr><td style="padding:16px 20px;font-size:14px;color:${BRAND.ink2};">
          Te interesa: <strong style="color:${BRAND.blue};">${escapeHtml(data.tipo)}</strong>
        </td></tr>
      </table>

      <p style="margin:0 0 16px;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${BRAND.ink3};">Lo que sigue</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">${steps}</table>

      <p style="margin:0 0 20px;font-size:15px;line-height:24px;color:${BRAND.ink2};">
        ¿Quieres adelantar algo o mandarnos fotos o ejemplos? Escríbenos por WhatsApp o responde este correo.
      </p>
      ${button(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hola Softvana, ya les envié mi proyecto por la página.')}`, 'Escribir por WhatsApp', { bg: '#25d366', color: BRAND.ink })}
      ${button(`${siteUrl}/proyectos/`, 'Ver nuestros proyectos', { bg: BRAND.ink, color: '#ffffff' })}
  `;
  const text = [
    `¡Hola, ${firstName}! Recibimos tu mensaje.`,
    '',
    'Gracias por contarnos de tu proyecto. En menos de 24 horas hábiles te escribimos para entender bien lo que necesitas y después te enviamos una cotización clara, con tiempos y entregas por etapas.',
    '',
    `Te interesa: ${data.tipo}`,
    '',
    'WhatsApp: 961 107 7541',
    `Proyectos: ${siteUrl}/proyectos/`,
    '',
    'Softvana · Copainalá, Chiapas · México',
  ].join('\n');

  return {
    subject: 'Recibimos tu mensaje — Softvana',
    html: layout({ siteUrl, preheader: 'Gracias por escribirnos. Te contactamos en menos de 24 horas hábiles.', badge: 'Mensaje recibido', body }),
    text,
  };
}

async function sendWithResend(apiKey, email) {
  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(email),
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || `Resend respondió ${response.status}`);
  return result;
}

/**
 * Envía el aviso a Softvana (obligatorio) y la confirmación al cliente (si se puede).
 * Variables de entorno:
 *   RESEND_API_KEY  clave de Resend (secreta)
 *   CONTACT_TO      correo de Softvana que recibe los avisos
 *   RESEND_FROM     remitente; sin dominio propio verificado solo sirve onboarding@resend.dev
 *   SITE_URL        dirección pública del sitio (para el logo y los enlaces)
 */
export async function sendContact(body, env = process.env) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) throw new ContactError('El envío de correos no está configurado.', 503);

  const data = parseContact(body);
  const siteUrl = (env.SITE_URL || 'https://official-softvana.vercel.app').replace(/\/$/, '');
  const from = env.RESEND_FROM || 'Softvana <onboarding@resend.dev>';
  const to = env.CONTACT_TO || 'banferisaili@gmail.com';

  const owner = ownerEmail(data, { siteUrl });
  await sendWithResend(apiKey, { from, to: [to], reply_to: data.email, ...owner });

  // Sin dominio verificado, Resend solo deja mandar a la cuenta dueña: si falla, no es grave.
  let confirmation = 'sent';
  try {
    const client = clientEmail(data, { siteUrl });
    await sendWithResend(apiKey, { from, to: [data.email], reply_to: to, ...client });
  } catch (error) {
    confirmation = 'skipped';
    console.warn(`Confirmación al cliente no enviada: ${error.message}`);
  }
  return { ok: true, confirmation };
}
