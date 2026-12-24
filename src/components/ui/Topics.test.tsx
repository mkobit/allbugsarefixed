import { describe, expect, it } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { buildTopics, type TopicPost } from '../../lib/topics'
import { LabelBadge } from '../LabelBadge'
import { TopicIndex, TopicView } from './Topics'

function post(title: string, visibility: TopicPost['visibility'], labels: TopicPost['labels'], pubDate = '2026-01-01'): TopicPost {
  return { description: '', href: `/blog/${title}/`, labels, pubDate, title, visibility }
}

const posts = [
  post('older', 'visible', ['react', 'web'], '2024-01-01'),
  post('newer', 'visible', ['astro'], '2026-01-01'),
  post('secret', 'hidden', ['finance', 'react']),
  post('direct-link', 'unlisted', ['food', 'react']),
]

const summary = (isProd: boolean) => Object.fromEntries(
  buildTopics(posts, isProd).map(topic => [topic.id, topic.posts.map(item => item.title)]),
)

const render = (element: React.ReactElement) => new JSDOM(renderToStaticMarkup(element)).window.document
const hrefs = (document: Document) => [...document.querySelectorAll('a')].map(link => link.getAttribute('href'))

describe('topics', () => {
  it('lists only visible posts in production, newest first, once per topic and ancestor', () => {
    expect(summary(true)).toEqual({
      astro: ['newer'],
      culture: [],
      food: [],
      react: ['older'],
      tech: ['newer', 'older'],
      web: ['newer', 'older'],
    })
  })

  it('shows all posts in development', () => {
    expect(summary(false).finance).toEqual(['secret'])
    expect(summary(false).react).toEqual(['secret', 'direct-link', 'older'])
  })

  it('omits topics without listed posts from the index', () => {
    const links = hrefs(render(<TopicIndex topics={buildTopics(posts, true)} />))
    expect(links.toSorted()).toEqual(['/topics/astro/', '/topics/react/', '/topics/tech/', '/topics/web/'])
  })

  it('shows the ancestor trail, child topics, and posts of a topic', () => {
    const document = render(<TopicView id="web" topics={buildTopics(posts, true)} />)
    expect(document.querySelector('h1')?.textContent).toBe('Web Development')
    expect([...document.querySelectorAll('nav a')].map(link => link.getAttribute('href')))
      .toEqual(['/topics/', '/topics/tech/', '/topics/web/'])
    expect(hrefs(document)).toContain('/topics/astro/')
    expect(hrefs(document).filter(href => href?.startsWith('/blog/'))).toEqual(['/blog/newer/', '/blog/older/'])
  })

  it('links a label badge to its topic', () => {
    expect(hrefs(render(<LabelBadge id="react" />))).toEqual(['/topics/react/'])
  })
})
