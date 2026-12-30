const { 
  pgTable, 
  serial, 
  varchar, 
  text, 
  numeric, 
  boolean, 
  timestamp, 
  integer, 
  pgEnum, 
  doublePrecision,
  bigserial
} = require('drizzle-orm/pg-core');
const { relations } = require('drizzle-orm');

// 1. ENUMS
exports.userRoleEnum = pgEnum('user_role', ['ADMIN', 'HR', 'EMPLOYEE', 'DRIVER', 'CUSTOMER', 'OWNER']);
exports.vehicleStatusEnum = pgEnum('vehicle_status', ['AVAILABLE', 'RENTED', 'MAINTENANCE', 'OUT_OF_SERVICE']);
exports.ownershipTypeEnum = pgEnum('ownership_type', ['COMPANY', 'BORROWED']);
exports.rentalBasisEnum = pgEnum('rental_basis', ['HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY', 'MILEAGE', 'AREA']);
exports.bookingStatusEnum = pgEnum('booking_status', ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED']);
exports.accountTypeEnum = pgEnum('account_type', ['CASH', 'BANK']);
exports.transactionTypeEnum = pgEnum('transaction_type', ['DEBIT', 'CREDIT']);
exports.transactionCategoryEnum = pgEnum('transaction_category', [
  'RENT', 'SALARY', 'MAINTENANCE', 'FUEL', 'PAYOUT', 
  'OWNER_SETTLEMENT', 'PETTY_CASH', 'MISC'
]);

// 2. TABLES

// Vehicle Categories
exports.vehicleCategories = pgTable('vehicle_categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).unique().notNull(),
  image: text('image'),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Users
exports.users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  role: exports.userRoleEnum('role').default('CUSTOMER'),
  cnic: varchar('cnic', { length: 20 }).unique(),
  phone: varchar('phone', { length: 20 }),
  email: varchar('email', { length: 255 }).unique(),
  password: text('password').notNull(),
  baseSalary: numeric('base_salary', { precision: 12, scale: 2 }).default(0),
  licenseNo: varchar('license_no', { length: 50 }).unique(),
  licenseExpiry: timestamp('license_expiry'),
  isOnline: boolean('is_online').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Vehicles
exports.vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  plateNo: varchar('plate_no', { length: 20 }).unique().notNull(),
  model: varchar('model', { length: 255 }).notNull(),
  ownershipType: exports.ownershipTypeEnum('ownership_type').default('COMPANY'),
  status: exports.vehicleStatusEnum('status').default('AVAILABLE'),
  monthlyPayout: numeric('monthly_payout', { precision: 12, scale: 2 }).default(0),
  
  engineNo: varchar('engine_no', { length: 50 }).unique(),
  chassisNo: varchar('chassis_no', { length: 50 }),
  color: varchar('color', { length: 50 }),
  imageUrl: text('image_url'),
  category: varchar('category', { length: 255 }),
  insuranceExpiry: timestamp('insurance_expiry'),
  registrationDate: timestamp('registration_date'),
  seatingCapacity: integer('seating_capacity').default(4),
  
  categoryId: integer('category_id').references(() => exports.vehicleCategories.id, { onDelete: 'set null' }),
  ownerId: integer('owner_id').references(() => exports.users.id, { onDelete: 'set null' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),

  dailyRate: numeric('daily_rate', { precision: 12, scale: 2 }).default(0),
  weeklyRate: numeric('weekly_rate', { precision: 12, scale: 2 }).default(0),
  monthlyRate: numeric('monthly_rate', { precision: 12, scale: 2 }).default(0),
  hourlyRate: numeric('hourly_rate', { precision: 12, scale: 2 }).default(0),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Bookings
exports.bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  vehicleId: integer('vehicle_id').notNull().references(() => exports.vehicles.id, { onDelete: 'cascade' }),
  customerId: integer('customer_id').notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),
  
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  startMileage: numeric('start_mileage', { precision: 10, scale: 2 }),
  endMileage: numeric('end_mileage', { precision: 10, scale: 2 }),
  
  rentalBasis: exports.rentalBasisEnum('rental_basis').default('DAILY'),
  baseRate: numeric('base_rate', { precision: 12, scale: 2 }).default(0),
  securityDeposit: numeric('security_deposit', { precision: 12, scale: 2 }).default(0),
  totalRent: numeric('total_rent', { precision: 12, scale: 2 }),
  status: exports.bookingStatusEnum('status').default('DRAFT'),
  
  clientPhone: varchar('client_phone', { length: 20 }),
  clientCnic: varchar('client_cnic', { length: 20 }),
  clientAddress: text('client_address'),
  bankDetails: text('bank_details'),
  fuelOption: varchar('fuel_option', { length: 50 }).default('SELF'),
  driverOption: varchar('driver_option', { length: 50 }).default('SELF'),
  driverRate: numeric('driver_rate', { precision: 12, scale: 2 }).default(0),
  otherLiabilities: numeric('other_liabilities', { precision: 12, scale: 2 }).default(0),
  assignedDriverId: integer('assigned_driver_id').references(() => exports.users.id, { onDelete: 'set null' }),
  ownerName: varchar('owner_name', { length: 255 }),
  cnicFrontUrl: text('cnic_front_url'),
  cnicBackUrl: text('cnic_back_url'),
  tripStartedAt: timestamp('trip_started_at'),
  pickedUpAt: timestamp('picked_up_at'),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Telematics
exports.telematics = pgTable('telematics', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  vehicleId: integer('vehicle_id').notNull().references(() => exports.vehicles.id, { onDelete: 'cascade' }),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  speed: numeric('speed', { precision: 5, scale: 2 }).notNull(),
  fuelLevel: numeric('fuel_level', { precision: 5, scale: 2 }),
  timestamp: timestamp('timestamp').defaultNow(),
});

// Transactions
exports.transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  accountType: exports.accountTypeEnum('account_type').default('CASH'),
  paymentMethod: varchar('payment_method', { length: 50 }).default('CASH'), // CASH, CARD, BANK
  type: exports.transactionTypeEnum('type').notNull(),
  category: exports.transactionCategoryEnum('category').default('MISC'),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  referenceNo: varchar('reference_no', { length: 100 }),
  chequeNo: varchar('cheque_no', { length: 100 }),
  isCleared: boolean('is_cleared').default(true),
  clearedAt: timestamp('cleared_at'),
  description: text('description'),
  payee: varchar('payee', { length: 255 }),
  
  bookingId: integer('booking_id').references(() => exports.bookings.id, { onDelete: 'set null' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),
  
  createdAt: timestamp('created_at').defaultNow(),
});

