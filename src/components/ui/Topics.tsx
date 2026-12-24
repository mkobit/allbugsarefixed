import React from 'react'
import { getLabelHierarchy, getLabelMetadata, type LabelId } from '../../lib/labels'
import { topicHref, type Topic } from '../../lib/topics'
import { BlogCard } from './BlogCard'
import styles from './Topics.module.css'

function postCount(count: number) {
  return `${count} ${count === 1 ? 'post' : 'posts'}`
}

/** A nested list of the topics below a parent. A topic without listed posts has no entry. */
function TopicList({ parentId, topics }: Readonly<{ parentId?: LabelId, topics: readonly Topic[] }>) {
  const children = topics.filter(topic => topic.parentId === parentId && topic.posts.length > 0)

  if (children.length === 0) return null

  return (
    <ul className={styles.list}>
      {children.map(topic => (
        <li key={topic.id}>
          <a className={styles.topic} href={topicHref(topic.id)}>
            <span className={styles.name}>{topic.label}</span>
            {' '}
            <span className={styles.count}>{postCount(topic.posts.length)}</span>
          </a>
          <TopicList parentId={topic.id} topics={topics} />
        </li>
      ))}
    </ul>
  )
}

export function TopicIndex({ topics }: Readonly<{ topics: readonly Topic[] }>) {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Topics</h1>
      <TopicList topics={topics} />
    </div>
  )
}

export function TopicView({ id, topics }: Readonly<{ id: LabelId, topics: readonly Topic[] }>) {
  const topic = topics.find(item => item.id === id)

  if (!topic) return null

  return (
    <div className={styles.page}>
      <nav aria-label="Breadcrumbs">
        <ol className={styles.breadcrumbs}>
          <li><a href="/topics/">Topics</a></li>
          {getLabelHierarchy(id).map(item => (
            <li key={item}>
              <a aria-current={item === id ? 'page' : undefined} href={topicHref(item)}>
                {getLabelMetadata(item).label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <h1 className={styles.title}>{topic.label}</h1>
      {topic.description && <p className={styles.summary}>{topic.description}</p>}
      <p className={styles.summary}>{postCount(topic.posts.length)}</p>
      <TopicList parentId={id} topics={topics} />
      <div className={styles.posts}>
        {topic.posts.map(post => (
          <BlogCard
            description={post.description}
            href={post.href}
            key={post.href}
            labels={post.labels}
            pubDate={post.pubDate}
            title={post.title}
          />
        ))}
      </div>
    </div>
  )
}
