import { useEffect, useState } from 'react'

export type GatewayFlavor = 'general' | 'vap'
export type GatewayEnvironment = 'sandbox' | 'production'
export type GatewaySelection =
  | 'sandbox-general'
  | 'sandbox-vap'
  | 'production-general'
  | 'production-vap'

export const GATEWAY_SELECTION_OPTIONS: Array<{ value: GatewaySelection; label: string }> = [
  { value: 'sandbox-general', label: 'Sandbox - General' },
  { value: 'sandbox-vap', label: 'Sandbox - VAP' },
  { value: 'production-general', label: 'Production - General' },
  { value: 'production-vap', label: 'Production - VAP' },
]

function parseGatewaySelection(selection: GatewaySelection): {
  environmentName: GatewayEnvironment
  gatewayFlavor: GatewayFlavor
} {
  const [environmentName, gatewayFlavor] = selection.split('-') as [GatewayEnvironment, GatewayFlavor]
  return { environmentName, gatewayFlavor }
}

function readInitialGatewaySelection(): GatewaySelection {
  if (typeof window === 'undefined') return 'sandbox-general'

  const selection = localStorage.getItem('gatewaySelection')
  if (selection === 'sandbox-general' || selection === 'sandbox-vap' || selection === 'production-general' || selection === 'production-vap') {
    return selection
  }

  // Backward compatibility with previous flavor-only toggle.
  const legacyFlavor = (localStorage.getItem('gatewayFlavor') ?? 'general') === 'vap' ? 'vap' : 'general'
  return `sandbox-${legacyFlavor}` as GatewaySelection
}

export function useFlavor() {
  const [gatewaySelection, setGatewaySelection] = useState<GatewaySelection>(readInitialGatewaySelection)
  const { gatewayFlavor, environmentName } = parseGatewaySelection(gatewaySelection)
  const vapEnabled = gatewayFlavor === 'vap'
  const gatewaySelectionLabel =
    GATEWAY_SELECTION_OPTIONS.find((option) => option.value === gatewaySelection)?.label ?? 'Sandbox - General'

  const setVapEnabled = (enabled: boolean) => {
    setGatewaySelection(`${environmentName}-${enabled ? 'vap' : 'general'}` as GatewaySelection)
  }

  useEffect(() => {
    try {
      localStorage.setItem('gatewaySelection', gatewaySelection)
      localStorage.setItem('gatewayEnvironment', environmentName)
      localStorage.setItem('gatewayFlavor', gatewayFlavor)
    } catch (e) {
      void 0
    }
  }, [gatewaySelection, environmentName, gatewayFlavor])

  return {
    gatewayFlavor,
    environmentName,
    gatewaySelection,
    gatewaySelectionLabel,
    vapEnabled,
    setVapEnabled,
    setGatewaySelection,
  }
}
