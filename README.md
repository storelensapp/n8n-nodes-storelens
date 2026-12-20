# Storelens for n8n

Ecommerce competitor research in your n8n workflows with the [Storelens](https://storelensapp.com) REST API: store spy reports, a Shopify theme and app detector, live Meta ads, competitor product and price tracking alerts, and Shopify store leads with owner contacts. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-storelens` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Storelens OAuth2 API** credential, select **Connect my account**, sign in to your Storelens account (an active Starter or Pro subscription is needed to run operations), and approve the listed permissions. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://storelensapp.com/v1`; REST tokens are separate from MCP tokens. Disconnect at any time from `https://storelensapp.com/oauth/n8n/connections` or from Settings in the Storelens dashboard.

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown; optional filters are under **Add Option**. Resources: Account, Alert, Lead, Store, Tracked Store.

| Operation                | HTTP request                       | What it does                                                                                                             |
| ------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Account → Get            | `GET /v1/account`                  | Your plan, limits and usage.                                                                                             |
| Store → Detect           | `GET /v1/detect?url=`              | Platform, Shopify theme, installed apps, tech stack, country, currency, product count and social links of any store.     |
| Store → Get Report       | `GET /v1/stores/:domain`           | Store spy report: full catalog with prices, stock and launch dates, launches in 30 days, best sellers and price changes. |
| Store → Get Ads          | `GET /v1/stores/:domain/ads`       | The Meta ads the store runs now: creative, copy, call to action, start date and platforms.                               |
| Store → Reveal Contacts  | `POST /v1/stores/:domain/contacts` | Up to 3 owners or executives with business email, email status and LinkedIn.                                             |
| Tracked Store → Get Many | `GET /v1/tracked`                  | Stores you track, with changes in the last 7 days and your tracking limit.                                               |
| Tracked Store → Track    | `POST /v1/tracked`                 | Starts daily tracking of new products, price changes, sell-outs and restocks for a Shopify store.                        |
| Tracked Store → Untrack  | `DELETE /v1/tracked/:domain`       | Stops tracking a store.                                                                                                  |
| Alert → Get Many         | `GET /v1/alerts?days=`             | Changes in your tracked stores over the last 1 to 30 days, newest first.                                                 |
| Lead → Get Filters       | `GET /v1/leads/filters`            | Themes, apps, countries and niches in the Shopify store index, with counts.                                              |
| Lead → Search            | `GET /v1/leads`                    | Shopify stores filtered by theme, app, country, niche and catalog size, 50 rows per page.                                |

Every operation needs an active Storelens subscription and runs with the same allowances as the web app and the MCP server. Get Report, Get Ads and Reveal Contacts each use one unit of the matching allowance; reopening the same store the same day (reports), within 3 days (ads) or a store revealed before (contacts) uses nothing, and a contact reveal that finds nothing is refunded. Detect is not metered. People and stores that opted out at [storelensapp.com/opt-out](https://storelensapp.com/opt-out/) never appear in contact results. See [pricing](https://storelensapp.com/pricing/) for the allowances of each plan.

## Example

Detect a competitor's store, then start tracking it with the domain returned by the first step.

1. Add a **Storelens** node, choose **Store → Detect** and set **Store URL** to `https://www.gymshark.com/collections/new-releases`. Execute the step. Storelens normalises the address and returns the store's domain, theme, apps and catalog size (trimmed):

   ```json
   {
   	"scan": {
   		"domain": "gymshark.com",
   		"platform": "Shopify",
   		"isShopify": true,
   		"theme": { "name": "Gymshark Storefront", "base": "Custom", "version": "9.1.0" },
   		"apps": [
   			{ "handle": "klaviyo-email-marketing", "name": "Klaviyo" },
   			{ "handle": "okendo-reviews", "name": "Okendo Reviews" }
   		],
   		"country": "GB",
   		"currency": "GBP",
   		"productCount": 1840
   	},
   	"teaser": { "ads": 14, "newestLaunch": "2026-11-24T15:11:30.916Z", "launches30d": 4 }
   }
   ```

2. Add a second **Storelens** node, choose **Tracked Store → Track** and set **Store Domain** to the expression `{{ $json.scan.domain }}` (here `gymshark.com`). Execute it:

   ```json
   { "ok": true, "domain": "gymshark.com" }
   ```

   From the next day, **Alert → Get Many** returns the store's new products, price changes, sell-outs and restocks.

The bundled workflow [`examples/competitor-price-alerts.json`](examples/competitor-price-alerts.json) runs these two steps every Monday and then reads the last week's alerts. To use it, download the file, open a new workflow in n8n, choose **⋯ → Import from File** (or paste the JSON onto the canvas), and select your Storelens credential on each Storelens node.

## Workflow behavior

Each input item produces one linked output item with the original JSON response. Plan limits and invalid inputs fail the item with the readable message from Storelens; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode store domains, and do not follow redirects. The node can be used as a tool by n8n AI agents.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [storelensapp/n8n-nodes-storelens](https://github.com/storelensapp/n8n-nodes-storelens). Report node issues in [GitHub Issues](https://github.com/storelensapp/n8n-nodes-storelens/issues).

Product: [Storelens](https://storelensapp.com) · [API and MCP docs](https://storelensapp.com/developers/) · [Privacy](https://storelensapp.com/privacy/)

MIT license.
