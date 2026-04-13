const SPREADSHEET_ID = '1uPAYdRkhCoHjgOVFVtznfmiA946zhmjFn4Aon5j8Kj8';

function getSpreadsheet() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getSheet(name) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === 'transactions') {
      sheet.appendRow(['id', 'total', 'paid', 'change', 'type', 'customer', 'created_at']);
    } else if (name === 'debts') {
      sheet.appendRow(['id', 'customer', 'total_amount', 'paid_amount', 'remaining_amount', 'status', 'created_at', 'updated_at']);
    } else if (name === 'customers') {
      sheet.appendRow(['id', 'name', 'total_debt']);
    }
  }
  return sheet;
}

function generateId() {
  return Utilities.getUuid().substring(0, 8);
}

function jsonResponse(data, status) {
  status = status || 200;
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function doGet(e) {
  var action = e.parameter.action;
  var payload = {};
  
  if (e.parameter.payload) {
    try {
      payload = JSON.parse(e.parameter.payload);
    } catch (err) {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }
  }
  
  if (action === 'summary') {
    return handleSummary(e);
  } else if (action === 'getDebts') {
    return handleGetDebts();
  } else if (action === 'getCustomers') {
    return handleGetCustomers();
  } else if (action === 'addTransaction') {
    return handleAddTransaction(payload);
  } else if (action === 'updateDebt') {
    return handleUpdateDebt(payload);
  } else if (action === 'addCustomer') {
    return handleAddCustomer(payload);
  }
  
  return jsonResponse({ error: 'Unknown action: ' + action }, 400);
}

function doPost(e) {
  var action = e.parameter.action;
  var payload = {};
  
  if (e.parameter.payload) {
    try {
      payload = JSON.parse(e.parameter.payload);
    } catch (err) {
      if (e.postData && e.postData.contents) {
        try {
          payload = JSON.parse(e.postData.contents);
        } catch (err2) {
          return jsonResponse({ error: 'Invalid JSON' }, 400);
        }
      }
    }
  } else if (e.postData && e.postData.contents) {
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (err) {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }
  }
  
  if (action === 'addTransaction') {
    return handleAddTransaction(payload);
  } else if (action === 'updateDebt') {
    return handleUpdateDebt(payload);
  } else if (action === 'addCustomer') {
    return handleAddCustomer(payload);
  }
  
  return jsonResponse({ error: 'Unknown action' }, 400);
}

function handleAddTransaction(data) {
  var transactionsSheet = getSheet('transactions');
  var debtsSheet = getSheet('debts');
  var customersSheet = getSheet('customers');
  
  var transactionId = generateId();
  var now = new Date().toISOString();
  
  transactionsSheet.appendRow([
    transactionId,
    data.total,
    data.paid,
    data.change,
    data.type,
    data.customer || '',
    now
  ]);
  
  if (data.type === 'debt' && data.customer) {
    var debtId = generateId();
    debtsSheet.appendRow([
      debtId,
      data.customer,
      data.total,
      0,
      data.total,
      'unpaid',
      now,
      now
    ]);
    
    recalculateCustomerDebt(customersSheet, debtsSheet, data.customer);
  }
  
  return jsonResponse({ success: true, transactionId: transactionId });
}

function recalculateCustomerDebt(customersSheet, debtsSheet, customerName) {
  var debtsData = debtsSheet.getDataRange().getValues();
  var totalRemaining = 0;
  
  for (var i = 1; i < debtsData.length; i++) {
    if (debtsData[i][1] === customerName && debtsData[i][5] !== 'paid') {
      totalRemaining += parseFloat(debtsData[i][4]) || 0;
    }
  }
  
  var customerData = customersSheet.getDataRange().getValues();
  for (var j = 1; j < customerData.length; j++) {
    if (customerData[j][1] === customerName) {
      customersSheet.getRange(j + 1, 3).setValue(totalRemaining);
      return;
    }
  }
}

function getThailandParts(date) {
  var thailandMs = date.getTime() + (7 * 3600000);
  var d = new Date(thailandMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    date: d.getUTCDate(),
    hours: d.getUTCHours(),
    dateStr: d.getUTCFullYear() + '-' + 
      String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + 
      String(d.getUTCDate()).padStart(2, '0'),
    hourStr: String(d.getUTCHours()).padStart(2, '0')
  };
}

function addDaysToDateStr(dateStr, days) {
  var parts = dateStr.split('-');
  var year = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10) - 1;
  var date = parseInt(parts[2], 10);
  var d = new Date(Date.UTC(year, month, date));
  d.setUTCDate(d.getUTCDate() + days);
  return d.getUTCFullYear() + '-' + 
    String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + 
    String(d.getUTCDate()).padStart(2, '0');
}

