import { describe, expect, it } from 'bun:test'
import { JSDOM } from 'jsdom'
import { findPostImages } from './post-images'

const altTexts = (html: string) => findPostImages(new JSDOM(html).window.document.body).map(image => image.alt)

describe('findPostImages', () => {
  it('finds optimized images and Markdown images from public/', () => {
    expect(altTexts(`
      <p><img alt="markdown optimized" data-astro-image="constrained"></p>
      <img alt="image component" data-astro-image="constrained">
      <p><img alt="public"></p>
      <figure><img alt="figure"></figure>
    `)).toEqual(['markdown optimized', 'image component', 'public', 'figure'])
  })

  it('ignores linked images and widget images', () => {
    expect(altTexts(`
      <a href="/"><img alt="linked" data-astro-image="constrained"></a>
      <div><img alt="map tile"></div>
    `)).toEqual([])
  })
})
