# official-softvana

Sitio publicado en **https://www.softvana.site** (Vercel; `softvana.site` redirige a `www`).

Sitio web oficial de **Softvana**, estudio de desarrollo de software de Chiapas, México.

Hecho con **NestJS**, que sirve las páginas estáticas de `public/` (HTML, CSS y JavaScript sin
framework de frontend).

## Desarrollo

```bash
npm install
npm run dev        # alias de npm run start:dev
```

Abre `http://localhost:3000`.

## Comandos

- `npm run dev` / `npm run start:dev` — servidor con recarga automática
- `npm run build` — compila la aplicación
- `npm run start:prod` — ejecuta la compilación
- `npm test` — pruebas unitarias
- `npm run test:e2e` — pruebas e2e
- `npm run lint` — revisión del código

## Páginas

| Ruta | Contenido |
|---|---|
| `/` | Inicio: hero, cifras, marcas, capacidades, preguntas frecuentes, "Hablemos" y testimonios |
| `/nosotros/` | Sobre nosotros, fundadores, misión y visión, qué nos hace diferentes |
| `/servicios/` | Servicios, proceso de trabajo y tecnología |
| `/soluciones/` | Soluciones 360° |
| `/sectores/` | Sectores con los que trabajamos |
| `/proyectos/` | Proyectos terminados (Milenium, Bienes Comunales, Grano y grano) |
| `/contacto/` | Formulario de contacto y WhatsApp |
| `/en-desarrollo/` | Aviso para secciones pendientes (`?seccion=becarios`, `?seccion=privacidad`) |
| `/api/contact` | Envía el formulario por correo con Resend |
| `/api/status` | Estado de la aplicación (solo local) |

## Formulario de contacto

`POST /api/contact` lo atiende la función de Vercel `api/contact.js` y, en local, `src/contact.controller.ts`.
Los dos usan `lib/contact-mail.js`, que manda con [Resend](https://resend.com):

1. Un aviso con diseño de Softvana a `CONTACT_TO`, con botones para responder por correo o WhatsApp.
2. Una confirmación al cliente ("Recibimos tu mensaje"). Sin dominio propio verificado en Resend,
   solo se puede mandar al correo de la cuenta de Resend, así que a los clientes no les llega todavía.

Si falla, la página intenta con Web3Forms y, al final, ofrece mandar el mensaje por WhatsApp.

Variables de entorno (en local van en `.env`, que no se sube a git; en Vercel, en Settings → Environment Variables):

| Variable | Uso |
|---|---|
| `RESEND_API_KEY` | Clave secreta de Resend |
| `CONTACT_TO` | Correo que recibe los avisos (hoy banferisaili@gmail.com) |
| `RESEND_FROM` | Remitente; por ahora `onboarding@resend.dev`, después `Softvana <hola@tu-dominio>` |
| `SITE_URL` | Dirección pública del sitio, para el logo y los enlaces del correo |

## Pendientes

- Verificar un dominio propio en Resend para que la confirmación les llegue a los clientes.
- Sección de **Becarios** y **Aviso de privacidad**.
- Versión en inglés.
- Logos reales de los clientes (hoy se muestran como textos tipográficos).

## Testimonios

Los testimonios del inicio son **borradores**. Cada cliente debe aprobar su texto exacto; los que no
lo aprueben se retiran.

## Créditos

- Ícono animado de la marca: [bot-avatars](https://libraries.dev/bots) (MIT, `public/vendor/LICENSE-bot-avatars.txt`).
- Íconos 3D: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (MIT).
- Íconos de tecnologías: [Simple Icons](https://simpleicons.org) (CC0).
