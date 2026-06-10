const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('dev.db');

const categories = [
  ['Economy', 'Fuel efficient and affordable compact units.'],
  ['Pickup Truck', 'Powerful units for heavy duty and offroad protocols.'],
  ['Premium Van', 'Spacious multi-person transporters with VIP amenities.']
];

const vehicles = [
  ['Suzuki Swift', 'ECO-001', 'Red', 'AVAILABLE', 4, 5, 3500, 350],
  ['Toyota Hilux Revo', 'TRK-789', 'White', 'AVAILABLE', 5, 5, 12000, 1200],
  ['Toyota Hiace', 'VAN-112', 'Silver', 'AVAILABLE', 6, 12, 10000, 1000]
];

db.serialize(() => {
  const catStmt = db.prepare('INSERT INTO VehicleCategory (name, description, createdAt) VALUES (?, ?, datetime("now"))');
  categories.forEach(c => catStmt.run(c));
  catStmt.finalize();

  const vehStmt = db.prepare('INSERT INTO Vehicle (model, plateNo, color, status, categoryId, seatingCapacity, dailyRate, hourlyRate, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))');
  vehicles.forEach(v => vehStmt.run(v));
  vehStmt.finalize();
});

db.close();
