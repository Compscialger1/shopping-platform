import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { switchApiMode, type ApiMode, type ResolvedApiMode } from '@/app/api/core/apiMode'
import { tokenStorage } from '@/app/api/core/tokenStorage'
import { resetDemoData } from '@/app/api/mock/mockServer'

interface ApiModeApi extends ResolvedApiMode {
  switchTo: (preference: ApiMode | 'auto') => void
  resetDemo: () => void
}

const ApiModeContext = createContext<ApiModeApi | null>(null)

export function ApiModeProvider({ value, children }: { value: ResolvedApiMode; children: ReactNode }) {
  const api = useMemo<ApiModeApi>(
    () => ({
      ...value,
      switchTo: switchApiMode,
      resetDemo: () => {
        resetDemoData()
        tokenStorage.clear()
        window.location.reload()
      },
    }),
    [value],
  )
  return <ApiModeContext.Provider value={api}>{children}</ApiModeContext.Provider>
}

export function useApiMode() {
  const ctx = useContext(ApiModeContext)
  if (!ctx) throw new Error('useApiMode must be used within ApiModeProvider')
  return ctx
}
