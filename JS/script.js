// Your deployed Apps Script Web App URL
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyDZzXgkiv_NhzJYL0_b5dIY1iNBu_cNfWsJawLYirsw-G4JPa3GjCa9YRdvDaW04Xt/exec';

// Get references to the HTML elements
const totalAmountEl = document.getElementById('total-amount');
const tableBodyEl = document.getElementById('transaction-table-body');
const noteInput = document.getElementById('note-input');
const amountInput = document.getElementById('amount-input');
const incomeBtn = document.getElementById('income-btn');
const outgoingBtn = document.getElementById('outgoing-btn');

// --- Functions ---

// Fetch and display transactions
async function loadTransactions() {
  try {
    const response = await fetch(SCRIPT_URL);
    const text = await response.text(); // since HtmlService returns text/html
    const transactions = JSON.parse(text);

    tableBodyEl.innerHTML = '';
    let total = 0;

    transactions.forEach(tx => {
      addTransactionToDOM(tx.note, tx.amount);
      total += parseFloat(tx.amount);
    });

    updateTotal(total);
  } catch (error) {
    console.error('Error loading transactions:', error);
    alert('Could not load data from the sheet.');
  }
}

// Add a transaction row to the table
function addTransactionToDOM(note, amount) {
  const isIncome = amount >= 0;
  const row = document.createElement('tr');
  row.innerHTML = `
    <td>${note}</td>
    <td class="${isIncome ? 'amount-income' : 'amount-outgoing'}">${parseFloat(amount).toFixed(2)} /=</td>
  `;
  tableBodyEl.prepend(row);
}

// Update total display
function updateTotal(total) {
  totalAmountEl.textContent = `${total.toFixed(2)} /=`;
  totalAmountEl.style.color = total >= 0 ? '#28a745' : '#dc3545';
}

// Handle new transaction
async function handleAddTransaction(type) {
  const note = noteInput.value.trim();
  const amount = amountInput.value.trim();

  if (note === '' || amount === '') {
    alert('Please enter both a note and an amount.');
    return;
  }

  const data = { note, amount, type };

  try {
    incomeBtn.disabled = true;
    outgoingBtn.disabled = true;

    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const text = await response.text();
    const result = JSON.parse(text);

    if (result.status === 'success') {
      const numericAmount = type === 'outgoing' ? -Math.abs(amount) : Math.abs(amount);
      addTransactionToDOM(note, numericAmount);

      const currentTotal = parseFloat(totalAmountEl.textContent.replace(' /=', '')) || 0;
      updateTotal(currentTotal + numericAmount);

      noteInput.value = '';
      amountInput.value = '';
    } else {
      alert('Failed to add the transaction.');
    }
  } catch (error) {
    console.error('Error adding transaction:', error);
    alert('Failed to add the transaction.');
  } finally {
    incomeBtn.disabled = false;
    outgoingBtn.disabled = false;
  }
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', loadTransactions);
incomeBtn.addEventListener('click', () => handleAddTransaction('income'));
outgoingBtn.addEventListener('click', () => handleAddTransaction('outgoing'));
