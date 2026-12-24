// `tsc` cannot read `.astro` files. `astro check` resolves the real component types.
declare module '*.astro' {
  const component: (props: Record<string, unknown>) => unknown
  export default component
}
