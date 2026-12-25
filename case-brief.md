# Project 1 case brief: Bean & Bolt Roasters

Bean & Bolt Roasters is a fictional company, and all names and numbers in this brief are invented for the course.

## The customer

Bean & Bolt Roasters is a specialty coffee roaster. It sells roasted beans wholesale to about 40 cafés, bakeries and offices, and delivers Sunday to Thursday.

Dana runs operations. Wholesale customers send orders as free-text WhatsApp messages and emails, in whatever words they like. Dana reads each message and types the order into the orders spreadsheet that the roasting team works from.

## The pain point

Dana re-types about 35 orders a day by hand, which takes her about two hours every morning. In Dana's words: "I spend the first two hours of every day copying orders from my phone into a spreadsheet, and I still get one in twelve wrong."

The errors are wrong bag sizes, missed items and wrong delivery days. Most are found only when the delivery arrives.

## What the POC should do

The POC takes one order message and turns it into a structured order that Dana checks and approves.

- **In:** the customer name and the order message, as the customer wrote it.
- **Out:** the order in the order format below, or a clear question to send back to the customer when the message is not enough.
- **Not in scope:** payments, invoices, stock levels, and sending anything to customers. Dana stays in charge of what goes to the roasting team.

## Business rules

1. An order can contain only items from the catalog, by SKU.
2. Quantities are whole bags.
3. The minimum order is 3 bags.
4. Deliveries are Sunday to Thursday. There are no deliveries on Friday or Saturday.
5. An order received before 14:00 can be delivered on the next delivery day. An order received at 14:00 or later can be delivered on the delivery day after that, at the earliest.
6. "The usual" means the customer's standing order (below).
7. When the message does not say which bag size, ask. Do not guess.
8. When the message asks for an item that is not in the catalog, do not substitute. Ask.

## Standing orders

| Customer | Standing order |
| --- | --- |
| Office Hub | 4 × ETH-YIR-1K, 2 × HOUSE-ESP-1K |
| Green Desk | 3 × COL-HUI-1K |

## The order format

Every order the POC returns has this shape:

```json
{
  "customer": "Harbor Books Café",
  "delivery_date": "2026-12-09",
  "items": [
    { "sku": "GUA-ANT-1K", "quantity": 2 },
    { "sku": "BRA-CER-1K", "quantity": 2 }
  ],
  "needs_clarification": false,
  "questions": [],
  "notes": ""
}
```

When something is missing or unclear, `needs_clarification` is `true` and `questions` holds the questions for Dana to send to the customer.

## Starter data

- `catalog.json`: the 8 products. Prices are per bag, in ILS.
- `sample-orders.json`: six messages. Sunday 6 December 2026 is the day the messages arrive.
