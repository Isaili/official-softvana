export class ContactError extends Error {
  status: number;
  constructor(message: string, status?: number);
}

export interface ContactData {
  nombre: string;
  negocio: string;
  email: string;
  telefono: string;
  tipo: string;
  mensaje: string;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
}

export function parseContact(body: unknown): ContactData;
export function ownerEmail(data: ContactData, options: { siteUrl: string }): BuiltEmail;
export function clientEmail(data: ContactData, options: { siteUrl: string }): BuiltEmail;
export function sendContact(
  body: unknown,
  env?: Record<string, string | undefined>,
): Promise<{ ok: true; confirmation: 'sent' | 'skipped' }>;
