import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAppDispatch } from './hooks/useAppDispatch'
import { useAppSelector } from './hooks/useAppSelector'
import { submitPayment, resetPayment } from './store/paymentSlice'
import type { Currency, PaymentFormErrors, PaymentFormValues } from './types/payment'
import {
  detectCardBrand,
  formatCardNumber,
  formatCurrencyAmount,
  formatExpiry,
} from './utils/cardUtils'
import { validateAllFields } from './utils/validation'
import './App.css'

const initialFormValues: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'USD',
}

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
  const [values, setValues] = useState(initialFormValues)
  const [errors, setErrors] = useState<PaymentFormErrors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const isProcessing = status === 'Processing'
  const canRetry =
    (status === 'Failed' || status === 'Timeout') &&
    attemptCount < maxAttempts &&
    activePayload !== null
  const brand = detectCardBrand(values.cardNumber)

  useEffect(() => {
    if (status === 'Success' || status === 'Failed' || status === 'Timeout') {
      resultRef.current?.focus()
    }
  }, [status])

  function updateField<K extends keyof PaymentFormValues>(
    field: K,
    value: PaymentFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formErrors = validateAllFields(values)
    setErrors(formErrors)

    if (Object.keys(formErrors).length > 0) {
      requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus()
      })
      return
    }

    const [expiryMonth, expiryYear] = values.expiry.split('/')
    dispatch(
      submitPayment({
        cardholderName: values.cardholderName.trim(),
        cardNumber: values.cardNumber.replace(/\D/g, ''),
        expiryMonth,
        expiryYear,
        cvv: values.cvv,
        amount: Number(values.amount),
        currency: values.currency,
      }),
    )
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
    setValues(initialFormValues)
    setErrors({})
  }

  const isTerminal =
    status === 'Success' ||
    (status !== 'Idle' && status !== 'Processing' && !canRetry)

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
              <div className="form-panel panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">PAYMENT DETAILS</p>
                    <h2 id="payment-title">Card information</h2>
                  </div>
                  <span className="step-label">01 / 01</span>
                </div>

                <form ref={formRef} onSubmit={handleSubmit} noValidate>
                  <fieldset disabled={status !== 'Idle'} className="form-fields">
                    <label className="field" htmlFor="cardholderName">
                      <span>Cardholder name</span>
                      <input
                        id="cardholderName"
                        name="cardholderName"
                        type="text"
                        autoComplete="cc-name"
                        placeholder="Name on card"
                        value={values.cardholderName}
                        onChange={(event) =>
                          updateField('cardholderName', event.currentTarget.value)
                        }
                        aria-invalid={Boolean(errors.cardholderName)}
                        aria-describedby={
                          errors.cardholderName ? 'cardholderName-error' : undefined
                        }
                      />
                      {errors.cardholderName && (
                        <span className="field-error" id="cardholderName-error">
                          {errors.cardholderName}
                        </span>
                      )}
                    </label>

                    <label className="field" htmlFor="cardNumber">
                      <span>Card number</span>
                      <div className="input-with-mark">
                        <input
                          id="cardNumber"
                          name="cardNumber"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="0000 0000 0000 0000"
                          value={formatCardNumber(values.cardNumber)}
                          onChange={(event) =>
                            updateField(
                              'cardNumber',
                              event.currentTarget.value.replace(/\D/g, '').slice(0, 16),
                            )
                          }
                          aria-invalid={Boolean(errors.cardNumber)}
                          aria-describedby={
                            errors.cardNumber ? 'cardNumber-error' : undefined
                          }
                        />
                        <span className={`brand-chip brand-${brand}`} aria-hidden="true">
                          {brand === 'unknown' ? 'CARD' : brand}
                        </span>
                      </div>
                      {errors.cardNumber && (
                        <span className="field-error" id="cardNumber-error">
                          {errors.cardNumber}
                        </span>
                      )}
                    </label>

                    <div className="field-row">
                      <label className="field" htmlFor="expiry">
                        <span>Expiry date</span>
                        <input
                          id="expiry"
                          name="expiry"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={formatExpiry(values.expiry)}
                          onChange={(event) =>
                            updateField('expiry', event.currentTarget.value)
                          }
                          aria-invalid={Boolean(errors.expiry)}
                          aria-describedby={errors.expiry ? 'expiry-error' : undefined}
                        />
                        {errors.expiry && (
                          <span className="field-error" id="expiry-error">
                            {errors.expiry}
                          </span>
                        )}
                      </label>
                      <label className="field" htmlFor="cvv">
                        <span>Security code</span>
                        <input
                          id="cvv"
                          name="cvv"
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder={brand === 'amex' ? '••••' : '•••'}
                          maxLength={4}
                          value={values.cvv}
                          onChange={(event) =>
                            updateField(
                              'cvv',
                              event.currentTarget.value.replace(/\D/g, '').slice(0, 4),
                            )
                          }
                          aria-invalid={Boolean(errors.cvv)}
                          aria-describedby={errors.cvv ? 'cvv-error' : undefined}
                        />
                        {errors.cvv && (
                          <span className="field-error" id="cvv-error">
                            {errors.cvv}
                          </span>
                        )}
                      </label>
                    </div>

                    <div className="field-row amount-row">
                      <label className="field" htmlFor="amount">
                        <span>Amount</span>
                        <input
                          id="amount"
                          name="amount"
                          type="text"
                          inputMode="decimal"
                          placeholder="0.00"
                          value={values.amount}
                          onChange={(event) =>
                            updateField('amount', event.currentTarget.value)
                          }
                          aria-invalid={Boolean(errors.amount)}
                          aria-describedby={errors.amount ? 'amount-error' : undefined}
                        />
                        {errors.amount && (
                          <span className="field-error" id="amount-error">
                            {errors.amount}
                          </span>
                        )}
                      </label>
                      <label className="field" htmlFor="currency">
                        <span>Currency</span>
                        <select
                          id="currency"
                          name="currency"
                          value={values.currency}
                          onChange={(event) =>
                            updateField('currency', event.currentTarget.value as Currency)
                          }
                          aria-invalid={Boolean(errors.currency)}
                          aria-describedby={
                            errors.currency ? 'currency-error' : undefined
                          }
                        >
                          <option value="USD">USD</option>
                          <option value="INR">INR</option>
                        </select>
                        {errors.currency && (
                          <span className="field-error" id="currency-error">
                            {errors.currency}
                          </span>
                        )}
                      </label>
                    </div>
                  </fieldset>

                  {status === 'Idle' && (
                    <button className="primary-button" type="submit">
                      Pay {values.amount && Number(values.amount) > 0
                        ? formatCurrencyAmount(Number(values.amount), values.currency)
                        : 'now'}
                    </button>
                  )}
                  {isProcessing && (
                    <button className="primary-button" type="button" disabled>
                      <span className="loading-dot" aria-hidden="true" />
                      Processing payment…
                    </button>
                  )}
                </form>

                {(status === 'Processing' ||
                  status === 'Success' ||
                  status === 'Failed' ||
                  status === 'Timeout') && (
                  <div
                    ref={resultRef}
                    className={`payment-result result-${status.toLowerCase()}`}
                    role="status"
                    aria-live="polite"
                    tabIndex={-1}
                  >
                    <strong>
                      {status === 'Processing' && 'Payment is processing'}
                      {status === 'Success' && 'Payment successful'}
                      {status === 'Failed' && 'Payment failed'}
                      {status === 'Timeout' && 'Payment timed out'}
                    </strong>
                    {status === 'Processing' && (
                      <span>
                        Please wait while the mock gateway responds. Attempt{' '}
                        {attemptCount} of {maxAttempts}.
                      </span>
                    )}
                    {(status === 'Failed' || status === 'Timeout') && (
                      <>
                        <span>
                          {errorMessage ?? 'The payment could not be completed.'}
                        </span>
                        {canRetry ? (
                          <button
                            className="text-button"
                            type="button"
                            onClick={retryPayment}
                          >
                            Retry payment ({attemptCount}/{maxAttempts})
                          </button>
                        ) : (
                          <span>Maximum attempts reached.</span>
                        )}
                      </>
                    )}
                    {status === 'Success' && (
                      <span>Your transaction has been added to the history.</span>
                    )}
                  </div>
                )}

                {isTerminal && (
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={startNewPayment}
                  >
                    Start a new payment
                  </button>
                )}
              </div>

              <aside className="preview-panel" aria-labelledby="preview-title">
                <div className="section-label">
                  <p className="eyebrow">LIVE PREVIEW</p>
                  <h2 id="preview-title">Your card</h2>
                </div>
                <div className="bank-card" aria-label="Live payment card preview">
                  <div className="card-topline">
                    <span className="card-chip" aria-hidden="true" />
                    <span className="card-brand">
                      {brand === 'unknown' ? 'CARD' : brand.toUpperCase()}
                    </span>
                  </div>
                  <p className="preview-number">
                    {formatCardNumber(values.cardNumber) || '•••• •••• •••• ••••'}
                  </p>
                  <div className="card-bottomline">
                    <div>
                      <span className="card-caption">CARDHOLDER</span>
                      <span className="preview-name">
                        {values.cardholderName || 'YOUR NAME'}
                      </span>
                    </div>
                    <div>
                      <span className="card-caption">EXPIRES</span>
                      <span className="preview-expiry">
                        {values.expiry || 'MM/YY'}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="preview-note">
                  Your card details are used only for this simulated payment.
                </p>
              </aside>
            </div>
          </section>

          <section
            className="history-section panel"
            aria-labelledby="history-title"
          >
            <div className="panel-heading history-heading">
              <div>
                <p className="eyebrow">YOUR ACTIVITY</p>
                <h2 id="history-title">Transaction history</h2>
              </div>
              <span className="history-count">{transactions.length}</span>
            </div>
            <p className="history-description">
              Recent payment attempts are saved on this device.
            </p>

            {transactions.length === 0 ? (
              <div className="empty-history">
                <span className="empty-icon" aria-hidden="true">
                  —
                </span>
                <h3>No transactions yet</h3>
                <p>Your payment activity will appear here.</p>
              </div>
            ) : (
              <ul className="transaction-list" aria-label="Recent transactions">
                {transactions.map((transaction) => (
                  <li className="transaction-item" key={transaction.id}>
                    <div className="transaction-main">
                      <div>
                        <span
                          className={`status-pill status-${transaction.status.toLowerCase()}`}
                        >
                          {transaction.status}
                        </span>
                        <p className="transaction-card">
                          {transaction.cardBrand === 'unknown'
                            ? 'Card'
                            : transaction.cardBrand}
                          {' · '}
                          {transaction.maskedCardNumber || '••••'}
                        </p>
                      </div>
                      <strong className="transaction-amount">
                        {formatCurrencyAmount(
                          transaction.amount,
                          transaction.currency,
                        )}
                      </strong>
                    </div>
                    <div className="transaction-meta">
                      <span>
                        {transaction.createdAt
                          ? new Intl.DateTimeFormat(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(transaction.createdAt))
                          : 'Date unavailable'}
                      </span>
                      <span className="transaction-id">
                        ID {transaction.id.slice(0, 8)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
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
