import React from 'react'
import { Sun, Moon, Monitor, type LucideIcon } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import styles from './ThemeToggle.module.css'

interface ThemeToggleProps {
  readonly collapsed?: boolean
}

export default function ThemeToggle({ collapsed = false }: Readonly<ThemeToggleProps>) {
  const { theme, setTheme, mounted } = useTheme()

  if (!mounted) {
    return <div className={styles.placeholder} data-collapsed={collapsed} aria-hidden="true" />
  }

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark')
    else if (theme === 'dark') setTheme('system')
    else setTheme('light')
  }

  const CurrentIcon = theme === 'dark' ? Moon : theme === 'system' ? Monitor : Sun
  const label = `Current theme: ${theme}. Click to cycle.`

  if (collapsed) {
    return (
      <button onClick={cycleTheme} className={styles.compact} aria-label={label} title={label}>
        <CurrentIcon size={20} />
      </button>
    )
  }

  return (
    <div
      className={styles.group}
      role="radiogroup"
      aria-label="Theme toggle"
    >
      <ThemeButton selected={theme === 'light'} onClick={() => setTheme('light')} label="Light" icon={Sun} />
      <ThemeButton selected={theme === 'system'} onClick={() => setTheme('system')} label="System" icon={Monitor} />
      <ThemeButton selected={theme === 'dark'} onClick={() => setTheme('dark')} label="Dark" icon={Moon} />
    </div>
  )
}

// eslint-disable-next-line functional/no-mixed-types
interface ThemeButtonProps {
  readonly selected: boolean
  readonly onClick: () => void
  readonly label: string
  readonly icon: LucideIcon
}

function ThemeButton({ selected, onClick, label, icon: Icon }: Readonly<ThemeButtonProps>) {
  return (
    <button
      onClick={onClick}
      className={styles.option}
      data-selected={selected}
      role="radio"
      aria-checked={selected}
      aria-label={label}
      title={label}
    >
      <Icon size={16} />
    </button>
  )
}
