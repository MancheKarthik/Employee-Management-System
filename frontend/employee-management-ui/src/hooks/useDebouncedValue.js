import { useEffect, useState } from 'react'

/**
 * Returns "value" only after it stops changing for "delay" ms.
 * Used for the search box so we don't call the API on every keystroke.
 */
export default function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
