# Teslo Shop · Frontend

Tienda de ropa de demo hecha con React y TypeScript, sobre la [API en NestJS](https://github.com/mrouaux10/teslo-shop-backend).

**Demo:** [teslo-store.netlify.app](https://teslo-store.netlify.app)

![Catálogo](docs/screenshots/catalog.png)

## Qué se puede hacer

- Ver el catálogo, filtrar por género y paginar. El filtro y la página quedan en la URL.
- Ver cada producto con una galería que se maneja con el mouse, el teclado o deslizando.
- Entrar con la cuenta demo: el botón "Try the demo" completa el email y la clave viene con el link.
- Crear productos con imágenes. Cada usuario puede editar y borrar los que creó, y un admin, cualquiera.
- Ver errores claros (sesión vencida, sin permiso, imagen muy grande, sin conexión) y un aviso mientras la API de Render se despierta.

## Stack

React 19, TypeScript, Vite, TanStack Query, React Router y zod. Tests con Vitest y Testing Library.

## Correrlo en local

1. Levantar la [API](https://github.com/mrouaux10/teslo-shop-backend) en `http://localhost:3000`, con `http://localhost:5173` en `CORS_ORIGINS`
2. Instalar las dependencias (Node 22 o más nuevo): `pnpm install`
3. Levantar: `pnpm dev` y abrir `http://localhost:5173`

Para usar la API de Render en vez de la local: `pnpm dev:render`.

## Scripts

- `pnpm test`: tests
- `pnpm typecheck`, `pnpm lint` y `pnpm format`
- `pnpm build`: build de producción en `dist/`

## Deploy

Netlify. `netlify.toml` tiene el build. La redirección para las rutas de la SPA y las cabeceras de seguridad (CSP) están en `public/_redirects` y `public/_headers`: Vite los copia a `dist`, así que también se aplican si se sube `dist` a mano. La URL de la API sale de `.env.production`. Si cambia, hay que cambiarla también en la CSP.

## Capturas

![Detalle de producto en modo oscuro](docs/screenshots/product.png)

<p>
  <img src="docs/screenshots/mobile-product.png" alt="Detalle de producto en el celular" width="260">
  <img src="docs/screenshots/mobile-new-product.png" alt="Formulario para crear un producto en el celular" width="260">
</p>

## Créditos

La API es el proyecto final del curso de NestJS de Fernando Herrera, con cambios propios: CORS configurable, filtro por género, total de productos y ajustes de seguridad. Este frontend no viene del curso.
