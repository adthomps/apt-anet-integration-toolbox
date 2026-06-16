import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import { Code, ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  request?: unknown
  response?: unknown
  flavorLabel?: string // e.g., 'VAP Sandbox' or 'General Sandbox'
}

export function DebugPanel({ open, onOpenChange, request, response, flavorLabel }: Props) {
  if (!request && !response) return null
  return (
    <Collapsible open={open} onOpenChange={onOpenChange}>
      <CollapsibleTrigger asChild>
        <CardHeader className="cursor-pointer hover:bg-accent/5 transition-colors">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Code className="h-4 w-4" />
              Debug Information
              {flavorLabel && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">{flavorLabel}</Badge>
              )}
            </CardTitle>
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </div>
          <CardDescription>API request and response details for troubleshooting</CardDescription>
        </CardHeader>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="space-y-4">
            {request && (
              <div className="space-y-2">
                <Label className="text-sm font-semibold">API Request</Label>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48">
                  {JSON.stringify(request, null, 2)}
                </pre>
              </div>
            )}
            {response && (
              <div className="space-y-2">
                <Label className="text-sm font-semibold">API Response</Label>
                <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto border max-h-48">
                  {JSON.stringify(response, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  )
}
