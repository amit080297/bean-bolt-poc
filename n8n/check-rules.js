// Mode: Run Once for Each Item
const order = { ...$json };
const catalog = ['ETH-YIR-1K','ETH-YIR-250','COL-HUI-1K','GUA-ANT-1K',
                'BRA-CER-1K','HOUSE-ESP-1K','HOUSE-ESP-250','DECAF-COL-1K'];
const questions = [...(order.questions || [])];

const bags = (order.items || []).reduce((sum, i) => sum + Number(i.quantity || 0), 0);
// CLAUDE.md rule 3: for changes to an existing order, verify that order instead of assuming its total.
const isChange = /\bto (my|our|the|\w+['’]s) order\b/i.test($('Webhook').first().json.body.message || '');
if (!isChange && bags > 0 && bags < 3) questions.push('Our minimum order is 3 bags. Would you like to add more?');

for (const i of order.items || []) {
  if (!catalog.includes(i.sku)) questions.push(`We could not find ${i.sku} in our catalog. Which product did you mean?`);
  // CLAUDE.md rule 2: whole bags.
  if (!Number.isInteger(Number(i.quantity))) questions.push(`How many whole bags of ${i.sku} would you like?`);
}

if (order.delivery_date) {
  const day = new Date(order.delivery_date + 'T12:00:00').getDay(); // 5 = Friday, 6 = Saturday
  if (day === 5 || day === 6) {
    questions.push('We deliver Sunday to Thursday. Which day works for you?');
    order.delivery_date = ''; // CLAUDE.md: empty date while an invalid date awaits clarification.
  }
}

order.questions = questions;
// CLAUDE.md: any unresolved issue keeps needs_clarification true.
order.needs_clarification = order.needs_clarification === true || questions.length > 0;
order.status = order.needs_clarification ? 'question' : 'ready';
return { json: order };
