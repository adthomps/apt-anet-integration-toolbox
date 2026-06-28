# High-Level Upgrade Outline: SIM to Accept Hosted

High-level outline for migrating from SIM to Accept Hosted — covering what changes (HMAC fingerprint → token, relay URL → iFrameCommunicator), what to preserve, and how to validate after cutover.


## 1. Assessment & Planning
- **Review Current SIM Implementation**
  - Identify all SIM endpoints, fingerprint logic, Silent Post handling, and relay response usage.
  - Document customizations, fulfillment logic, and integration points.
- **Stakeholder Alignment**
  - Communicate migration goals: security, compliance, UX, and future-proofing.
  - Set migration timeline and testing requirements.

## 2. Feature Mapping
- **transact.dll** → Hosted payment page (Authorize.net hosts the payment form, reducing PCI scope.)
- **Fingerprint** → Hosted payment token (Token replaces fingerprint logic for secure session.
- **Silent Post** → Webhooks (Native webhooks for real-time fulfillment and notifications.)
- **Relay Response** → Return URL (optional) (Use Accept Hosted return URL for post-payment redirect.)

## 3. Migration Steps

### Step 1: Modernize Fulfillment
- Implement Accept Hosted webhooks for payment notifications.
- Refactor fulfillment logic to respond to webhook events, not redirects.

### Step 2: Abstract Checkout Trigger
- Isolate SIM form generation and payment initiation logic.
- Prepare for token-based redirect flow.

### Step 3: Integrate Accept Hosted
- Implement getHostedPaymentPageRequest to obtain payment token.
- Redirect users to the hosted payment page using the token.
- Configure return URL for post-payment navigation.

### Step 4: Remove SIM Dependencies
- Remove fingerprint calculation and validation.
- Decommission transact.dll endpoint.
- Remove Silent Post handling and legacy relay response logic.

## 4. Testing & Validation
- **End-to-End Testing**
  - Validate payment flow, webhook fulfillment, and return URL handling.
  - Test error scenarios and edge cases.
- **Security & Compliance**
  - Confirm PCI boundaries and sensitive data handling.
  - Review logs and ensure no sensitive data exposure.

## 5. Post-Migration Checklist
- Update documentation and training materials.
- Communicate changes to stakeholders and support teams.
- Monitor for issues and optimize based on feedback.

