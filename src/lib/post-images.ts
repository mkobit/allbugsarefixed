/*
  Astro marks the images that it optimizes with `data-astro-image`.
  It adds no attribute to Markdown images from `public/`, which are children of a paragraph.
*/
const POST_IMAGE_SELECTOR = 'img[data-astro-image], p > img, figure > img'

/** The images that a reader can enlarge. A linked image keeps its link. */
export function findPostImages(container: ParentNode): readonly HTMLImageElement[] {
  return Array.from(container.querySelectorAll<HTMLImageElement>(POST_IMAGE_SELECTOR))
    .filter(image => !image.closest('a'))
}
