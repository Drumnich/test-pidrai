import React from 'react';

export class StableBoundary extends React.Component<
  { fallback?: React.ReactNode; children: React.ReactNode },
  { err?: any }
> {
  state = { err: null as any };
  
  static getDerivedStateFromError(err: any) {
    return { err };
  }
  
  componentDidCatch(err: any, info: any) {
    console.error('Studio crash', err, info);
  }
  
  render() {
    return this.state.err 
      ? (this.props.fallback ?? (
          <div className="p-6 text-destructive flex flex-col items-center justify-center min-h-64">
            <h2 className="text-lg font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm text-muted-foreground">Please refresh the page and try again.</p>
          </div>
        ))
      : this.props.children;
  }
}