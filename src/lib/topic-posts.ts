import { getCollection, type CollectionEntry } from 'astro:content'
import { buildTopics } from './topics'

/** Reads the blog collection and builds the topics for this build mode. */
export async function getTopics() {
  const entries: CollectionEntry<'blog'>[] = await getCollection('blog')

  return buildTopics(entries.map(entry => ({
    description: entry.data.description,
    href: `/blog/${entry.id.replace(/\/index\.mdx$/, '').replace(/\.mdx?$/, '')}/`,
    labels: entry.data.labels,
    pubDate: entry.data.pubDate,
    title: entry.data.title,
    visibility: entry.data.visibility,
  })), import.meta.env.PROD)
}
