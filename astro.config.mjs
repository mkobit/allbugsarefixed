import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import rehypeSlug from 'rehype-slug'
import remarkReadingTime from 'remark-reading-time'
import { componentPreview } from './src/preview/integration.ts'
import { remarkStripScratch } from './src/lib/remark/remark-strip-scratch.ts'
import { remarkCodeToComponent } from './src/lib/remark/remark-code-component.mjs'
import { remarkCallout } from './src/lib/remark/remark-callout.ts'
import { remarkValidateMermaid } from './src/lib/remark/remark-mermaid-validate.mjs'
import { remarkMermaidToComponent } from './src/lib/remark/remark-mermaid-component.mjs'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import { remarkMathToComponent } from './src/lib/remark/remark-math-component.mjs'
import { remarkDatatable } from './src/lib/remark/remark-datatable.ts'
import { remarkReadingTimeFrontmatter } from './src/lib/remark/remark-reading-time-frontmatter.ts'

// https://astro.build/config
export default defineConfig({
  site: 'https://allbugsarefixed.com',
  base: '/',
  integrations: [
    mdx({
      // extendMarkdownConfig only merges markdown.remarkPlugins in when this
      // list is left undefined -- since we set it explicitly, every plugin
      // needed for .mdx (all posts are .mdx) must be listed here too,
      // including the reading-time frontmatter bridge below.
      remarkPlugins: [
        remarkStripScratch,
        remarkCallout,
        remarkReadingTime,
        remarkReadingTimeFrontmatter,
        remarkMath,
        remarkGfm,
        remarkDatatable,
        remarkMathToComponent,
        // Mermaid fences become diagrams before the code plugin takes all other fences.
        remarkValidateMermaid,
        remarkMermaidToComponent,
        remarkCodeToComponent,
      ],
      extendMarkdownConfig: true,
    }),
    react(),
    componentPreview(),
  ],
  markdown: {
    syntaxHighlight: false,
    rehypePlugins: [rehypeSlug],
    remarkPlugins: [
      remarkStripScratch,
      remarkReadingTime,
      remarkReadingTimeFrontmatter,
      remarkCallout,
      remarkMath,
      remarkGfm,
      remarkDatatable,
      remarkMathToComponent,
      // Mermaid fences become diagrams before the code plugin takes all other fences.
      remarkValidateMermaid,
      remarkMermaidToComponent,
      remarkCodeToComponent,
    ],
  },
  trailingSlash: 'always',
  output: 'static',
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  vite: {
    // Lightning CSS transforms and minifies all stylesheets, CSS Modules included.
    css: {
      transformer: 'lightningcss',
    },
    build: {
      cssMinify: 'lightningcss',
    },
    optimizeDeps: {
      include: ['leaflet', 'react-dom/client'],
    },
  },
})
