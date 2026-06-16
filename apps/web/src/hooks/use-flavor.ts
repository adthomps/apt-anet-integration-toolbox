import { useEffect, useState } from 'react'

export type GatewayFlavor = 'general' | 'vap'

export function useFlavor() {
  const [vapEnabled, setVapEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return (localStorage.getItem('gatewayFlavor') ?? 'general') === 'vap'
  })
  const gatewayFlavor: GatewayFlavor = vapEnabled ? 'vap' : 'general'

  useEffect(() => {
    try {
      localStorage.setItem('gatewayFlavor', vapEnabled ? 'vap' : 'general')
    } catch (e) {
      void 0
    }
  }, [vapEnabled])

  return { gatewayFlavor, vapEnabled, setVapEnabled }
}
