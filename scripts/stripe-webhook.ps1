$ErrorActionPreference = 'Stop'

$stripeEvents = @(
    'checkout.session.completed'
    'invoice.paid'
    'invoice.payment_failed'
    'customer.subscription.updated'
    'customer.subscription.deleted'
    'customer.subscription.pending_update_expired'
)

stripe listen --events ($stripeEvents -join ',') --forward-to localhost:8090/payment/webhooks/stripe
exit $LASTEXITCODE