function handleSummary(e) {
  var period = e.parameter.period || 'day';
  var transactionsSheet = getSheet('transactions');
  var data = transactionsSheet.getDataRange().getValues();
  
  var nowParts = getThailandParts(new Date());
  var todayStr = nowParts.dateStr;
  
  var dailyMap = {};
  var startDateStr;
  var numDays;
  var isHourly = false;
  
  if (period === 'day') {
    isHourly = true;
    // Use full 24-hour range for today (00-23) in Thailand time
    for (var h = 0; h <= 23; h++) {
      var hourStr = todayStr + 'T' + String(h).padStart(2, '0');
      dailyMap[hourStr] = { cash: 0, transfer: 0, debtPayment: 0, total: 0 };
    }
    numDays = 1;
  } else if (period === 'week') {
    startDateStr = todayStr;
    for (var d = 6; d >= 0; d--) {
      var dateStr = addDaysToDateStr(todayStr, -d);
      dailyMap[dateStr] = { cash: 0, transfer: 0, debtPayment: 0, total: 0 };
    }
    numDays = 7;
  } else {
    startDateStr = nowParts.year + '-' + String(nowParts.month + 1).padStart(2, '0') + '-01';
    var daysInMonth = nowParts.date;
    for (var d = 0; d < daysInMonth; d++) {
      var dateStr = addDaysToDateStr(startDateStr, d);
      dailyMap[dateStr] = { cash: 0, transfer: 0, debtPayment: 0, total: 0 };
    }
    numDays = daysInMonth;
  }
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var txDate = new Date(row[6]);
    if (isNaN(txDate.getTime())) continue;
    
    var txParts = getThailandParts(txDate);
    var txDateStr = txParts.dateStr;
    var txHourStr = txParts.hourStr;
    
    var total = parseFloat(row[1]) || 0;
    var type = row[4];
    
    if (type === 'debt') continue;
    if (type === 'expense') continue; // expense does not count as positive revenue in chart
    
    if (isHourly) {
      if (txDateStr !== todayStr) continue;
      var hour = txParts.hours;
      // We already have buckets for all hours 00-23; just skip if somehow outside range
      if (hour >= 0 && hour <= 23) {
        var hourStr = todayStr + 'T' + txHourStr;
        if (dailyMap[hourStr]) {
          if (type === 'cash') {
            dailyMap[hourStr].cash += total;
          } else if (type === 'transfer') {
            dailyMap[hourStr].transfer += total;
          } else if (type === 'debt_payment') {
            dailyMap[hourStr].debtPayment += total;
          }
          dailyMap[hourStr].total += total;
        }
      }
    } else {
      if (dailyMap[txDateStr]) {
        if (type === 'cash') {
          dailyMap[txDateStr].cash += total;
        } else if (type === 'transfer') {
          dailyMap[txDateStr].transfer += total;
        } else if (type === 'debt_payment') {
          dailyMap[txDateStr].debtPayment += total;
        }
        dailyMap[txDateStr].total += total;
      }
    }
  }
  
  var dailyBreakdown = [];
  var totalRevenue = 0;
  var cashTotal = 0;
  var transferTotal = 0;
  var debtPaymentTotal = 0;
  var expenseTotal = 0;
  var transactionCount = 0;
  var transactions = [];
  
  var sortedKeys = Object.keys(dailyMap).sort();
  for (var j = 0; j < sortedKeys.length; j++) {
    var k = sortedKeys[j];
    var dayData = dailyMap[k];
    dailyBreakdown.push({
      date: k,
      cash: dayData.cash,
      transfer: dayData.transfer,
      debtPayment: dayData.debtPayment,
      total: dayData.total
    });
  }

  // Compute revenue totals and transaction list from raw data,
  // so that totals aren't affected by chart bucketing details.
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var txDate = new Date(row[6]);
    if (isNaN(txDate.getTime())) continue;

    var txParts = getThailandParts(txDate);
    var txDateStr = txParts.dateStr;

    var total = parseFloat(row[1]) || 0;
    var type = row[4];
    var customer = row[5] || '';

    var inRange = false;
    if (period === 'day') {
      inRange = txDateStr === todayStr;
    } else if (period === 'week') {
      var weekStartStr = addDaysToDateStr(todayStr, -6);
      inRange = txDateStr >= weekStartStr && txDateStr <= todayStr;
    } else {
      var monthStartStr = nowParts.year + '-' + String(nowParts.month + 1).padStart(2, '0') + '-01';
      inRange = txDateStr >= monthStartStr && txDateStr <= todayStr;
    }

    if (!inRange) {
      continue;
    }

    // Track all transactions (including debt) for the detail list
    transactions.push({
      id: row[0],
      total: total,
      type: type,
      customer: customer,
      created_at: row[6]
    });

    // Revenue totals and count exclude pure debt creation
    if (type === 'debt') {
      continue;
    }

    if (type === 'expense') {
      // Expense reduces net revenue
      expenseTotal += total;
      totalRevenue -= total;
      continue;
    }

    transactionCount++;
    totalRevenue += total;
    if (type === 'cash') {
      cashTotal += total;
    } else if (type === 'transfer') {
      transferTotal += total;
    } else if (type === 'debt_payment') {
      debtPaymentTotal += total;
    }
  }
  
  transactions.sort(function(a, b) {
    return new Date(b.created_at) - new Date(a.created_at);
  });
  
  return jsonResponse({
    totalRevenue: totalRevenue,
    cashTotal: cashTotal,
    transferTotal: transferTotal,
    debtPaymentTotal: debtPaymentTotal,
    expenseTotal: expenseTotal,
    transactionCount: transactionCount,
    dailyBreakdown: dailyBreakdown,
    transactions: transactions
  });
}

