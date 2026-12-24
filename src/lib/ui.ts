import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

export function cn(...inputs: readonly ClassValue[]) {
  return clsx(inputs)
}
