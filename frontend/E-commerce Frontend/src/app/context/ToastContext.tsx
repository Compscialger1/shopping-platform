import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import ToastViewport from '@/app/components/feedback/ToastViewport'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastInput {
  type: ToastType
  title: string
  message?: string
  duration?: number
}

export interface Toast extends ToastInput {
  id: number
  leaving: boolean
}

interface ToastApi {
  show: (toast: ToastInput) => void
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  warning: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const DEFAULT_DURATION: Record<ToastType, number> = { success: 3800, info: 3800, warning: 5200, error: 6000 }
const MAX_TOASTS = 4

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastsRef = useRef<Toast[]>([])
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const nextId = useRef(1)

  const commit = useCallback((next: Toast[]) => {
    toastsRef.current = next
    setToasts(next)
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      const timer = timers.current.get(id)
      if (timer) clearTimeout(timer)
      timers.current.delete(id)
      commit(toastsRef.current.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
      setTimeout(() => commit(toastsRef.current.filter((t) => t.id !== id)), 200)
    },
    [commit],
  )

  const schedule = useCallback(
    (id: number, duration: number) => {
      const existing = timers.current.get(id)
      if (existing) clearTimeout(existing)
      timers.current.set(id, setTimeout(() => dismiss(id), duration))
    },
    [dismiss],
  )

  const show = useCallback(
    (input: ToastInput) => {
      const duration = input.duration ?? DEFAULT_DURATION[input.type]
      const list = toastsRef.current
      // Avoid stacking identical notifications: refresh the existing one instead.
      const duplicate = list.find(
        (t) => !t.leaving && t.type === input.type && t.title === input.title && t.message === input.message,
      )
      if (duplicate) {
        schedule(duplicate.id, duration)
        return
      }
      const id = nextId.current++
      schedule(id, duration)
      let next = [...list, { ...input, id, leaving: false }]
      if (next.length > MAX_TOASTS) {
        next.slice(0, next.length - MAX_TOASTS).forEach((t) => clearTimeout(timers.current.get(t.id)))
        next = next.slice(next.length - MAX_TOASTS)
      }
      commit(next)
    },
    [commit, schedule],
  )

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (title, message) => show({ type: 'success', title, message }),
      error: (title, message) => show({ type: 'error', title, message }),
      warning: (title, message) => show({ type: 'warning', title, message }),
      info: (title, message) => show({ type: 'info', title, message }),
    }),
    [show, dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
