import React from 'react'
import { Badge } from '../components/ui/badge'
import { BlogCard } from '../components/ui/BlogCard'
import { Button } from '../components/ui/button'
import { Callout } from '../components/ui/callout'
import { DataTable } from '../components/ui/table'

/**
 * React preview fixtures: component id, then variant id, then the element with its sample props.
 * Use lowercase ids with hyphens. They become URL segments and screenshot file names.
 */
export const REACT_FIXTURES: Readonly<Record<string, Readonly<Record<string, React.ReactElement>>>> = {
  'badge': {
    default: <Badge>Default</Badge>,
    outline: <Badge variant="outline">Outline</Badge>,
    solid: <Badge variant="solid">Solid</Badge>,
  },
  'blog-card': {
    default: (
      <BlogCard
        description="A sample description that is long enough to wrap onto a second line on a narrow viewport."
        href="#"
        labels={['demo']}
        pubDate="2025-01-15"
        title="A sample post title"
      />
    ),
  },
  'button': {
    ghost: <Button variant="ghost">Ghost</Button>,
    outline: <Button variant="outline">Outline</Button>,
    primary: <Button>Primary</Button>,
    secondary: <Button variant="secondary">Secondary</Button>,
  },
  'callout': {
    error: <Callout title="Error" type="error">Sample error text.</Callout>,
    info: <Callout title="Info" type="info">Sample information text.</Callout>,
    tip: <Callout title="Tip" type="tip">Sample tip text.</Callout>,
    warning: <Callout title="Warning" type="warning">Sample warning text.</Callout>,
  },
  'data-table': {
    sortable: (
      <DataTable
        columns={[
          { accessorKey: 'name', header: 'Name' },
          { accessorKey: 'count', header: 'Count' },
        ]}
        data={[{ count: 3, name: 'Beta' }, { count: 1, name: 'Alpha' }]}
      />
    ),
  },
}
