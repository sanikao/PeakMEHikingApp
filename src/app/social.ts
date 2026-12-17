import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { queryProfiles, type ExperienceLevel, type Profile } from './auth'

/** Experience levels as shown in the app, in order. */
export const LEVELS = ['Новичок', 'Любитель', 'Опытный', 'Альпинист'] as const
export const LEVEL_KEYS: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced', 'expert']
export const levelIndex = (l: ExperienceLevel | null | undefined) => Math.max(0, LEVEL_KEYS.indexOf(l ?? 'beginner'))

export const NICK_RE = /^[a-z0-9_.]{3,20}$/
export const cleanNick = (s: string) => s.trim().replace(/^@/, '').toLowerCase()

export type ProfileStats = { hikes: number; peaks: number; followers: number; following: number }

/** Finds people by nickname or name. With an empty query returns recently joined people. */
export async function searchProfiles(query: string, excludeId?: string): Promise<Profile[]> {
  const q = query.trim().replace(/^@/, '')
  // Keep only characters that are safe inside a PostgREST filter value
  const safe = q.replace(/[^\p{L}\p{N}_. -]/gu, '')
  if (q && !safe) return []
  const { data, error } = await queryProfiles((cols, social) => {
    let req = supabase.from('profiles').select(cols).neq('full_name', '')
    if (excludeId) req = req.neq('id', excludeId)
    if (safe) req = social ? req.or(`nick.ilike.%${safe}%,full_name.ilike.%${safe}%`) : req.ilike('full_name', `%${safe}%`)
    return req.order(safe ? 'full_name' : 'created_at', { ascending: !!safe }).limit(30)
  })
  if (error) throw error
  return (data ?? []) as unknown as Profile[]
}

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await queryProfiles((cols) => supabase.from('profiles').select(cols).eq('id', id).maybeSingle())
  if (error) throw error
  return (data as Profile | null) ?? null
}

export async function getProfileStats(id: string): Promise<ProfileStats> {
  const { data, error } = await supabase.rpc('profile_stats', { p_user: id })
  if (error) throw error
  const row = (Array.isArray(data) ? data[0] : data) as ProfileStats | undefined
  return row ?? { hikes: 0, peaks: 0, followers: 0, following: 0 }
}

/** Whom the signed-in user follows, with follow / unfollow saved to the database. */
export function useFollowing(myId: string | undefined) {
  const [ids, setIds] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState<string | null>(null)
  /** False when follows can't be loaded (e.g. the follows table doesn't exist yet). */
  const [available, setAvailable] = useState(true)

  useEffect(() => {
    if (!myId) return
    let alive = true
    supabase
      .from('follows')
      .select('followee_id')
      .eq('follower_id', myId)
      .then(({ data, error }) => {
        if (!alive) return
        if (error) {
          console.error('[PeakME] follows load failed', error)
          setAvailable(false)
        } else setIds(new Set((data ?? []).map((r) => (r as { followee_id: string }).followee_id)))
      })
    return () => {
      alive = false
    }
  }, [myId])

  /** Returns false when the change could not be saved (state is then left unchanged). */
  const toggle = useCallback(
    async (id: string) => {
      if (!myId || id === myId || busy) return false
      const on = ids.has(id)
      setBusy(id)
      const { error } = on
        ? await supabase.from('follows').delete().eq('follower_id', myId).eq('followee_id', id)
        : await supabase.from('follows').insert({ follower_id: myId, followee_id: id })
      setBusy(null)
      if (error) {
        console.error('[PeakME] follow change failed', error)
        return false
      }
      setIds((s) => {
        const n = new Set(s)
        on ? n.delete(id) : n.add(id)
        return n
      })
      return true
    },
    [myId, ids, busy],
  )

  return { isFollowing: (id: string) => ids.has(id), toggle, busy, available }
}
