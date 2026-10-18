import React, { Component, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/** A failed lazy chunk should leave the shell and a route back to Methods usable. */
export default class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Page could not be loaded</h1>
      <p className="text-muted-foreground">Check your connection and reload the page. You can also return to Methods.</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>Reload page</Button>
        <Button asChild variant="outline"><Link to="/">Return to Methods</Link></Button>
      </div>
    </main>;
  }
}
