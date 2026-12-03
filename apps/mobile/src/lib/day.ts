import { localDay } from '@pip/shared'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

/** Today's local day (YYYY-MM-DD). Updates when the app returns to the foreground after midnight. */
export function useToday(): string {
  const [day, setDay] = useState(localDay())
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setDay(localDay())
    })
    return () => sub.remove()
  }, [])
  return day
}
