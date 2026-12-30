# Expected outputs | Session 1

These are proposed test expectations, not outputs produced by the Session 1 page. All dates use the samples' actual received_at values. Empty fields represent information that cannot yet be resolved.

## Clean: S1, Café Lior

Input: "Hi Dana, for Tuesday please: 6 kg house espresso and 2 kg Colombia. Thanks!"

```json
{
  "customer": "Café Lior",
  "delivery_date": "2026-12-08",
  "items": [
    { "sku": "HOUSE-ESP-1K", "quantity": 6 },
    { "sku": "COL-HUI-1K", "quantity": 2 }
  ],
  "needs_clarification": false,
  "questions": [],
  "notes": ""
}
```

Why: Tuesday is a valid delivery day after Sunday's 09:12 arrival; the 1 kg bags are inferred from the stated kilograms following the worked policy example, and eight whole bags meet the minimum.

## Ambiguous: S5, Studio Brew

Input: "We need 10 x 250g Yirgacheffe and 5 x 1kg Brazil, delivery Friday."

```json
{
  "customer": "Studio Brew",
  "delivery_date": "",
  "items": [
    { "sku": "ETH-YIR-250", "quantity": 10 },
    { "sku": "BRA-CER-1K", "quantity": 5 }
  ],
  "needs_clarification": true,
  "questions": ["We deliver Sunday to Thursday. Which delivery day works for you?"],
  "notes": "Friday delivery is not available; wait for the customer's choice."
}
```

Why: Both SKUs and sizes are explicit and the minimum is met, but Friday is not a delivery day; do not silently reschedule.

## Out of catalog: S3, Nook Bakery

Input: "Can we get 4 bags of the Kenyan you had last month + 3 espresso"

```json
{
  "customer": "Nook Bakery",
  "delivery_date": "2026-12-07",
  "items": [],
  "needs_clarification": true,
  "questions": [
    "We do not carry Kenyan coffee in our current catalog. Would you like to choose another coffee?",
    "Would you like the 1 kg or 250 g bags of House Espresso?"
  ],
  "notes": "No requested delivery day; Monday is the earliest valid day. No items can be confirmed until clarification."
}
```

Why: Kenyan coffee is absent from the catalog; House Espresso has two bag sizes, so neither line can be assigned a valid SKU without asking.

## Standing order with a change: S2, Office Hub

Input: "Same as usual but double the Ethiopian this week."

```json
{
  "customer": "Office Hub",
  "delivery_date": "2026-12-07",
  "items": [
    { "sku": "ETH-YIR-1K", "quantity": 8 },
    { "sku": "HOUSE-ESP-1K", "quantity": 2 }
  ],
  "needs_clarification": false,
  "questions": [],
  "notes": "Standing order with Ethiopia Yirgacheffe doubled from 4 to 8. No delivery day given; Monday is the earliest valid day."
}
```

Why: the standing order names both SKUs, "double" applies to the Ethiopian only, and the message arrived before 14:00.

## Change to an existing order: S4, Café Lior

Input: "add 1 decaf to tuesday's order pls"

```json
{
  "customer": "Café Lior",
  "delivery_date": "2026-12-08",
  "items": [
    { "sku": "DECAF-COL-1K", "quantity": 1 }
  ],
  "needs_clarification": true,
  "questions": ["Can you confirm what is in your Tuesday order, so we can add 1 bag (1 kg) of Decaf Colombia to it?"],
  "notes": "This is an addition only. Dana must check the existing Tuesday order; do not assume its contents or total."
}
```

Why: decaf comes in one size, but the existing order is not available, so the change and the 3-bag minimum cannot be verified.

## Standing order after 14:00: S6, Green Desk

Input: "the usual, as early as you can"

```json
{
  "customer": "Green Desk",
  "delivery_date": "2026-12-08",
  "items": [
    { "sku": "COL-HUI-1K", "quantity": 3 }
  ],
  "needs_clarification": false,
  "questions": [],
  "notes": "Standing order. Received after 14:00 on Sunday, so Tuesday is the earliest delivery day."
}
```

Why: the standing order meets the 3-bag minimum, and a 16:30 arrival skips Monday.
