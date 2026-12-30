# Bean & Bolt | Order intake POC

## Customer and purpose
Bean & Bolt Roasters sells wholesale coffee to about 40 cafés, bakeries and offices. Dana, the operations manager, retypes roughly 35 messages daily into a spreadsheet, taking two hours with about one in twelve orders wrong. Convert an incoming free-text message into an order Dana can review, or questions she must ask. Dana approves every order. No payments, invoices, inventory or customer messaging.

## Data and output
- `catalog.json`: 8 valid products; `sku`, `name`, `roast`, `bag`, `price` (ILS per bag).
- `sample-orders.json`: six fictional messages including customer, channel, received_at and message. Received on Sunday 2026-12-06.
- `case-brief.md`: authoritative business requirements.
- `expected-outputs.md`: test cases for all six samples (S1, S3 and S5 hand-written; S2, S4 and S6 added later).
- Return JSON: `{"customer":"","delivery_date":"YYYY-MM-DD","items":[{"sku":"","quantity":0}],"needs_clarification":false,"questions":[],"notes":""}`. Use an empty date if a requested date is invalid and awaiting clarification; keep only unambiguous items. Record assumptions in notes.

## Business rules
1. Only catalog SKUs; no invented products or substitutions.
2. Use whole bags; e.g., 6 kg of a 1 kg product means 6 bags.
3. Minimum order: 3 bags. For changes to an existing order, verify the existing order instead of assuming its total.
4. Delivery is Sunday through Thursday, never Friday or Saturday.
5. Before 14:00: earliest next delivery day. At or after 14:00: the delivery day after that. If no day is given, use the earliest valid day and record it in notes.
6. "The usual": Office Hub = 4 ETH-YIR-1K + 2 HOUSE-ESP-1K; Green Desk = 3 COL-HUI-1K. Apply explicit changes to standing orders.
7. Ask when bag size is unclear; never guess. Ask which size the customer means.
8. If a requested coffee is not in the catalog, tell Dana to ask the customer; do not substitute. Ask when a requested delivery date is invalid or other information is missing.

For any unresolved issue, set `needs_clarification` to true, place actionable customer-facing questions in `questions`, and never mark the order approved.

## Session 1 implementation
Use a single `index.html` with plain HTML, CSS and JavaScript. Fetch the two JSON files at runtime. Show the catalog table, a customer and order-message form, and selectable sample messages. Submit displays exactly `Order processing is connected in Session 2.` No frameworks, build, API keys, external services, or real processing yet. Deploy as a Render Static Site from `main` with empty build command and publish directory `.`.

## Session 2 implementation
This section replaces the Session 1 limits on external services and processing, and the Session 1 submit message.
- The page sends `customer`, `message` and `received_at` (local time, `YYYY-MM-DDTHH:MM`) by POST to an n8n webhook, and shows the returned order and questions.
- n8n runs Gemini with `n8n/prompt.txt`, then the Code node `Check rules` (`n8n/check-rules.js`), saves one Sheet row and returns the order.
- No API keys or credentials in the page, the repository or the prompt. Still no frameworks or build step.
- When the catalog, standing orders or rules change, update the prompt and `Check rules` too.
