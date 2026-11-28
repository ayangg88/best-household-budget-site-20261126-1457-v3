// AssignEveryDollar — bills: due math, overdue flags, next-due countdown.
function billDueDate(bill, ym) {
  const [y, m] = ym.split("-").map(Number);
  const day = Math.min(bill.day, daysInMonth(ym));
  return new Date(y, m - 1, day);
}
function billStatus(bill, ym) {
  if (bill.paid) return "paid";
  const today = new Date(2026, 10, 28); // demo "today": 28 Nov 2026
  const due = billDueDate(bill, ym);
  const diffDays = Math.round((due - today) / 86400000);
  if (diffDays < 0) return "overdue";
  if (diffDays <= 7) return "due-soon";
  return "upcoming";
}
function billCountdown(bill, ym) {
  const today = new Date(2026, 10, 28);
  const due = billDueDate(bill, ym);
  const diffDays = Math.round((due - today) / 86400000);
  if (bill.paid) return "Paid";
  if (diffDays < 0) return Math.abs(diffDays) + (Math.abs(diffDays) === 1 ? " day overdue" : " days overdue");
  if (diffDays === 0) return "Due today";
  if (diffDays === 1) return "Due tomorrow";
  return "Due in " + diffDays + " days";
}
function nextBill(ym) {
  const unpaid = state.bills.filter((b) => !b.paid);
  if (!unpaid.length) return null;
  unpaid.sort((a, b) => billDueDate(a, ym) - billDueDate(b, ym));
  return unpaid[0];
}
function billsTotal() {
  return state.bills.reduce((s, b) => s + b.amount, 0);
}
function billsPaidTotal() {
  return state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
}
function toggleBillPaid(name) {
  const bill = state.bills.find((b) => b.name === name);
  if (bill) { bill.paid = !bill.paid; persist(); }
}
function addBill(name, category, amount, day) {
  state.bills.push({ name, category, amount, day, paid: false });
  persist();
}
