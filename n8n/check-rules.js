// n8n Code node "Check rules". Mode: Run Once for Each Item.
// Checks the rules that need no judgment, after "Parse order".
const order = { ...$json };
const body = $('Webhook').first().json.body;
const catalog = ['ETH-YIR-1K', 'ETH-YIR-250', 'COL-HUI-1K', 'GUA-ANT-1K',
                 'BRA-CER-1K', 'HOUSE-ESP-1K', 'HOUSE-ESP-250', 'DECAF-COL-1K'];
const modelFlagged = order.needs_clarification === true;
const questions = [...(order.questions || [])];
const notes = order.notes ? [order.notes] : [];
const ask = q => { if (!questions.includes(q)) questions.push(q); };

order.customer = body.customer || order.customer;

// Only catalog SKUs and whole bags stay in the order.
order.items = (order.items || []).filter(item => {
  if (!catalog.includes(item.sku)) {
    ask(`We could not find ${item.sku} in our catalog. Which product did you mean?`);
    return false;
  }
  if (!Number.isInteger(item.quantity) || item.quantity < 1) {
    ask(`How many whole bags of ${item.sku} would you like?`);
    return false;
  }
  return true;
});

// An addition to an existing order: Dana must check that order first,
// so the 3-bag minimum is not applied to the added bags alone.
const isAddition = /\bto (my|our|the|\w+['’]s) order\b/i.test(body.message || '');
const bags = order.items.reduce((sum, item) => sum + item.quantity, 0);
if (isAddition) {
  notes.push('Addition to an existing order: check that order before approving.');
  if (questions.length === 0) ask('Can you confirm what is in your existing order, so we can add to it?');
} else if (bags > 0 && bags < 3) {
  ask('Our minimum order is 3 bags. Would you like to add more?');
}

// Delivery date: Sunday to Thursday, respecting the 14:00 cut-off.
const toDate = text => new Date(text + 'T00:00:00Z');
const isDeliveryDay = date => date.getUTCDay() <= 4; // 5 = Friday, 6 = Saturday
const nextDeliveryDay = date => {
  const next = new Date(date);
  do { next.setUTCDate(next.getUTCDate() + 1); } while (!isDeliveryDay(next));
  return next;
};
const [receivedDay, receivedTime] = String(body.received_at).split('T');
let earliest = nextDeliveryDay(toDate(receivedDay));
if (receivedTime >= '14:00') earliest = nextDeliveryDay(earliest);
const earliestText = earliest.toISOString().slice(0, 10);

if (order.delivery_date) {
  const wanted = toDate(order.delivery_date);
  if (Number.isNaN(wanted.getTime())) {
    ask('Which delivery day works for you?');
    order.delivery_date = '';
  } else if (!isDeliveryDay(wanted)) {
    ask('We deliver Sunday to Thursday. Which delivery day works for you?');
    order.delivery_date = '';
  } else if (wanted < earliest) {
    ask(`The earliest delivery we can offer is ${earliestText}. Does that work for you?`);
    order.delivery_date = '';
  }
}

if (!order.delivery_date && questions.length === 0) ask('Which delivery day works for you?');
if (order.items.length === 0 && questions.length === 0) ask('Which coffee and how many bags would you like?');
if (modelFlagged && questions.length === 0) ask('Could you confirm the details of your order?');

order.questions = questions;
order.notes = notes.join(' ');
order.needs_clarification = questions.length > 0;
order.status = order.needs_clarification ? 'question' : 'ready';
return { json: order };
