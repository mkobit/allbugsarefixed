import { Temporal } from '@js-temporal/polyfill'
import { getLabelHierarchy, getLabelMetadata, type LabelId } from './labels'

export interface TopicPost {
  readonly description: string
  readonly href: string
  readonly labels?: readonly LabelId[]
  readonly pubDate: string
  readonly title: string
  readonly visibility: 'hidden' | 'unlisted' | 'visible'
}

export interface Topic {
  readonly description?: string
  readonly id: LabelId
  readonly label: string
  readonly parentId?: LabelId
  readonly posts: readonly TopicPost[]
}

export function topicHref(id: LabelId) {
  return `/topics/${id}/`
}

/**
 * Builds one topic for each label on a post, and for each ancestor of that label.
 *
 * In production, a hidden post has no page, so it creates no topic.
 * An unlisted post has a page with label links, so it creates its topics,
 * but no topic lists it.
 * Development shows all posts, the same as the other listing pages.
 */
export function buildTopics(posts: readonly TopicPost[], isProd: boolean): readonly Topic[] {
  const withTopics = posts
    .filter(post => !isProd || post.visibility !== 'hidden')
    .map(post => ({
      post,
      topicIds: new Set((post.labels ?? []).flatMap(getLabelHierarchy)),
    }))
  const listed = withTopics
    .filter(({ post }) => !isProd || post.visibility === 'visible')
    .toSorted((first, second) => Temporal.PlainDate.compare(
      Temporal.PlainDate.from(second.post.pubDate),
      Temporal.PlainDate.from(first.post.pubDate),
    ))

  return [...new Set(withTopics.flatMap(({ topicIds }) => [...topicIds]))]
    .map((id) => {
      const { description, label, parentId } = getLabelMetadata(id)

      return {
        description,
        id,
        label,
        parentId: parentId as LabelId | undefined,
        posts: listed.filter(({ topicIds }) => topicIds.has(id)).map(({ post }) => post),
      }
    })
    .toSorted((first, second) => first.label.localeCompare(second.label))
}
