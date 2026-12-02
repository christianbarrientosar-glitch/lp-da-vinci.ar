# Da Vinci · Landing institucional

Sitio estático en español rioplatense. La portada reúne nueve secciones y enlaza a una página de privacidad. Usa Astro 5, TypeScript estricto, GSAP, Lenis y fuentes alojadas con el sitio.

## Abrir en tu Mac

Con Node 22.12 o superior y pnpm 10, desde la carpeta del proyecto:

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 4375
```

Abrí [la vista local](http://127.0.0.1:4375/). Si ya están instaladas las dependencias y tenés npm, también podés usar `npm run dev -- --host 127.0.0.1 --port 4375`.

## Compilar y revisar

```sh
pnpm build
pnpm preview --host 127.0.0.1 --port 4376
```

La compilación comprueba los tipos, genera `dist/` y lista los textos pendientes. La versión compilada se puede revisar en [la vista de producción local](http://127.0.0.1:4376/).

## Editar

| Cambio | Archivo |
| --- | --- |
| Textos institucionales, equipo, servicios y territorio | `src/content/site.ts` |
| Etiquetas y ayuda del formulario | `src/components/Form.astro` |
| Política de privacidad | `src/pages/privacidad.astro` |
| Logo y monograma de Da Vinci | `src/components/Logo.astro` y `public/marca/` |
| Monograma del riel, íconos, tarjeta al compartir | `src/components/Navigation.astro` y `public/` |
| Colores, tipografías, tamaños y espaciados | `src/styles/tokens.css` |
| Metadatos, datos estructurados y referencias a los íconos | `src/layouts/Page.astro` |

La firma incluye el símbolo y el nombre extraídos de la pieza de marca original. El descriptor visible es «Consultora». El formulario es el canal público de contacto y comunica el plazo de 24 horas. El modelo de privacidad está en `src/content/privacidad.md`. Los campos que debe completar el responsable aparecen marcados como pendientes.

## Configuración

Copiá `.env.example` a `.env.local`. Astro lee estas variables al compilar. Los valores que empiezan con `PUBLIC_` son públicos.

| Variable | Uso |
| --- | --- |
| `PUBLIC_SITE_URL` | URL completa del dominio. Habilita canonical, URLs absolutas y sitemap. |
| `PUBLIC_FORM_ENDPOINT` | URL del receptor autorizado. Debe aceptar un POST de formulario y responder con un estado HTTP de éxito después de recibirlo. Si tiene otro origen, hay que habilitar CORS para el origen del sitio. |
| `PUBLIC_INDEXABLE` | `false` durante la revisión. Cambiar a `true` en la compilación que se autorice a indexar. |

La configuración privada local contiene `CONTACT_RECIPIENT` para el futuro servicio de envío. Ese valor jamás debe incorporarse a una variable pública ni al URL del formulario. El servicio de envío todavía está pendiente de conexión. En desarrollo, dejar el endpoint vacío muestra una confirmación explícita de simulación. En producción, un envío normal con destino vacío muestra un error y conserva el contenido. El adaptador vive en `src/lib/contact.ts`. Si se habilita un receptor, tiene que validar los campos y aplicar sus propios controles contra envíos abusivos. La confirmación de recepción corresponde a ese servicio. Con JavaScript deshabilitado y un destino cargado, el navegador utiliza la acción nativa del formulario.

## Regenerar el mapa

La geometría que usa el sitio ya está guardada en `src/assets/provincias.json`. Para regenerarla desde una copia de la capa pública Provincia:

```sh
node scripts/build-map.mjs /ruta/a/provincias.geojson
pnpm build
```

Sin argumento, el script descarga la capa mediante Georef. La landing entrega el mapa desde sus propios archivos. Las nueve jurisdicciones con clientes y sus controles se definen en `src/content/site.ts` y `src/components/Territory.astro`. La atribución y los criterios cartográficos figuran en `NOTAS-IMPLEMENTACION.md`.

## Despliegue

Una vez aprobados el contenido, el mapa, el receptor y el dominio, configurar el hosting estático con `pnpm build` como comando y `dist/` como carpeta de salida. Definir las tres variables antes de compilar. En el proveedor elegido, configurar HTTPS, una política de contenido con los orígenes reales de los recursos y del formulario, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff` y permisos restringidos a las capacidades usadas. Los scripts inline requieren hashes compatibles con esa compilación. Verificar una recepción real antes de habilitar la indexación.
