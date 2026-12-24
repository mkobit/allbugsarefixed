import Latex from '../components/Latex.astro'

/** Astro widget preview fixtures: component id, then the component and the props of each variant. */
export const ASTRO_FIXTURES = {
  latex: {
    component: Latex,
    variants: {
      display: { formula: '\\int_0^1 x^2 \\, dx = \\frac{1}{3}' },
      inline: { formula: 'e^{i\\pi} + 1 = 0', inline: true },
    },
  },
}
