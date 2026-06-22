import React from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { type GatewaySelection } from '@/hooks/use-flavor'
import { Code } from 'lucide-react'

type Props = {
  debugMode: boolean
  onDebugChange: (on: boolean) => void
  gatewaySelection: GatewaySelection
  onGatewaySelectionChange: (selection: GatewaySelection) => void
}

export function HeaderControls({ debugMode, onDebugChange, gatewaySelection, onGatewaySelectionChange }: Props) {
  return (
    <div className="flex items-center justify-end">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-gradient-card px-3 py-2">
          <Switch id="debug-mode-top" checked={debugMode} onCheckedChange={onDebugChange} />
          <Label htmlFor="debug-mode-top" className="flex items-center gap-2 cursor-pointer text-sm">
            <Code className="h-4 w-4 text-primary" />
            Debug Mode
          </Label>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-gradient-card px-3 py-2">
          <Label htmlFor="header-gateway-selection" className="cursor-pointer text-sm">
            Gateway
          </Label>
          <Select value={gatewaySelection} onValueChange={(value) => onGatewaySelectionChange(value as GatewaySelection)}>
            <SelectTrigger id="header-gateway-selection" className="w-[220px]">
              <SelectValue placeholder="Select environment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sandbox-general">Sandbox - General</SelectItem>
              <SelectItem value="sandbox-vap">Sandbox - VAP</SelectItem>
              <SelectItem value="production-general">Production - General</SelectItem>
              <SelectItem value="production-vap">Production - VAP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
