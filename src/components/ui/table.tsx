import React from 'react'
import {
  useTable,
  tableFeatures,
  rowSortingFeature,
  createSortedRowModel,
  type SortingState,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import styles from './table.module.css'

const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})

export interface DataTableProps<TData extends RowData> {
  readonly columns: readonly ColumnDef<typeof dataTableFeatures, TData, unknown>[]
  readonly data: readonly TData[]
}

export function DataTable<TData extends RowData>({ columns, data }: Readonly<DataTableProps<TData>>) {
  const [sorting, setSorting] = React.useState<SortingState>([])

  const table = useTable({
    columns,
    data,
    features: dataTableFeatures,
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  })

  return (
    <div className={styles.wrapper}>
      <div className={styles.scroller}>
        <table className={styles.table}>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className={styles.row}>
                {headerGroup.headers.map((header) => {
                  return (
                    <th key={header.id} className={styles.head}>
                      {header.isPlaceholder
                        ? null
                        : (
                            <div
                              className={header.column.getCanSort() ? styles.sort : undefined}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              <table.FlexRender header={header} />
                              {{
                                asc: <ChevronUp className={styles.icon} />,
                                desc: <ChevronDown className={styles.icon} />,
                              }[header.column.getIsSorted() as string]
                              ?? (header.column.getCanSort() ? <ChevronsUpDown className={styles.idleIcon} /> : null)}
                            </div>
                          )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className={styles.body}>
            {table.getRowModel().rows?.length
              ? (
                  table.getRowModel().rows.map(rowEl => (
                    <tr key={rowEl.id} className={styles.row}>
                      {rowEl.getAllCells().map(cellEl => (
                        <td key={cellEl.id} className={styles.cell}>
                          <table.FlexRender cell={cellEl} />
                        </td>
                      ))}
                    </tr>
                  ))
                )
              : (
                  <tr className={styles.row}>
                    <td colSpan={columns.length} className={styles.empty}>
                      No results.
                    </td>
                  </tr>
                )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
