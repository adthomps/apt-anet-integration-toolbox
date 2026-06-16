# Accept Customer Integration Flow

A visual workflow showing how Accept Customer Profile Page manages stored payment methods.

## Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Server as Your Server
    participant Anet as Authorize.net
    participant Profile as Customer Profile Page

    Customer->>Page: Access payment settings
    Page->>Server: Request profile page token
    Server->>Anet: getHostedProfilePageRequest
    Note right of Server: Include customerProfileId
    Anet-->>Server: profileToken (short-lived)
    Server-->>Page: Return profileToken
    Page->>Profile: Load iframe with token
    Customer->>Profile: Add/Edit/Delete payment methods
    Profile->>Anet: Update customer profile
    Anet-->>Profile: Confirmation
    Profile-->>Page: iFrameCommunicator message
    Page->>Customer: Display success message
```

## Key Points

- **Customer Profiles**: Stored payment methods for repeat customers
- **Self-Service**: Customers manage their own payment methods
- **PCI DSS SAQ A**: Payment data never touches your servers
- **Token Security**: Short-lived tokens for each session

## When to Use

- Subscription and recurring billing
- Customer account management portals
- Multi-payment method storage
- Repeat customer checkout optimization
