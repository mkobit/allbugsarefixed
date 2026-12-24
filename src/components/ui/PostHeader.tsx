import React from 'react'
import { Badge } from './badge'
import { Heading } from './heading'
import { Text } from './text'
import { HStack, Stack } from './stack'
import { Time } from './time'
import { SlashSeparator } from './separator'
import styles from './PostHeader.module.css'

interface PostHeaderProps {
  readonly title: string
  readonly pubDate: Temporal.PlainDate
}

export function PostHeader({ title, pubDate }: Readonly<PostHeaderProps>) {
  return (
    <header className={styles.header}>
      <Stack align="center" gap="md" className={styles.kicker}>
        <Badge variant="default">Blog Post</Badge>
      </Stack>

      <Heading level={1} as="h1">
        {title}
      </Heading>

      <HStack justify="center" gap="lg">
        <Time date={pubDate} variant="muted" />
        <SlashSeparator />
        <Text as="span" variant="mono" size="sm">
          General
        </Text>
      </HStack>
    </header>
  )
}
