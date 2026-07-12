export type PaymentRail = "card" | "ach";
export type ScenarioCategory = "decline" | "avs" | "cvv" | "partial_auth" | "prepaid" | "ach" | "success";

export type FieldKey =
  | "card.pan"
  | "card.exp"
  | "card.cvv"
  | "billTo.postalCode"
  | "transaction.amount"
  | "ach.routingNumber"
  | "ach.accountNumber"
  | "ach.accountType";

export type FieldRequirement = {
  field: FieldKey;
  label: string;
  value: string;        // exact value to use
  optional?: boolean;
  helper?: string;      // short note shown under value
  masked?: boolean;     // mask by default (PAN, account number)
};

export type TestCard = {
  id: string;
  brand: string;
  pan: string;
  expHint: string;  // "Any future date" / "Auto"
  cvvHint: string;  // "Any 3-digit" / "Any 4-digit"
  recommended?: boolean;
};

export type TestAch = {
  id: string;
  routingNumber: string;
  accountNumber: string;
  accountType: "Checking" | "Savings";
  recommended?: boolean;
};

export type Scenario = {
  id: string;
  category: ScenarioCategory;
  title: string;
  description: string; // always present for type safety
  rail: PaymentRail;
  requirements: ReadonlyArray<FieldRequirement>;
  recommendedInstrumentId?: string;
  expected: {
    label: string;
    details?: string;
  };
  customerProfile?: {
    email: string;
    customerProfileId: string;
    paymentProfileId: string;
    shippingProfileId?: string;
  };
};

function createFutureExpiration(yearsAhead = 4) {
  const now = new Date();
  const future = new Date(now.getFullYear() + yearsAhead, now.getMonth(), 1);
  const month = String(future.getMonth() + 1).padStart(2, '0');
  const year = String(future.getFullYear()).slice(-2);
  return `${month}/${year}`;
}

const defaultExpiration = createFutureExpiration(4);

export const AUTHORIZE_NET_SANDBOX_SIMPLE = {
  banner: {
    title: "Sandbox only",
    message: "These values only work in sandbox mode. Never use in production.",
  },
  instruments: {
    cards: [
      {
        id: "visa_4111",
        brand: "Visa",
        pan: "4111111111111111",
        expHint: defaultExpiration,
        cvvHint: "Use 123 unless a scenario explicitly says otherwise",
        recommended: true,
      },
      {
        id: "mc_5424",
        brand: "Mastercard",
        pan: "5424000000000015",
        expHint: defaultExpiration,
        cvvHint: "Use 123 unless a scenario explicitly says otherwise",
      },
      {
        id: "amex_3700",
        brand: "American Express",
        pan: "370000000000002",
        expHint: defaultExpiration,
        cvvHint: "Any valid 4-digit (e.g., 1234)",
      },
      {
        id: "disc_6011",
        brand: "Discover",
        pan: "6011000000000012",
        expHint: defaultExpiration,
        cvvHint: "Use 123 unless a scenario explicitly says otherwise",
      },
    ] as const,
    ach: [
      {
        id: "ach_default",
        routingNumber: "125000024",
        accountNumber: "123456789",
        accountType: "Checking",
        recommended: true,
      },
    ] as const,
  },
  scenarios: [
    {
      id: "customer_profile_success",
      category: "success",
      title: "Returning Customer: Profile Success",
      description: "Simulates a returning customer using a stored profile.",
      rail: "card",
      requirements: [
        { field: "transaction.amount", label: "Amount", value: "Any (e.g., 12.34)" },
      ],
      expected: { label: "Approved", details: "Profile-based transaction approved." },
      customerProfile: {
        email: "sandbox-customer@example.com",
        customerProfileId: "527136383"
      }
    },
    {
      id: "success_default",
      category: "success",
      title: "Default success",
      description: "Use the recommended card with normal values.",
      rail: "card",
      recommendedInstrumentId: "visa_4111",
      requirements: [
        { field: "card.exp", label: "Expiration", value: defaultExpiration },
        { field: "card.cvv", label: "CVV", value: "123" },
        { field: "billTo.postalCode", label: "ZIP", value: "98001", optional: true },
        { field: "transaction.amount", label: "Amount", value: "Any (e.g., 12.34)" },
      ],
      expected: { label: "Approved", details: "Standard sandbox approval." },
    },
    {
      id: "decline_zip_46282",
      category: "decline",
      title: "General decline",
      description: "Triggers a general decline response.",
      rail: "card",
      recommendedInstrumentId: "visa_4111",
      requirements: [
        { field: "billTo.postalCode", label: "ZIP", value: "46282", helper: "Use this ZIP to trigger decline." },
        { field: "card.exp", label: "Expiration", value: defaultExpiration },
        { field: "card.cvv", label: "CVV", value: "123" },
        { field: "transaction.amount", label: "Amount", value: "Any (e.g., 12.34)" },
      ],
      expected: { label: "Declined", details: "General decline (simulated)." },
    },
    {
      id: "avs_N_46205",
      category: "avs",
      title: "AVS: N — No match",
      rail: "card",
      recommendedInstrumentId: "visa_4111",
      requirements: [
        { field: "billTo.postalCode", label: "ZIP", value: "46205" },
        { field: "card.exp", label: "Expiration", value: defaultExpiration },
        { field: "card.cvv", label: "CVV", value: "123" },
      ],
      expected: { label: "AVS = N", details: "No match." },
    },
    {
      id: "cvv_N_901",
      category: "cvv",
      title: "CVV: N — No match",
      rail: "card",
      recommendedInstrumentId: "visa_4111",
      requirements: [
        { field: "card.cvv", label: "CVV", value: "901", helper: "Use this CVV value to trigger status N." },
        { field: "card.exp", label: "Expiration", value: defaultExpiration },
        { field: "billTo.postalCode", label: "ZIP", value: "98001 (optional)", optional: true },
      ],
      expected: { label: "CVV = N", details: "Does NOT match." },
    },
    {
      id: "ach_under_100",
      category: "ach",
      title: "ACH: Approved under $100",
      rail: "ach",
      recommendedInstrumentId: "ach_default",
      requirements: [
        { field: "transaction.amount", label: "Amount", value: "Under 100.00 (e.g., 12.34)" },
      ],
      expected: { label: "Approved", details: "ACH under $100 accepted (simulated)." },
    },
    {
      id: "ach_over_100",
      category: "ach",
      title: "ACH: Declined $100+",
      rail: "ach",
      recommendedInstrumentId: "ach_default",
      requirements: [
        { field: "transaction.amount", label: "Amount", value: "100.00 or more (e.g., 100.00)" },
      ],
      expected: { label: "Declined", details: "ACH $100+ declined (simulated)." },
    },
  ] as const,
} as const;
