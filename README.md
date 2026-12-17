# Clearpay Checkout Demo

A responsive card-checkout demonstration built with React, TypeScript, and Redux Toolkit. It pairs a live card preview and validated payment form with a persistent transaction history. Payments are simulated locally by a mock gateway; no real payment is initiated.

> **Demo safety:** Do not enter real card details. This application is for demonstration and development only.

## Features

- Responsive checkout: payment form and live card preview alongside transaction history on desktop, with a single-column stack on narrow screens.
- Client-side validation for cardholder name, supported card number length, expiry, CVV, currency, and positive payment amount.
- Per-field real-time/blur validation, with submission disabled until the entire form is valid and while a payment is in progress.
- Live card brand, formatted number, name, and expiry preview as the form is filled.
- Clickable transaction history entries with an accessible full-detail dialog.
- Mock gateway outcomes with processing, success, failure, and timeout feedback.
- Idempotent retries capped at three attempts for a payment.
- Transaction history persisted in browser `localStorage`, including masked card details rather than the full card number or CVV.
- Accessible form labels and inline errors, focus on the first invalid field, focus-managed payment results, keyboard-visible focus styles, and reduced-motion support.

## Setup and run

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To validate and build the production bundle:

```bash
npm run build
```

The production files are generated in `dist/`.

## Project architecture

| Folder | Responsibility |
| --- | --- |
| `src/types/` | Shared TypeScript types for card brands, payment form values, payment lifecycle states, payloads, and transaction records. |
| `src/utils/` | Card brand detection, card/expiry formatting, currency formatting, form validation, and conversion from validated form values to a payment input. |
| `src/services/` | `mockGateway.ts`, a simulated asynchronous payment service that accepts an abort signal. |
| `src/store/` | Redux Toolkit store, payment slice/thunk, and guarded transaction storage helpers. |
| `src/hooks/` | Typed Redux `useAppDispatch` and `useAppSelector` hooks. |
| `src/components/` | `PaymentForm.tsx` owns field-level interaction and validation feedback; `LiveCardPreview.tsx` mirrors the form; `PaymentStatusScreen.tsx` announces lifecycle changes and provides retry actions; `TransactionHistory.tsx` lists saved records; `TransactionDetailModal.tsx` shows the selected record's complete safe-to-display details. |

`src/main.tsx` mounts the application under React Strict Mode and the Redux Provider. `src/App.tsx` is a thin layout shell that composes the semantic landmarks and connects components to the typed Redux hooks. `src/utils/paymentForm.ts` supplies initial form values and creates the normalized payment input. `src/App.css` defines the responsive workspace and component styles; `src/index.css` contains global defaults.

## State and architecture decisions

Redux Toolkit is used to keep the payment lifecycle and transaction history in one predictable state model:

- **Five payment states:** `Idle`, `Processing`, `Success`, `Failed`, and `Timeout`. The slice records transitions and updates the same transaction record as an attempt progresses.
- **Async processing and timeout:** `createAsyncThunk` runs the gateway request. The thunk creates an `AbortController` and aborts the request after six seconds; aborts are represented as `Timeout`, while gateway declines are `Failed`.
- **Idempotency and retry limit:** A new submission receives a `crypto.randomUUID()` transaction ID. Retries reuse the active payload's ID so the attempt updates the same transaction. The thunk condition prevents parallel processing and caps retries at three attempts.
- **Persistent history:** A store middleware detects transaction-list changes and saves the transaction list to `localStorage`. Loading validates stored entries and ignores malformed records. Only display-safe transaction details are persisted; full card data and CVV are not written to storage.
- **Typed UI integration:** Shared form and domain types plus typed dispatch/selector hooks help keep UI, reducers, and utilities aligned.

## Key assumptions

### Mock gateway outcomes

The mock gateway samples one random value per request:

- **60% success** after about two seconds.
- **25% decline/failure** after about two seconds, with a randomly selected decline reason.
- **15% delayed response**, which exceeds the six-second client timeout and is treated as a timeout.

These are deterministic branches of a local simulation, not production gateway behavior.

### Card and validation rules

- Visa is identified by the `4` prefix; American Express by `34` or `37`; Mastercard by prefixes `51`–`55` or `2221`–`2720`.
- American Express numbers are expected to contain 15 digits and other numbers 16 digits. CVV is 4 digits for American Express and 3 digits otherwise.
- Expiry is entered as `MM/YY` and must be the current month or later. Amounts must be positive and may have up to two decimal places. The supported currencies are USD and INR.
- These checks are suitable for a UI exercise only. Real card acceptance, validation, tokenization, and payment processing belong to a compliant payment provider. No third-party payment SDK is included in this project.

### Accessibility and focus

Form controls have visible programmatic labels and associate field-level validation messages with invalid controls. Invalid submissions remain disabled; if a form is submitted through another mechanism, focus moves to the first invalid field without displaying every field error at once. After a payment outcome, focus moves directly to the status heading. The transaction detail dialog supports keyboard dismissal and receives focus when opened; retry and new-payment actions remain keyboard operable. Focus indicators, sufficient text contrast, live status announcements, and reduced-motion styles are provided.

## Links

- Live demo: `(https://dscribe-payment-gateway-rho.vercel.app/)`
- Repository: `https://github.com/Shashankscode/dscribe-payment-gateway`
