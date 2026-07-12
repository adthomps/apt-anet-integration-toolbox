
// Authorize.net sandbox test data and scenario tables for TestInfoCard and demo pages


const createFutureExpiration = (yearsAhead = 4) => {
  const now = new Date();
  const future = new Date(now.getFullYear() + yearsAhead, now.getMonth(), 1);
  const month = String(future.getMonth() + 1).padStart(2, '0');
  const year = String(future.getFullYear()).slice(-2);
  return `${month}/${year}`;
};

const futureExpiration = createFutureExpiration(4);



// --- All Test Cards (with type property for grouping) ---
export const AUTHORIZE_NET_TEST_CARDS = [
  // Success Cards
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Success (default)', type: 'success' },
  { brand: 'Visa', number: '4012888818888', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'Visa', number: '4007000000027', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'Mastercard', number: '5424000000000015', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'Mastercard', number: '2223000010309703', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'Mastercard', number: '2223000010309711', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'American Express', number: '370000000000002', exp: futureExpiration, cvv: '1234', scenario: 'Success', type: 'success' },
  { brand: 'Discover', number: '6011000000000012', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'JCB', number: '3088000000000017', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'Diners Club', number: '38000000000006', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'China UnionPay', number: '6221499053360818', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'China UnionPay', number: '6262320002000067', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  { brand: 'China UnionPay', number: '6284480000000008', exp: futureExpiration, cvv: '123', scenario: 'Success', type: 'success' },
  // Decline/Failure/Error/AVS/CVV/Partial/Prepaid Cards
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Decline (use ZIP 46282)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'AVS: Invalid/Not allowed (ZIP 46203)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'AVS: Non-US bank (ZIP 46204)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'AVS: No Match (ZIP 46205)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'AVS: Address Match, ZIP No Match (ZIP 46201)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'CVV: Match (use default CVV 123)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '901', scenario: 'CVV: No Match (901)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'CVV: Not Processed (use default CVV 123)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'CVV: Should be on card, not indicated (use default CVV 123)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'CVV: Issuer not certified (use default CVV 123)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Partial Auth (ZIP 46225)', type: 'error' },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Prepaid Auth (ZIP 46226)', type: 'error', prepaidNote: true },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Prepaid Auth, negative balance (ZIP 46227)', type: 'error', prepaidNote: true },
  { brand: 'Visa', number: '4111111111111111', exp: futureExpiration, cvv: '123', scenario: 'Prepaid Auth, zero balance (ZIP 46228)', type: 'error', prepaidNote: true },
];

export const AUTHORIZE_NET_TEST_ACH = {
  routing: '125000024', // Example valid routing number (Bank of America, WA)
  account: '123456789', // Any random account number
  type: 'Checking',
  scenario: 'ACH under $100: Success; $100+: Decline',
};

export const AUTHORIZE_NET_AVS_CODES = [
  { zip: '46203', code: 'E', meaning: 'AVS data invalid or not allowed.' },
  { zip: '46207', code: 'R', meaning: 'AVS system unavailable.' },
  { zip: '46204', code: 'G', meaning: 'Non-US bank, AVS not supported. Not applicable to American Express.' },
  { zip: '46209', code: 'U', meaning: 'Address info unavailable.' },
  { zip: '46208', code: 'S', meaning: 'US bank does not support AVS.' },
  { zip: '46205', code: 'N', meaning: 'No Match.' },
  { zip: '46201', code: 'A', meaning: 'Address Match, ZIP No Match.' },
  { zip: '46217', code: 'Z', meaning: 'ZIP Match, Address No Match.' },
  { zip: '46211', code: 'W', meaning: 'ZIP 9 Match, Address No Match. Not applicable to American Express.' },
  { zip: '46214', code: 'X', meaning: 'ZIP 9 Match, Address Match. Not applicable to Visa or American Express.' },
  { zip: '46225', code: '', meaning: 'Partial Auth - Remaining Balance: N/A, Authorized Amount: $1.23.' },
  { zip: '46226', code: '', meaning: 'Partial Auth - Remaining Balance: $1.23, Authorized Amount: Full Amount' },
  { zip: '46227', code: '', meaning: 'Prepaid Auth - Negative - Remaining Balance: -$1.23, Authorized Amount: Full Amount' },
  { zip: '46228', code: '', meaning: 'Prepaid Auth - Zero - Remaining Balance: $0, Authorized Amount: Full Amount' },
];

export const AUTHORIZE_NET_CVV_CODES = [
  { code: '123', status: 'M', meaning: 'Match/default for sandbox demos' },
  { code: '901', status: 'N', meaning: 'Does NOT Match.' },
  { code: '123', status: 'P', meaning: 'Not Processed (keep default CVV 123).' },
  { code: '123', status: 'S', meaning: 'Should be on card, not indicated (keep default CVV 123).' },
  { code: '123', status: 'U', meaning: 'Issuer not certified (keep default CVV 123).' },
];

export const AUTHORIZE_NET_SCENARIO_NOTES = [
  'Sandbox credentials only work in the sandbox. Never use in production.',
  `Expiration is auto-generated to ${futureExpiration} when the demo renders.`,
  'Use ZIP 98001 when a scenario does not require a specific ZIP trigger value.',
  'Use CVV 123 for sandbox card tests, except CVV N (No Match) which requires 901.',
  'To trigger a general decline, use ZIP code 46282.',
  'For AVS (address verification) responses, use the ZIP codes below.',
  'For CVV responses, use the card codes below.',
  'Partial and Prepaid Authorization Test Scenarios:',
  '',
  'You can trigger specific partial/prepaid authorization responses using these ZIP codes (for card-not-present) or amounts (for card-present):',
  '',
  'ZIP/Amount   | Result                  | Remaining Balance | Authorized Amount',
  '------------ | ----------------------- | ----------------- | -----------------',
  '46225/$462.25| Partial Authorization   | n/a               | $1.23',
  '46226/$462.26| Prepaid Authorization   | $1.23             | Full Amount',
  '46227/$462.27| Prepaid Authorization   | -$1.23 (negative) | Full Amount',
  '46228/$462.28| Prepaid Authorization   | $0                | Full Amount',
  '',
  'A prepaid card can have a negative balance if it is reloadable and a fee (such as a monthly fee) is charged after the balance is spent but before the card is reloaded. This is common for reloadable prepaid cards linked to a bank account.',
  '',
  'ACH: Transactions under $100 are accepted; $100+ will be declined.',
];
