# official-softvana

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
| `/` | Inicio: hero, cifras, marcas, tecnología, capacidades, preguntas frecuentes, misión y visión, servicios, sectores, proceso, por qué elegirnos, soluciones y testimonios |
| `/nosotros/` | Sobre nosotros, fundadores y radar de capacidades |
| `/en-desarrollo/` | Aviso para secciones pendientes (`?seccion=becarios`, `?seccion=contacto`) |
| `/api/status` | Estado de la aplicación |

## Pendientes

- Sección de **Contacto**: todos los botones de "Solicitar proyecto", "Cotizar" y "Hablemos" llevan por ahora a `/en-desarrollo/?seccion=contacto`.
- Sección de **Becarios**.
- Versión en inglés (el selector ES/EN aún no traduce).
- Páginas individuales de cada servicio ("Ver servicio").
- Logos reales de los clientes (hoy se muestran como textos tipográficos).

## Testimonios

Los testimonios del inicio son **borradores** y se muestran con el aviso "Testimonios ilustrativos
en revisión". Antes de producción, cada cliente debe aprobar su texto exacto; los que no lo aprueben
se retiran.

## Créditos

- Ícono animado de la marca: [bot-avatars](https://libraries.dev/bots) (MIT, `public/vendor/LICENSE-bot-avatars.txt`).
- Íconos 3D: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (MIT).
- Íconos de tecnologías: [Simple Icons](https://simpleicons.org) (CC0).
