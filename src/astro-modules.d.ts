/**
 * Solo para `tsc --noEmit`: los tests importan componentes `.astro` para la
 * Container API. `astro check` resuelve los `.astro` por su cuenta; aquí basta
 * con el tipo que acepta `renderToString`.
 */
declare module '*.astro' {
  import type { experimental_AstroContainer } from 'astro/container';
  const Component: Parameters<experimental_AstroContainer['renderToString']>[0];
  export default Component;
}
