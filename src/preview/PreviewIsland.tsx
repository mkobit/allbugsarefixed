import { REACT_FIXTURES } from './fixtures'

/** Hydrates one React fixture. It takes ids, not props, so fixtures can contain functions and elements. */
export function PreviewIsland({ component, variant }: Readonly<{ component: string, variant: string }>) {
  return REACT_FIXTURES[component]?.[variant] ?? null
}
