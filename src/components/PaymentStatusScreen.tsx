import { useEffect, useRef } from 'react'
import type { PaymentStatus } from '../types/payment'

interface PaymentStatusScreenProps {
  status: PaymentStatus
  errorMessage: string | null
  attemptCount: number
  maxAttempts: number
  canRetry: boolean
  onRetry: () => void
  onNewPayment: () => void
}

export function PaymentStatusScreen({
  status,
  errorMessage,
  attemptCount,
  maxAttempts,
  canRetry,
  onRetry,
  onNewPayment,
}: PaymentStatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isTerminal =
    status === 'Success' || status === 'Failed' || status === 'Timeout'

  useEffect(() => {
    if (isTerminal) {
      headingRef.current?.focus()
    }
  }, [isTerminal, status])

  if (status === 'Idle') {
    return null
  }

  const statusHeading: Record<Exclude<PaymentStatus, 'Idle'>, string> = {
    Processing: 'Payment is processing',
    Success: 'Payment successful',
    Failed: 'Payment failed',
    Timeout: 'Payment timed out',
  }

  return (
    <section
      className={`payment-result result-${status.toLowerCase()}`}
      aria-live="polite"
      aria-atomic="true"
    >
      <h2 ref={headingRef} tabIndex={-1}>
        {statusHeading[status]}
      </h2>
      {status === 'Processing' && (
        <p>
          Please wait while the mock gateway responds. Attempt {attemptCount} of{' '}
          {maxAttempts}.
        </p>
      )}
      {(status === 'Failed' || status === 'Timeout') && (
        <>
          <p>{errorMessage ?? 'The payment could not be completed.'}</p>
          <p>
            Attempt {attemptCount} of {maxAttempts}.
          </p>
          {canRetry ? (
            <button className="text-button" type="button" onClick={onRetry}>
              Retry payment ({attemptCount}/{maxAttempts})
            </button>
          ) : (
            <button className="text-button" type="button" disabled>
              Retry unavailable ({attemptCount}/{maxAttempts})
            </button>
          )}
        </>
      )}
      {status === 'Success' && (
        <p>Your transaction has been added to the history.</p>
      )}
      {isTerminal && (
        <button
          className="secondary-button"
          type="button"
          onClick={onNewPayment}
        >
          Start a new payment
        </button>
      )}
    </section>
  )
}
