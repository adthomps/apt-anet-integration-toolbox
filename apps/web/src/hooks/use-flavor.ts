import { useEffect, useState } from 'react'

export type GatewayFlavor = 'general'
export type GatewayEnvironment = 'sandbox' | 'production'
export type GatewaySelection = 'sandbox-general' | 'production-general'

export const GATEWAY_SELECTION_OPTIONS: Array<{ value: GatewaySelection; label: string }> = [
  { value: 'sandbox-general', label: 'Sandbox - General' },
  { value: 'production-general', label: 'Production - General' },
]

function parseGatewaySelection(selection: GatewaySelection): {
  environmentName: GatewayEnvironment
  gatewayFlavor: GatewayFlavor
} {
  const environmentName: GatewayEnvironment =
    selection === 'production-general' ? 'production' : 'sandbox'

  return { environmentName, gatewayFlavor: 'general' }
}

function readInitialGatewaySelection(): GatewaySelection {
  if (typeof window === 'undefined') return 'sandbox-general'

  const selection = localStorage.getItem('gatewaySelection')
  if (selection === 'sandbox-general' || selection === 'production-general') {
    return selection
  }

  // Backward compatibility with previous flavor-only toggle and old selection values.
  if (localStorage.getItem('gatewayFlavor')) {
    return 'sandbox-general'
  }

  return 'sandbox-general'
}

export function useFlavor() {
  const [gatewaySelection, setGatewaySelection] = useState<GatewaySelection>(readInitialGatewaySelection)
  const { gatewayFlavor, environmentName } = parseGatewaySelection(gatewaySelection)
  const gatewaySelectionLabel =
    GATEWAY_SELECTION_OPTIONS.find((option) => option.value === gatewaySelection)?.label ?? 'Sandbox - General'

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
    setGatewaySelection,
  }
}
