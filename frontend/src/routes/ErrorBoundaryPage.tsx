import { Link, useRouteError } from 'react-router-dom'
import { Button, Card } from '@/components/ui'
import { AlertTriangle } from 'lucide-react'

export function ErrorBoundaryPage() {
  const error = useRouteError()
  const isNotFound = error instanceof Error && error.message === 'Not Found'

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <Card variant="hover" padding="lg" className="w-full max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-3xl font-bold text-text">404 Page Not Found</h1>
        <p className="mt-3 text-muted">
          {isNotFound
            ? 'The page you are looking for does not exist or may have moved.'
            : 'Something went wrong while loading this page.'}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/dashboard">
            <Button variant="primary" size="lg">← Back to Dashboard</Button>
          </Link>
          <Link to="/">
            <Button variant="outline" size="lg">Go Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
