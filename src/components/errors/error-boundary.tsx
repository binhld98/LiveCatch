import type { ReactNode } from 'react'
import { Component } from 'react'

type ErrorBoundaryProps = {
  fallback: (reset: () => void) => ReactNode
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

/** The last resort around the router. Errors inside it go to the routes' own error boundaries. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  reset = () => {
    this.setState({ hasError: false })
  }

  render() {
    return this.state.hasError ? this.props.fallback(this.reset) : this.props.children
  }
}