function handleGetDebts() {
  var debtsSheet = getSheet('debts');
  var data = debtsSheet.getDataRange().getValues();
  
  var debts = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    debts.push({
      id: row[0],
      customer: row[1],
      total_amount: parseFloat(row[2]) || 0,
      paid_amount: parseFloat(row[3]) || 0,
      remaining_amount: parseFloat(row[4]) || 0,
      status: row[5],
      created_at: row[6],
      updated_at: row[7]
    });
  }
  
  debts.sort(function(a, b) {
    return new Date(b.created_at) - new Date(a.created_at);
  });
  
  return jsonResponse({ debts: debts });
}

function handleUpdateDebt(data) {
  var transactionsSheet = getSheet('transactions');
  var debtsSheet = getSheet('debts');
  var customersSheet = getSheet('customers');
  var debtData = debtsSheet.getDataRange().getValues();
  
  for (var i = 1; i < debtData.length; i++) {
    if (debtData[i][0] === data.debt_id) {
      var totalAmount = parseFloat(debtData[i][2]) || 0;
      var oldPaidAmount = parseFloat(debtData[i][3]) || 0;
      var customerName = debtData[i][1];
      var addAmount = parseFloat(data.paid_amount) || 0;
      
      if (addAmount <= 0) {
        return jsonResponse({ error: 'Amount must be greater than 0' }, 400);
      }
      
      var newPaidAmount = Math.min(oldPaidAmount + addAmount, totalAmount);
      var remainingAmount = totalAmount - newPaidAmount;
      
      var status = 'partial';
      if (newPaidAmount >= totalAmount) {
        status = 'paid';
        newPaidAmount = totalAmount;
        remainingAmount = 0;
      }
      
      var now = new Date().toISOString();
      
      debtsSheet.getRange(i + 1, 4).setValue(newPaidAmount);
      debtsSheet.getRange(i + 1, 5).setValue(remainingAmount);
      debtsSheet.getRange(i + 1, 6).setValue(status);
      debtsSheet.getRange(i + 1, 8).setValue(now);
      
      var transactionId = generateId();
      transactionsSheet.appendRow([
        transactionId,
        addAmount,
        addAmount,
        0,
        'debt_payment',
        customerName,
        now
      ]);
      
      recalculateCustomerDebt(customersSheet, debtsSheet, customerName);
      
      return jsonResponse({ 
        success: true,
        paid_amount: newPaidAmount, 
        added_amount: addAmount,
        remaining_amount: remainingAmount, 
        status: status 
      });
    }
  }
  
  return jsonResponse({ error: 'Debt not found' }, 404);
}

function handleGetCustomers() {
  var customersSheet = getSheet('customers');
  var data = customersSheet.getDataRange().getValues();
  
  var customers = [];
  
  for (var i = 1; i < data.length; i++) {
    customers.push({
      id: data[i][0],
      name: data[i][1],
      total_debt: parseFloat(data[i][2]) || 0
    });
  }
  
  return jsonResponse({ customers: customers });
}

function handleAddCustomer(data) {
  var customersSheet = getSheet('customers');
  var customerId = generateId();
  
  customersSheet.appendRow([
    customerId,
    data.name,
    0
  ]);
  
  return jsonResponse({ success: true, customerId: customerId });
}

function setupSheets() {
  getSheet('transactions');
  getSheet('debts');
  getSheet('customers');
  Logger.log('Sheets setup complete!');
}

function resetDebtsSheet() {
  var ss = getSpreadsheet();
  var oldSheet = ss.getSheetByName('debts');
  if (oldSheet) {
    ss.deleteSheet(oldSheet);
  }
  var newSheet = getSheet('debts');
  Logger.log('Debts sheet reset complete!');
}