// Payrolls
exports.payrolls = pgTable('payrolls', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),
  
  month: integer('month').notNull(),
  year: integer('year').notNull(),
  baseSalary: numeric('base_salary', { precision: 12, scale: 2 }).notNull(),
  bonus: numeric('bonus', { precision: 12, scale: 2 }).default(0),
  totalPaid: numeric('total_paid', { precision: 12, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('PAID'),
  payoutType: varchar('payout_type', { length: 50 }).default('EMPLOYEE'),
  
  createdAt: timestamp('created_at').defaultNow(),
});

// Owner Settlements
exports.ownerSettlements = pgTable('owner_settlements', {
  id: serial('id').primaryKey(),
  ownerId: integer('owner_id').notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
  vehicleId: integer('vehicle_id').notNull().references(() => exports.vehicles.id, { onDelete: 'cascade' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),
  
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  date: timestamp('date').defaultNow(),
  
  createdAt: timestamp('created_at').defaultNow(),
});

// Maintenance
exports.maintenance = pgTable('maintenance', {
  id: serial('id').primaryKey(),
  vehicleId: integer('vehicle_id').notNull().references(() => exports.vehicles.id, { onDelete: 'cascade' }),
  creatorId: integer('creator_id').references(() => exports.users.id, { onDelete: 'set null' }),
  
  type: varchar('type', { length: 255 }).notNull(),
  date: timestamp('date').defaultNow(),
  cost: numeric('cost', { precision: 12, scale: 2 }),
  notes: text('notes'),
  
  workshopName: varchar('workshop_name', { length: 255 }),
  servicedBy: varchar('serviced_by', { length: 255 }),
  nextServiceDate: timestamp('next_service_date'),
  partsReplaced: text('parts_replaced'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Emails
exports.emails = pgTable('emails', {
  id: serial('id').primaryKey(),
  subject: varchar('subject', { length: 255 }).notNull(),
  recipient: varchar('recipient', { length: 255 }).notNull(),
  body: text('body').notNull(),
  bookingId: integer('booking_id').references(() => exports.bookings.id, { onDelete: 'set null' }),
  sentAt: timestamp('sent_at').defaultNow(),
});

// 3. RELATIONS

exports.userRelations = relations(exports.users, ({ many }) => ({
  vehicles: many(exports.vehicles, { relationName: 'owner' }),
  createdVehicles: many(exports.vehicles, { relationName: 'creator' }),
  bookings: many(exports.bookings, { relationName: 'customer' }),
  createdBookings: many(exports.bookings, { relationName: 'creator' }),
  payrolls: many(exports.payrolls),
  settlements: many(exports.ownerSettlements),
}));

exports.vehicleRelations = relations(exports.vehicles, ({ one, many }) => ({
  category: one(exports.vehicleCategories, {
    fields: [exports.vehicles.categoryId],
    references: [exports.vehicleCategories.id],
  }),
  owner: one(exports.users, {
    fields: [exports.vehicles.ownerId],
    references: [exports.users.id],
    relationName: 'owner',
  }),
  creator: one(exports.users, {
    fields: [exports.vehicles.creatorId],
    references: [exports.users.id],
    relationName: 'creator',
  }),
  bookings: many(exports.bookings),
  maintenance: many(exports.maintenance),
}));

exports.bookingRelations = relations(exports.bookings, ({ one, many }) => ({
  vehicle: one(exports.vehicles, {
    fields: [exports.bookings.vehicleId],
    references: [exports.vehicles.id],
  }),
  customer: one(exports.users, {
    fields: [exports.bookings.customerId],
    references: [exports.users.id],
    relationName: 'customer',
  }),
  creator: one(exports.users, {
    fields: [exports.bookings.creatorId],
    references: [exports.users.id],
    relationName: 'creator',
  }),
  assignedDriver: one(exports.users, {
    fields: [exports.bookings.assignedDriverId],
    references: [exports.users.id],
    relationName: 'assignedDriver',
  }),
  transactions: many(exports.transactions),
  emails: many(exports.emails),
}));

exports.transactionRelations = relations(exports.transactions, ({ one }) => ({
  booking: one(exports.bookings, {
    fields: [exports.transactions.bookingId],
    references: [exports.bookings.id],
  }),
  creator: one(exports.users, {
    fields: [exports.transactions.creatorId],
    references: [exports.users.id],
  }),
}));

exports.maintenanceRelations = relations(exports.maintenance, ({ one }) => ({
  vehicle: one(exports.vehicles, {
    fields: [exports.maintenance.vehicleId],
    references: [exports.vehicles.id],
  }),
  creator: one(exports.users, {
    fields: [exports.maintenance.creatorId],
    references: [exports.users.id],
  }),
}));

exports.ownerSettlementRelations = relations(exports.ownerSettlements, ({ one }) => ({
  owner: one(exports.users, {
    fields: [exports.ownerSettlements.ownerId],
    references: [exports.users.id],
  }),
  vehicle: one(exports.vehicles, {
    fields: [exports.ownerSettlements.vehicleId],
    references: [exports.vehicles.id],
  }),
}));

exports.payrollRelations = relations(exports.payrolls, ({ one }) => ({
  employee: one(exports.users, {
    fields: [exports.payrolls.employeeId],
    references: [exports.users.id],
  }),
}));

// Notifications
exports.notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  type: varchar('type', { length: 50 }).default('INFO'), // INFO, SUCCESS, WARNING, ALERT
  isRead: boolean('is_read').default(false),
  link: varchar('link', { length: 255 }),
  bookingId: integer('booking_id').references(() => exports.bookings.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow(),
});

exports.notificationRelations = relations(exports.notifications, ({ one }) => ({
  user: one(exports.users, {
    fields: [exports.notifications.userId],
    references: [exports.users.id],
  }),
  booking: one(exports.bookings, {
    fields: [exports.notifications.bookingId],
    references: [exports.bookings.id],
  }),
}));

