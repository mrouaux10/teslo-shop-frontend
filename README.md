# Teslo Shop · Frontend

Esta tienda de ropa de demostración está implementada con React y TypeScript, sobre la [API en NestJS](https://github.com/mrouaux10/teslo-shop-backend) que desarrollé en paralelo.

**Demo:** [teslo-store.netlify.app](https://teslo-store.netlify.app)

![Catálogo](docs/screenshots/catalog.png)

## Funcionalidades que tiene

- Ver el catálogo, filtrar por género y paginar (el filtro y la página quedan en la URL).
- Ver cada producto en detalle, con posibilidad de editarlo y/o eliminarlo.
- Acceso al sistema con credenciales de prueba:
  ```
  - Email: demo@google.com
  - Contraseña: Demo123!
  ```
- Crear productos con imágenes (cada usuario puede editar y borrar los que creó, y un admin puede modificar cualquiera)
- Ver errores claros (sesión vencida, sin permiso, imagen muy grande, sin conexión).

## Stack

React 19, TypeScript, Vite, TanStack Query, React Router y zod. Tests con Vitest y Testing Library.

## Correrlo en local

1. Levantar la [API](https://github.com/mrouaux10/teslo-shop-backend) en `http://localhost:3000`, con `http://localhost:5173` en `CORS_ORIGINS`
2. Instalar las dependencias (Node 22 o superior): `pnpm install`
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