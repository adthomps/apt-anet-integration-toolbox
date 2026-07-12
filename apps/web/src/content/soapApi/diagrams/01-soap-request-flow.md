# SOAP API Request Flow

```mermaid
sequenceDiagram
    autonumber
    participant Server as Merchant Server
    participant WSDL as Service.asmx?WSDL
    participant Anet as api2.authorize.net/soap/v1/Service.asmx

    Server->>WSDL: Generate typed client from WSDL (one-time build step)
    Server->>Server: Wrap credentials in MerchantAuthenticationType
    Server->>Anet: Call operation (e.g. CreateCustomerProfile)
    Anet-->>Server: SOAP response with ResultCode
    alt ResultCode is Ok
        Server->>Server: Deserialize typed response object
    else ResultCode is Error
        Server->>Server: Read Messages[].Code / Text, surface safe error
    end
    Note over Server,Anet: No new features are added to this API — plan migration to XML/JSON API
```

## Key Points

- A WSDL-generated client is required before making calls — this adds build complexity compared to a plain JSON POST.
- `MerchantAuthenticationType` carries API Login ID + Transaction Key and must stay server-side.
- Card data submitted directly in the SOAP envelope requires SAQ D — prefer the XML/JSON API with `opaqueData` nonces for any new payment work.
- Every operation used here (CIM, ARB, reporting) has a direct XML/JSON API equivalent.

## When To Use

- Maintaining an existing SOAP integration without a full rewrite.
- Understanding legacy CIM/ARB call shapes before migrating to the XML/JSON API.
