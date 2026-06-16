
# Demo Product API Examples

## Example: Simulate Payment Success

```ts
// Simulate a successful payment
fetch('/api/demo-product', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({
		amount: 49.99,
		cardNumber: '4111111111111111', // any test card
		scenario: 'success' // triggers a success response
	})
})
	.then(res => res.json())
	.then(data => console.log('Success:', data));
```

**Sample Success Response:**

```json
{
	"status": "approved",
	"transactionId": "demo-123456",
	"amount": 49.99,
	"message": "Payment approved (simulated)"
}
```

---

## Example: Simulate Payment Failure

```ts
// Simulate a failed payment
fetch('/api/demo-product', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({
		amount: 49.99,
		cardNumber: '4000000000000002', // triggers a failure
		scenario: 'fail' // triggers a failure response
	})
})
	.then(res => res.json())
	.then(data => console.log('Failure:', data));
```

**Sample Failure Response:**

```json
{
	"status": "declined",
	"transactionId": null,
	"amount": 49.99,
	"message": "Payment declined (simulated)"
}
```
