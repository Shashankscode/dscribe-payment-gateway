import { useState, type FormEvent } from 'react'
import type {
  PaymentFormErrors,
  PaymentFormTouched,
  PaymentFormValues,
} from '../types/payment'
import {
  detectCardBrand,
  formatCardNumber,
  formatCurrencyAmount,
  formatExpiry,
} from '../utils/cardUtils'
import { isFormValid, validateField } from '../utils/validation'

interface PaymentFormProps {
  values: PaymentFormValues
  disabled: boolean
  onValuesChange: (values: PaymentFormValues) => void
  onSubmit: (values: PaymentFormValues) => void
}

const fieldOrder = [
  'cardholderName',
  'cardNumber',
  'expiry',
  'cvv',
  'amount',
  'currency',
] as const

export function PaymentForm({
  values,
  disabled,
  onValuesChange,
  onSubmit,
}: PaymentFormProps) {
  const [errors, setErrors] = useState<PaymentFormErrors>({})
  const [touched, setTouched] = useState<PaymentFormTouched>({})
  const formIsValid = isFormValid(values)
  const brand = detectCardBrand(values.cardNumber)

  function updateField<K extends keyof PaymentFormValues>(
    field: K,
    value: PaymentFormValues[K],
  ) {
    const nextValues = { ...values, [field]: value }
    onValuesChange(nextValues)
    setTouched((current) => ({ ...current, [field]: true }))
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, nextValues),
      ...(field === 'cardNumber' && touched.cvv
        ? { cvv: validateField('cvv', nextValues) }
        : {}),
    }))
  }

  function validateOnBlur(field: keyof PaymentFormValues) {
    setTouched((current) => ({ ...current, [field]: true }))
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, values),
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (disabled || !formIsValid) {
      const firstInvalidField = fieldOrder.find(
        (field) => validateField(field, values) !== undefined,
      )

      if (firstInvalidField) {
        setTouched((current) => ({ ...current, [firstInvalidField]: true }))
        setErrors((current) => ({
          ...current,
          [firstInvalidField]: validateField(firstInvalidField, values),
        }))
        document.getElementById(firstInvalidField)?.focus()
      }

      return
    }

    onSubmit(values)
  }

  function errorFor(field: keyof PaymentFormValues) {
    return touched[field] ? errors[field] : undefined
  }

  return (
    <div className="form-panel panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">PAYMENT DETAILS</p>
          <h2 id="payment-title">Card information</h2>
        </div>
        <span className="step-label">01 / 01</span>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <fieldset disabled={disabled} className="form-fields">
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
              onBlur={() => validateOnBlur('cardholderName')}
              aria-invalid={Boolean(errorFor('cardholderName'))}
              aria-describedby={
                errorFor('cardholderName') ? 'cardholderName-error' : undefined
              }
            />
            {errorFor('cardholderName') && (
              <span className="field-error" id="cardholderName-error">
                {errorFor('cardholderName')}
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
                maxLength={19}
                value={formatCardNumber(values.cardNumber)}
                onChange={(event) =>
                  updateField(
                    'cardNumber',
                    event.currentTarget.value.replace(/\D/g, '').slice(0, 16),
                  )
                }
                onBlur={() => validateOnBlur('cardNumber')}
                aria-invalid={Boolean(errorFor('cardNumber'))}
                aria-describedby={
                  errorFor('cardNumber') ? 'cardNumber-error' : undefined
                }
              />
              <span className={`brand-chip brand-${brand}`}>
                {brand === 'unknown' ? 'CARD' : brand}
              </span>
            </div>
            {errorFor('cardNumber') && (
              <span className="field-error" id="cardNumber-error">
                {errorFor('cardNumber')}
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
                  updateField('expiry', formatExpiry(event.currentTarget.value))
                }
                onBlur={() => validateOnBlur('expiry')}
                aria-invalid={Boolean(errorFor('expiry'))}
                aria-describedby={errorFor('expiry') ? 'expiry-error' : undefined}
              />
              {errorFor('expiry') && (
                <span className="field-error" id="expiry-error">
                  {errorFor('expiry')}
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
                onBlur={() => validateOnBlur('cvv')}
                aria-invalid={Boolean(errorFor('cvv'))}
                aria-describedby={errorFor('cvv') ? 'cvv-error' : undefined}
              />
              {errorFor('cvv') && (
                <span className="field-error" id="cvv-error">
                  {errorFor('cvv')}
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
                onBlur={() => validateOnBlur('amount')}
                aria-invalid={Boolean(errorFor('amount'))}
                aria-describedby={errorFor('amount') ? 'amount-error' : undefined}
              />
              {errorFor('amount') && (
                <span className="field-error" id="amount-error">
                  {errorFor('amount')}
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
                  updateField(
                    'currency',
                    event.currentTarget.value === 'INR' ? 'INR' : 'USD',
                  )
                }
                onBlur={() => validateOnBlur('currency')}
                aria-invalid={Boolean(errorFor('currency'))}
                aria-describedby={
                  errorFor('currency') ? 'currency-error' : undefined
                }
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
              </select>
              {errorFor('currency') && (
                <span className="field-error" id="currency-error">
                  {errorFor('currency')}
                </span>
              )}
            </label>
          </div>
        </fieldset>

        <button
          className="primary-button"
          type="submit"
          disabled={!formIsValid || disabled}
        >
          Pay now
          {values.amount && Number(values.amount) > 0
            ? ` ${formatCurrencyAmount(Number(values.amount), values.currency)}`
            : ''}
        </button>
      </form>
    </div>
  )
}
