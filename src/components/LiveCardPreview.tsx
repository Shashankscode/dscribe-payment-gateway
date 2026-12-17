import type { PaymentFormValues } from '../types/payment'
import { detectCardBrand, formatCardNumber } from '../utils/cardUtils'

interface LiveCardPreviewProps {
  values: PaymentFormValues
}

export function LiveCardPreview({ values }: LiveCardPreviewProps) {
  const brand = detectCardBrand(values.cardNumber)

  return (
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
            <span className="preview-expiry">{values.expiry || 'MM/YY'}</span>
          </div>
        </div>
      </div>
      <p className="preview-note">
        Your card details are used only for this simulated payment.
      </p>
    </aside>
  )
}
