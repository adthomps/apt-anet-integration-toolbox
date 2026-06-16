import React from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Code } from 'lucide-react'

type Props = {
  debugMode: boolean
  onDebugChange: (on: boolean) => void
  vapEnabled: boolean
  onFlavorChange: (on: boolean) => void
}

export function HeaderControls({ debugMode, onDebugChange, vapEnabled, onFlavorChange }: Props) {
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
          <Switch id="vap-toggle" checked={vapEnabled} onCheckedChange={onFlavorChange} />
          <Label htmlFor="vap-toggle" className="cursor-pointer text-sm">
            {vapEnabled ? 'Use VAP Sandbox' : 'Use General Sandbox'}
          </Label>
        </div>
      </div>
    </div>
  )
}
