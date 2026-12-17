import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientEmail, ownerEmail, parseContact, sendContact } from '../lib/contact-mail.js';

const valid = {
  nombre: '  María   Gómez ',
  negocio: 'Ferretería El Clavo',
  email: 'Maria@Ejemplo.com',
  telefono: '961 123 4567',
  tipo_de_proyecto: 'Tienda o catálogo en línea',
  mensaje: 'Quiero un catálogo <script>alert(1)</script>',
};

describe('formulario de contacto', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('limpia y valida los datos', () => {
    const data = parseContact(valid);
    expect(data.nombre).toBe('María Gómez');
    expect(data.email).toBe('maria@ejemplo.com');
    expect(() => parseContact({ ...valid, email: 'no-es-correo' })).toThrow('correo válido');
    expect(() => parseContact({ ...valid, nombre: '' })).toThrow('nombre');
    expect(() => parseContact({ ...valid, botcheck: 'on' })).toThrow();
    expect(parseContact({ ...valid, tipo_de_proyecto: 'inventado' }).tipo).toBe('Aún no lo sé, quiero asesoría');
  });

  it('escapa el HTML que escribe el cliente', () => {
    const { html } = ownerEmail(parseContact(valid), { siteUrl: 'https://x.test' });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('https://wa.me/529611234567');
  });

  it('la confirmación al cliente no repite su mensaje', () => {
    const { html } = clientEmail(parseContact(valid), { siteUrl: 'https://x.test' });
    expect(html).toContain('¡Hola, María!');
    expect(html).not.toContain('catálogo &lt;script');
  });

  it('manda el aviso a Softvana y sigue aunque la confirmación falle', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: '1' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'solo a tu correo' }), { status: 403 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const result = await sendContact(valid, { RESEND_API_KEY: 'k', CONTACT_TO: 'dueno@softvana.test' });

    expect(result).toEqual({ ok: true, confirmation: 'skipped' });
    const owner = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(owner.to).toEqual(['dueno@softvana.test']);
    expect(owner.reply_to).toBe('maria@ejemplo.com');
    const client = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(client.to).toEqual(['maria@ejemplo.com']);
  });

  it('sin clave de Resend responde 503', async () => {
    await expect(sendContact(valid, {})).rejects.toMatchObject({ status: 503 });
  });
});
