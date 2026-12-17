import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Mountains the signed-in user bookmarked, stored in Supabase (saved_mountains, owner-only RLS).
 * Toggling updates the screen at once and rolls back if the database refuses the change.
 */
export function useSavedMountains(userId: string | undefined) {
  const [saved, setSaved] = useState<Set<string>>(() => new Set())
  // ids with a request in flight, so a quick double tap does not send conflicting writes
  const busy = useRef(new Set<string>())
  const current = useRef(saved)
  current.current = saved

  useEffect(() => {
    setSaved(new Set())
    if (!userId) return
    let alive = true
    supabase
      .from('saved_mountains')
      .select('mountain_id')
      .eq('user_id', userId)
      .then(({ data, error }) => {
        if (error) console.error('[PeakME] saved mountains load failed', error)
        else if (alive) setSaved(new Set((data as { mountain_id: string }[]).map((r) => r.mountain_id)))
      })
    return () => {
      alive = false
    }
  }, [userId])

  const toggleSaved = useCallback(
    (id: string) => {
      if (!userId || busy.current.has(id)) return
      busy.current.add(id)
      // read from the ref: a state updater may run later, after the request is already built
      const wasSaved = current.current.has(id)
      setSaved((s) => {
        const n = new Set(s)
        wasSaved ? n.delete(id) : n.add(id)
        return n
      })
      const req = wasSaved
        ? supabase.from('saved_mountains').delete().eq('user_id', userId).eq('mountain_id', id)
        : supabase.from('saved_mountains').upsert({ user_id: userId, mountain_id: id }, { ignoreDuplicates: true })
      void Promise.resolve(req)
        .then(({ error }) => {
          if (!error) return
          console.error('[PeakME] saved mountain toggle failed', error)
          setSaved((s) => {
            const n = new Set(s)
            wasSaved ? n.add(id) : n.delete(id)
            return n
          })
        })
        .finally(() => busy.current.delete(id))
    },
    [userId],
  )

  return { saved, toggleSaved }
}
