import Button from './Button.jsx'
import Icon from './Icon.jsx'

/** Shows an API error with an optional "Try again" button. */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <Icon name="alert-circle" className="h-8 w-8 text-red-500" />
      <p className="max-w-md text-sm text-red-700">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <Icon name="refresh" className="h-4 w-4" />
          Try again
        </Button>
      )}
    </div>
  )
}
