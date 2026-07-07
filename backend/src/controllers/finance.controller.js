const db = require('../lib/db');
const { transactions, payrolls, ownerSettlements, vehicles, bookings, users } = require('../db/schema');
const { eq, and, gte, lte, desc, not, sql, inArray } = require('drizzle-orm');
exports.getStats = async (req, res) => {
  try {
    const allTransactions = await db.query.transactions.findMany({
      with: {
        creator: { columns: { role: true } }
      }
    });

    const adminTransactions = allTransactions.filter(t => 
      ['ADMIN', 'HR'].includes(t.creator?.role)
    );

    const income = adminTransactions.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const expenses = adminTransactions.filter(t => t.type === 'DEBIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const balance = income - expenses;

    res.json({
      balance,
      totalIncome: income,
      totalExpenses: expenses,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBalance = async (req, res) => {
  try {
    const data = await db.select().from(transactions);
    const income = data.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const expenses = data.filter(t => t.type === 'DEBIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    res.json({ balance: income - expenses });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.recordExpense = async (req, res) => {
  const { category, amount, description, accountType } = req.body;
  try {
    const [transaction] = await db.insert(transactions).values({
      type: 'DEBIT',
      category,
      amount: parseFloat(amount),
      description,
      accountType: accountType || 'CASH',
      referenceNo: req.body.referenceNo || null,
      payee: req.body.payee || null,
      creatorId: req.user.id
    }).returning();
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.paySalary = async (req, res) => {
  const { employeeId, amount, month, year, accountType, type } = req.body; 
  try {
    const data = await db.select().from(transactions);
    const income = data.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const expenses = data.filter(t => t.type === 'DEBIT').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const currentBalance = income - expenses;

    if (currentBalance < parseFloat(amount)) {
      return res.status(400).json({ error: 'Insufficient funds in Cashbook to process this payout.' });
    }

    const [payroll] = await db.insert(payrolls).values({
      employeeId: parseInt(employeeId),
      month: parseInt(month),
      year: parseInt(year),
      baseSalary: parseFloat(amount),
      totalPaid: parseFloat(amount),
      status: 'PAID',
      payoutType: type || 'EMPLOYEE',
      creatorId: req.user.id
    }).returning();

    const [transaction] = await db.insert(transactions).values({
      type: 'DEBIT',
      category: type === 'OWNER' ? 'OWNER_SETTLEMENT' : 'SALARY',
      amount: parseFloat(amount),
      description: `Salary Payout - ${month}/${year} for Node ID: ${employeeId}`,
      accountType: accountType || 'CASH',
      referenceNo: req.body.referenceNo || `PAY-${Date.now()}`,
      creatorId: req.user.id
    }).returning();

    res.json({ message: 'Payout node processed successfully', payroll, transaction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLedger = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    
    const transactionsData = await db.query.transactions.findMany({
      with: { 
        booking: true,
        creator: true
      },
      orderBy: [desc(transactions.createdAt)]
    });

    const filtered = transactionsData.filter(t => {
      const isRoleValid = ['ADMIN', 'HR'].includes(t.creator?.role);
      const isCategoryValid = !category || category === 'ALL' || t.category === category;
      const tDate = new Date(t.createdAt);
      const isAfterStart = !startDate || tDate >= new Date(startDate);
      const isBeforeEnd = !endDate || tDate <= new Date(endDate);
      
      return isRoleValid && isCategoryValid && isAfterStart && isBeforeEnd;
    });

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createTransaction = async (req, res) => {
  const { type, category, amount, description, accountType, bookingId } = req.body;
  try {
    const [transaction] = await db.insert(transactions).values({
      type,
      category,
      amount: parseFloat(amount),
      description,
      accountType: accountType || 'CASH',
      referenceNo: req.body.referenceNo || null,
      payee: req.body.payee || null,
      bookingId: bookingId ? parseInt(bookingId) : null,
      creatorId: req.user.id
    }).returning();
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.processPayouts = async (req, res) => {
  const { month, year } = req.body;
  try {
    const ownerVehicles = await db.query.vehicles.findMany({
      where: and(eq(vehicles.ownershipType, 'BORROWED'), sql`${vehicles.ownerId} is not null`),
      with: { owner: true }
    });

    const results = [];
    for (const vehicle of ownerVehicles) {
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);

      const vehicleBookings = await db.query.bookings.findMany({
        where: and(
          eq(bookings.vehicleId, vehicle.id),
          eq(bookings.status, 'COMPLETED'),
          gte(bookings.createdAt, startOfMonth),
          lte(bookings.createdAt, endOfMonth)
        )
      });

      const totalRent = vehicleBookings.reduce((acc, b) => acc + parseFloat(b.totalRent || 0), 0);
      const amountToPay = parseFloat(vehicle.monthlyPayout) || (totalRent * 0.7);

      if (amountToPay > 0) {
        const [s] = await db.insert(ownerSettlements).values({
          ownerId: vehicle.ownerId,
          vehicleId: vehicle.id,
          amount: amountToPay,
          date: new Date()
        }).returning();

        await db.insert(transactions).values({
          type: 'DEBIT',
          category: 'PAYOUT',
          amount: amountToPay,
          description: `Monthly Payout: ${vehicle.plateNo} (${vehicle.owner?.name})`
        });
        results.push(s);
      }
    }
    res.json({ message: 'Payouts processed successfully', count: results.length, settlements: results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getInvoice = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { vehicle: true, customer: true }
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (req.user.role === 'CUSTOMER' && booking.customerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({
      invoiceNo: `INV-${booking.id.toString().padStart(5, '0')}`,
      date: booking.createdAt,
      customer: { name: booking.customer?.name, phone: booking.customer?.phone, email: booking.customer?.email },
      vehicle: { plateNo: booking.vehicle?.plateNo, model: booking.vehicle?.model },
      duration: { from: booking.startDate, to: booking.endDate },
      charges: [
        { desc: 'Base Rental Fee', amount: parseFloat(booking.totalRent || 0) },
        { desc: 'Security Deposit (Refundable)', amount: parseFloat(booking.securityDeposit || 0) }
      ],
      total: parseFloat(booking.totalRent || 0) + parseFloat(booking.securityDeposit || 0)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSettlements = async (req, res) => {
  try {
    const ownerId = req.user.role === 'OWNER' ? req.user.id : null;
    const settlementsData = await db.query.ownerSettlements.findMany({
      where: ownerId ? eq(ownerSettlements.ownerId, ownerId) : undefined,
      with: { owner: true, vehicle: true },
      orderBy: [desc(ownerSettlements.date)]
    });
    res.json(settlementsData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTrialBalance = async (req, res) => {
  try {
    // Only include transactions created by ADMIN/HR (same filter as getStats/getLedger)
    const data = await db.query.transactions.findMany({
      with: { creator: { columns: { role: true } } },
    });
    const adminData = data.filter(t => ['ADMIN', 'HR'].includes(t.creator?.role));

    const groups = adminData.reduce((acc, t) => {
      const cat = t.category || 'MISC';
      if (!acc[cat]) acc[cat] = { debit: 0, credit: 0 };
      if (t.type === 'DEBIT') acc[cat].debit += parseFloat(t.amount);
      else acc[cat].credit += parseFloat(t.amount);
      return acc;
    }, {});
    res.json(Object.entries(groups).map(([category, totals]) => ({
      account: category,
      debit: totals.debit,
      credit: totals.credit,
      balance: totals.credit - totals.debit
    })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getIncomeStatement = async (req, res) => {
  try {
    const { month, year } = req.query;
    // Only ADMIN/HR created transactions — consistent with getStats
    const all = await db.query.transactions.findMany({
      with: { creator: { columns: { role: true } } },
    });
    const filtered = all.filter(t => {
      const isAdminTx = ['ADMIN', 'HR'].includes(t.creator?.role);
      const d = new Date(t.createdAt);
      const matchMonth = !month || d.getMonth() + 1 === parseInt(month);
      const matchYear  = !year  || d.getFullYear()  === parseInt(year);
      return isAdminTx && matchMonth && matchYear;
    });

    const revenue  = filtered.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + parseFloat(t.amount), 0);
    const expenses = filtered.filter(t => t.type === 'DEBIT' ).reduce((acc, t) => acc + parseFloat(t.amount), 0);

    res.json({
      revenue,
      expenses,
      netIncome: revenue - expenses,
      period: { month, year }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBalanceSheet = async (req, res) => {
  try {
    const transactionsData = await db.query.transactions.findMany({
      with: { creator: { columns: { role: true } } },
    });
    // Only admin/HR transactions for accurate cash-in-hand
    const adminTx = transactionsData.filter(t => ['ADMIN', 'HR'].includes(t.creator?.role));
    const cashInHand =
      adminTx.filter(t => t.type === 'CREDIT').reduce((acc, t) => acc + parseFloat(t.amount), 0) -
      adminTx.filter(t => t.type === 'DEBIT' ).reduce((acc, t) => acc + parseFloat(t.amount), 0);

    // Fleet value — use sum of monthlyRate * 12 as proxy for annual value, or fallback to count-based
    const allVehicles = await db.query.vehicles.findMany();
    const activeVehicles = allVehicles.filter(v => v.status !== 'OUT_OF_SERVICE');
    // Use monthlyRate * 12 if set, else PKR 10L per vehicle as conservative default
    const estimatedFleetValue = activeVehicles.reduce((acc, v) => {
      const monthly = parseFloat(v.monthlyRate || '0');
      return acc + (monthly > 0 ? monthly * 12 : 1000000);
    }, 0);

    // Accounts receivable = unpaid (ACTIVE/DRAFT) bookings
    const activeBookings = await db.query.bookings.findMany({
      where: (b, { inArray }) => inArray(b.status, ['ACTIVE', 'DRAFT']),
    });
    const accountsReceivable = activeBookings.reduce((acc, b) => acc + parseFloat(b.totalRent || 0), 0);

    // Pending owner settlements (liabilities)
    const settlementsData = await db.select().from(ownerSettlements);
    const pendingSettlements = settlementsData.reduce((acc, s) => acc + parseFloat(s.amount || 0), 0);

    const totalAssets      = Math.max(cashInHand, 0) + accountsReceivable + estimatedFleetValue;
    const totalLiabilities = pendingSettlements;
    const retainedEarnings = totalAssets - totalLiabilities;

    res.json({
      assets: [
        { name: 'Cash and Bank',       amount: Math.max(cashInHand, 0) },
        { name: 'Accounts Receivable', amount: accountsReceivable },
        { name: `Fleet Value (${activeVehicles.length} active vehicles)`, amount: estimatedFleetValue },
      ],
      liabilities: [
        { name: 'Owner Settlements Paid', amount: pendingSettlements },
        { name: 'Sales Tax Payable',      amount: 0 },
      ],
      equity: [
        { name: 'Retained Earnings', amount: retainedEarnings },
      ],
      summary: {
        totalAssets,
        totalLiabilities,
        netEquity: retainedEarnings,
        vehicleCount: activeVehicles.length,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomerTransactions = async (req, res) => {
  const { customerId } = req.query;
  try {
    const data = await db.query.transactions.findMany({
      with: { booking: { with: { customer: true } } },
      where: (transactions, { isNotNull }) => isNotNull(transactions.bookingId),
      orderBy: [desc(transactions.createdAt)]
    });

    const filtered = data.filter(t => !customerId || t.booking?.customerId === parseInt(customerId));
    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomerPendings = async (req, res) => {
  try {
    const activeBookings = await db.query.bookings.findMany({
      where: (b, { inArray }) => inArray(b.status, ['ACTIVE', 'DRAFT']),
      with: { customer: true, vehicle: true },
      orderBy: [desc(bookings.createdAt)]
    });

    const pendingDetails = await Promise.all(activeBookings.map(async (booking) => {
      const paymentsMade = await db.query.transactions.findMany({
        where: and(
          eq(transactions.bookingId, booking.id),
          eq(transactions.type, 'CREDIT')
        )
      });
      const totalPaid = paymentsMade.reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
      const totalDue = parseFloat(booking.totalRent || 0) + parseFloat(booking.securityDeposit || 0);
      const balance = totalDue - totalPaid;

      // Check if overdue
      const isOverdue = booking.endDate && new Date(booking.endDate) < new Date() && booking.status === 'ACTIVE';

      return {
        ...booking,
        totalPaid,
        totalDue,
        balance,
        isOverdue,
        paymentsCount: paymentsMade.length
      };
    }));

    res.json(pendingDetails.filter(b => b.balance > 0));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
