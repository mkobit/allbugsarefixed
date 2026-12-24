import type { AstroIntegration } from 'astro'

/**
 * Adds the component preview routes to the development server only.
 * The route file is outside `src/pages/`, so `astro build` does not see it, the fixtures, or their imports.
 */
export function componentPreview(): AstroIntegration {
  return {
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command !== 'dev') return
        injectRoute({
          entrypoint: new URL('./PreviewPage.astro', import.meta.url),
          pattern: '/preview/[...slug]',
        })
      },
    },
    name: 'component-preview',
  }
}
