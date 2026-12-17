import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

export type ChatMessage = { id: string; userId: string; name: string; body: string; createdAt: string }
/** `unavailable`: the chat table doesn't exist in the database yet (migration not applied). */
export type ChatStatus = 'loading' | 'ready' | 'error' | 'unavailable'

type Row = { id: string; user_id: string; body: string; created_at: string; profiles?: { full_name: string } | null }

const toMsg = (r: Row, nameOf: (id: string) => string | undefined): ChatMessage => ({
  id: r.id,
  userId: r.user_id,
  name: r.profiles?.full_name?.trim() || nameOf(r.user_id) || 'Участник',
  body: r.body,
  createdAt: r.created_at,
})

const sortByTime = (a: ChatMessage, b: ChatMessage) => a.createdAt.localeCompare(b.createdAt)

/**
 * Messages of a group chat from Supabase. Only group members can read and write (RLS);
 * new messages from other members arrive through Realtime without reloading.
 */
export function useGroupChat(groupId: string, nameOf: (userId: string) => string | undefined) {
  const [status, setStatus] = useState<ChatStatus>('loading')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const names = useRef(nameOf)
  names.current = nameOf

  const add = useCallback((m: ChatMessage) => setMessages((s) => (s.some((x) => x.id === m.id) ? s : [...s, m].sort(sortByTime))), [])

  useEffect(() => {
    let alive = true
    setStatus('loading')
    supabase
      .from('group_messages')
      .select('id, user_id, body, created_at, profiles(full_name)')
      .eq('group_id', groupId)
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (!alive) return
        if (error) {
          console.error('[PeakME] chat load failed', error)
          setStatus(error.code === 'PGRST205' || error.code === '42P01' ? 'unavailable' : 'error')
          return
        }
        setMessages(((data ?? []) as unknown as Row[]).map((r) => toMsg(r, names.current)).sort(sortByTime))
        setStatus('ready')
      })

    const channel = supabase
      .channel(`group-chat-${groupId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'group_messages', filter: `group_id=eq.${groupId}` }, (payload) =>
        add(toMsg(payload.new as Row, names.current)),
      )
      .subscribe()

    return () => {
      alive = false
      void supabase.removeChannel(channel)
    }
  }, [groupId, add])

  /** Returns an error message, or null when the message was sent. */
  const send = useCallback(
    async (text: string): Promise<string | null> => {
      const body = text.trim().slice(0, 1000)
      if (!body) return null
      const { data, error } = await supabase.from('group_messages').insert({ group_id: groupId, body }).select('id, user_id, body, created_at').single()
      if (error) {
        console.error('[PeakME] chat send failed', error)
        return /fetch|network/i.test(error.message) ? 'Нет соединения. Сообщение не отправлено.' : 'Не удалось отправить сообщение.'
      }
      add(toMsg(data as unknown as Row, names.current))
      return null
    },
    [groupId, add],
  )

  return { status, messages, send }
}
