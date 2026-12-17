import { useState } from 'react'
import { LiveCardPreview } from './components/LiveCardPreview'
import { PaymentForm } from './components/PaymentForm'
import { PaymentStatusScreen } from './components/PaymentStatusScreen'
import { TransactionHistory } from './components/TransactionHistory'
import { useAppDispatch } from './hooks/useAppDispatch'
import { useAppSelector } from './hooks/useAppSelector'
import { resetPayment, submitPayment } from './store/paymentSlice'
import type { PaymentFormValues } from './types/payment'
import { initialPaymentFormValues, createPaymentInput } from './utils/paymentForm'
import './App.css'

function App() {
  const dispatch = useAppDispatch()
  const {
    status,
    activePayload,
    attemptCount,
    maxAttempts,
    errorMessage,
    transactions,
  } = useAppSelector((state) => state.payment)
  const [values, setValues] = useState(initialPaymentFormValues)
  const [formResetKey, setFormResetKey] = useState(0)
  const canRetry =
    (status === 'Failed' || status === 'Timeout') &&
    attemptCount < maxAttempts &&
    activePayload !== null

  function handlePaymentSubmit(formValues: PaymentFormValues) {
    dispatch(submitPayment(createPaymentInput(formValues)))
  }

  function retryPayment() {
    if (!activePayload || !canRetry) {
      return
    }

    dispatch(
      submitPayment({
        cardholderName: activePayload.cardholderName,
        cardNumber: activePayload.cardNumber,
        expiryMonth: activePayload.expiryMonth,
        expiryYear: activePayload.expiryYear,
        cvv: activePayload.cvv,
        amount: activePayload.amount,
        currency: activePayload.currency,
      }),
    )
  }

  function startNewPayment() {
    dispatch(resetPayment())
    setValues(initialPaymentFormValues)
    setFormResetKey((current) => current + 1)
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="Clearpay home">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>Clearpay</span>
        </a>
        <div className="secure-label">
          <span className="secure-dot" aria-hidden="true" />
          Secure checkout demo
        </div>
      </header>

      <main id="top" className="page-content">
        <div className="page-heading">
          <p className="eyebrow">PAYMENT WORKSPACE</p>
          <h1>Complete your payment</h1>
          <p className="page-intro">
            Enter your card details to try the checkout. This demo uses a mock
            payment gateway and does not charge a card.
          </p>
        </div>

        <div className="workspace-grid">
          <section className="payment-section" aria-labelledby="payment-title">
            <div className="payment-layout">
              <PaymentForm
                key={formResetKey}
                values={values}
                disabled={status !== 'Idle'}
                onValuesChange={setValues}
                onSubmit={handlePaymentSubmit}
              />
              <LiveCardPreview values={values} />
            </div>
            <PaymentStatusScreen
              status={status}
              errorMessage={errorMessage}
              attemptCount={attemptCount}
              maxAttempts={maxAttempts}
              canRetry={canRetry}
              onRetry={retryPayment}
              onNewPayment={startNewPayment}
            />
          </section>

          <TransactionHistory transactions={transactions} />
        </div>
      </main>

      <footer className="site-footer">
        <span>Clearpay checkout simulation</span>
        <span>Demo only · No real payment is processed</span>
      </footer>
    </div>
  )
}

export default App
