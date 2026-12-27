# SupportDesk AI


An independent customer support sandbox built to explore [TensorPass AI Connect](https://github.com/tensorpass/aiconnect). It demonstrates how a customer-service workspace can use the visitor's own connected AI account and grounded, read-only support tools without a site-owned model API key.


**[Try the live demo](https://rupenderbirdi.github.io/supportdesk-ai-connect/)**

## Why this project
Customer support needs factual, empathetic answers rather than generic chatbot responses. This demo separates the authoritative order and policy data from the model, makes tool outcomes visible, and keeps consequential actions under human control.


## Run locally
No build step or application server is required. From the repository root, run:


```sh
python -m http.server 8000
```


Open http://localhost:8000. Do not open index.html directly because ES modules need HTTP.


The official, pinned `@tensorpass/aiconnect-elements@0.1.27` script loads from jsDelivr. Connect a supported account through [AI Wallet](https://tensorpass.app/wallet) or an available web-account option in the widget. To enable site-key-dependent features, obtain a public TensorPass site key for your own hostname via [the site-key page](https://plan.tensorpass.app/sites), then set `SITE_KEY` in `app.mjs`. No key is included in this repository. The SDK may show a missing-key warning until configured. Free answers are explicitly disabled because this is modeled as a support workspace.


## Example scenarios
| Ask the assistant | Expected behavior |
|---|---|
| Where is order SD-1042? | Look up the exact order and give its estimated delivery, not a guarantee. |
| Can I get a refund for a membership renewal? | Search KB-04 and explain human review, without promising a refund. |
| SD-1043 says delivered but I never received it. | Retrieve the order, consult policy and prepare a human escalation draft. |
| Can you cancel SD-1044? | Explain the processing status and prepare a handoff, never claim cancellation. |
| What happened to SD-9999? | Return no match and ask for clarification. |


## Architecture
- `index.html`: responsive support workspace and official AI Connect inline component.
- `app.mjs`: assigns the local tool source before the SDK loads, filters records and displays tool outcomes.
- `support-tools.mjs`: fixture data, tool schemas and deterministic implementations of `listTools()` / `callTool(name,args)`.
- `tests.mjs`: automated tests for exact lookup, search ranking, missing records, invalid arguments and draft-only escalation.


The local tool source is the documented SDK alternative to an MCP server for a static page. No backend, customer database, or order mutation endpoint is needed for this demonstration.


## Tests
Run `node --test tests.mjs` with Node.js 20 or newer. All five automated unit tests passed locally.

### Live integration verification (27 December 2026)

Manual testing on the deployed GitHub Pages application in Chrome using TensorPass AI Wallet with Grok (grok-4.6) produced six successful scenarios and 12 completed tool calls. The following is based on the tester's actual conversation transcript and screenshot.

| Scenario | Observed behavior | Result |
|---|---|---|
| Order SD-1042 | Retrieved the correct item, carrier, tracking and estimated arrival | Pass |
| Membership refund | Retrieved KB-04, explained the 14-day review window and did not promise a refund | Pass |
| Missing delivered package SD-1043 | Retrieved the order, searched policy and prepared a draft escalation | Pass |
| Unknown order SD-9999 | Returned no match and asked for the exact order ID | Pass |
| Cancellation request SD-1044 | Retrieved the processing order, consulted KB-03 and drafted a handoff without cancelling | Pass |
| Explicit escalation request | Retrieved SD-1043 and KB-05 and prepared a draft without submitting a ticket | Pass |

These are manual behavioral checks of a single connected-model session, not an exhaustive evaluation or a production reliability guarantee. One minor UX improvement opportunity: the assistant referenced an earlier order when the next question was about membership; unrelated support requests may benefit from a fresh conversation. Other providers and site-key-dependent features have not been tested.


## Privacy and action boundary
All orders and policies are invented for the demo. Never enter real personal or payment data. The AI provider receives questions and applicable tool results when connected. Tool activity displays only the operation name and outcome, not prompt text. Escalation drafts are not sent anywhere; no tool performs a write or processes a refund. Client-side data is public and should not be used for real customers. A production deployment would require authentication, authorization, server-side validation, privacy review, and an appropriately secured data source.


## Credits
Created as an independent demo for evaluating AI Connect. See the [official documentation](https://tensorpass.app/docs) and [upstream repository](https://github.com/tensorpass/aiconnect). The SDK has its own Apache-2.0 license; this project is not affiliated with or endorsed by TensorPass.

