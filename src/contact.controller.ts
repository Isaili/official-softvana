import { Body, Controller, HttpCode, HttpException, Post } from '@nestjs/common';
// Misma lógica que la función de Vercel (api/contact.js)
import { ContactError, sendContact } from '../lib/contact-mail.js';

@Controller('api/contact')
export class ContactController {
  @Post()
  @HttpCode(200)
  async send(@Body() body: unknown) {
    try {
      return await sendContact(body);
    } catch (error) {
      if (error instanceof ContactError) {
        throw new HttpException({ ok: false, message: error.message }, error.status);
      }
      console.error('Error al enviar el formulario de contacto:', error);
      throw new HttpException({ ok: false, message: 'No pudimos enviar tu mensaje.' }, 502);
    }
  }
}
