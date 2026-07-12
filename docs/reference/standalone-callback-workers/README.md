# Standalone Callback Worker References

Reference-only examples for standalone Cloudflare Workers that handle Authorize.net SIM/DPM callbacks, silent post, and webhooks. These are not imported by `apt-anet-integration-toolbox` and are not mounted by the integration Worker.

Each subfolder is self-contained with a `worker.js` (modern `export default` module syntax), `wrangler.toml`, and any required environment variable files.

## Folders

| Folder | Worker name | Description |
|---|---|---|
| [relay/](relay/) | `anetreplayresponse` | Relay Response Method — receives POST from Authorize.net and returns receipt HTML to browser |
| [post/](post/) | `anetreceiptpagepost` | POST Method receipt — receives form POST and returns receipt HTML; includes a merchant-fields diagnostic variant |
| [get/](get/) | `anetreceiptpageget` | GET Method receipt — reads transaction data from query string and returns receipt HTML |
| [oauth/](oauth/) | `anetoauth` | OAuth callback diagnostics — renders `code`, `state`, and error query parameters in simple HTML |
| [silent-post/](silent-post/) | `anetsilentpost` | Silent Post — server-to-server transaction notification receiver; returns 200 to acknowledge |
| [webhooks/](webhooks/) | `webhooks-example` | Webhook receiver — stores events in KV, supports sandbox and production environments |

## Canonical Deployed Targets

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetrelayresponse.apt-account.workers.dev/`
- OAuth callback: `https://anetoauth.apt-account.workers.dev/`

## Deployment

Each folder follows the same pattern:

```bash
cd <folder>
wrangler deploy        # deploy to Cloudflare
wrangler dev           # local development
```

For `silent-post/` and `webhooks/`, copy `.dev.vars.example` to `.dev.vars` and fill in credentials before running `wrangler dev`.

