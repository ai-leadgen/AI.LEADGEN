# Current work
- [x] Enlarged bilingual header; separate plan checkout; footer admin lock with a server password check; interactive role filters; 62 unique five-language buyer scripts; 12 guest teasers and 25 free-member unlocks; exact six-monthly/two-annual early-bird prices; exact copyright.
- [x] Email/password and Google sign-in; simulated 6-digit preview verification explicitly separate from real accounts and billed AI.
- [x] Owner chose preview-only simulated 6-digit verification for now; real sign-up keeps the emailed confirmation link.
- [x] PayPal test account linked; subscription API access verified without creating charges.
- [x] PayPal test-mode subscriptions for all eight plans: plans created in the test account, PayPal button in checkout, paid members unlock the whole buyer pool, account panel with next charge and two-step cancel (access kept until the paid period ends), in-app renewal notice from three days before a charge, signed PayPal notifications keep status current.
- [ ] Owner to complete one full test purchase and cancellation with a PayPal sandbox buyer account (approval inside PayPal's window could not be automated).
- [ ] Going live: link a live PayPal account, set PAYPAL_TEST_MODE to false in src/lib/billing.ts, register the PayPal notification address for the live account and store its id as PAYPAL_WEBHOOK_ID. Plans are recreated automatically for the new account.
- [ ] Email renewal reminder three days before each charge needs a sender domain; only the in-app notice exists. Plan switching requires cancelling first. Live sales also require a permitted live lead source.
- [x] Confirmed real member access, live AI script generation and copy, admin password access and isolation, and sign-out with a temporary confirmed test account.
- [ ] Google provider sign-in and real sign-up email delivery: Google is enabled and its button is present, but the provider flow and receipt of confirmation email need the owner to check with their account.

- [x] Stacked equal-width bilingual header, seven region controls with local sample budgets/pain points and three-step guide, desktop 3x2 monthly grid and annual pair.
- [x] Two securely provisioned owner accounts; both real sign-ins checked, free full lead access and gold admin button. Footer lock and server-side denial of ordinary members/fake passes checked.
- [x] Name/email/password registration form, resend confirmation state, preview six-digit simulation; My Account profile edits persisted and ordinary member isolation checked.
- [ ] Password changes: form uses current_password and new password correctly, but Lovable Cloud Auth /user returns 500 unexpected_failure; logs confirm a service panic. Needs the Auth service fixed, not an admin bypass.
- [x] Contact form saved and owner notification sent (one test email confirmed); nine owner admin modules with member search, ticket reply/reopen, categories, statistics, retention settings, live subscription-derived finance and announcement publish/edit/delete ticker.
- [x] Terms, Privacy, Refund & Cancellation and Membership Plans links. Policy drafts require owner/legal review before commercial launch.
- [ ] The million-channel crawler and regional buyer counts are requested display figures, not connected live inventory. A permitted live data source is still required.
