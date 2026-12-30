const db = require('../lib/db');
const { vehicles, vehicleCategories, users } = require('../db/schema');
const { eq, and, inArray } = require('drizzle-orm');

exports.getAllVehicles = async (req, res) => {
  const { category, status, public: isPublic } = req.query;

  try {
    const vehiclesData = await db.query.vehicles.findMany({
      with: {
        owner: { columns: { id: true, name: true, phone: true } },
        creator: { columns: { id: true, name: true } },
      },
    });

    let filtered = vehiclesData;

    // Public request or unauthenticated: only AVAILABLE vehicles
    if (isPublic === 'true' || !req.user) {
      filtered = filtered.filter(v => v.status === 'AVAILABLE');
    } else {
      const role = req.user.role;
      if (!['ADMIN', 'HR'].includes(role)) {
        if (role === 'OWNER') {
          filtered = filtered.filter(v => v.ownerId === req.user.id);
        } else {
          // CUSTOMER or others: only available
          filtered = filtered.filter(v => v.status === 'AVAILABLE');
        }
      }
      // ADMIN / HR: no filter, see all
    }

    if (category) {
      filtered = filtered.filter(v =>
        v.category?.toLowerCase() === category.toLowerCase()
      );
    }

    if (status) {
      filtered = filtered.filter(v => v.status === status);
    }

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllCategories = async (req, res) => {
  try {
    const categories = await db.select().from(vehicleCategories);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getVehicleById = async (req, res) => {
  const { id } = req.params;
  try {
    const vehicle = await db.query.vehicles.findFirst({
      where: eq(vehicles.id, parseInt(id)),
      with: { owner: { columns: { id: true, name: true, phone: true } } },
    });
    
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    
    if (req.user && req.user.role === 'OWNER' && vehicle.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }
    
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createVehicle = async (req, res) => {
  const { 
    plateNo, model, ownershipType, ownerId, monthlyPayout,
    engineNo, chassisNo, color, insuranceExpiry, registrationDate,
    seatingCapacity, category, imageUrl,
    dailyRate, weeklyRate, monthlyRate, hourlyRate
  } = req.body;
  try {
    const [vehicle] = await db.insert(vehicles).values({ 
      plateNo, model, ownershipType, 
      ownerId: ownerId ? parseInt(ownerId) : null,
      monthlyPayout: parseFloat(monthlyPayout) || 0,
      engineNo: engineNo || null,
      chassisNo: chassisNo || null,
      color, insuranceExpiry: insuranceExpiry ? new Date(insuranceExpiry) : null,
      registrationDate: registrationDate ? new Date(registrationDate) : null,
      seatingCapacity: seatingCapacity ? parseInt(seatingCapacity) : 4,
      category, imageUrl,
      dailyRate: parseFloat(dailyRate) || 0,
      weeklyRate: parseFloat(weeklyRate) || 0,
      monthlyRate: parseFloat(monthlyRate) || 0,
      hourlyRate: parseFloat(hourlyRate) || 0,
      creatorId: req.user.id
    }).returning();
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateVehicle = async (req, res) => {
  const { id } = req.params;
  const { 
    plateNo, model, ownershipType, ownerId, status, monthlyPayout,
    engineNo, chassisNo, color, insuranceExpiry, registrationDate,
    seatingCapacity, category, imageUrl,
    dailyRate, weeklyRate, monthlyRate, hourlyRate
  } = req.body;
  try {
    const [vehicle] = await db.update(vehicles)
      .set({ 
        plateNo, model, ownershipType,
        ownerId: ownerId ? parseInt(ownerId) : null,
        status,
        monthlyPayout: monthlyPayout !== undefined ? parseFloat(monthlyPayout) : undefined,
        engineNo: engineNo !== undefined ? (engineNo || null) : undefined,
        chassisNo: chassisNo !== undefined ? (chassisNo || null) : undefined,
        color,
        insuranceExpiry: insuranceExpiry ? new Date(insuranceExpiry) : undefined,
        registrationDate: registrationDate ? new Date(registrationDate) : undefined,
        seatingCapacity: seatingCapacity ? parseInt(seatingCapacity) : undefined,
        category, imageUrl,
        dailyRate: dailyRate !== undefined ? parseFloat(dailyRate) : undefined,
        weeklyRate: weeklyRate !== undefined ? parseFloat(weeklyRate) : undefined,
        monthlyRate: monthlyRate !== undefined ? parseFloat(monthlyRate) : undefined,
        hourlyRate: hourlyRate !== undefined ? parseFloat(hourlyRate) : undefined,
        updatedAt: new Date()
      })
      .where(eq(vehicles.id, parseInt(id)))
      .returning();
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteVehicle = async (req, res) => {
  const { id } = req.params;
  try {
    await db.delete(vehicles).where(eq(vehicles.id, parseInt(id)));
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [vehicle] = await db.update(vehicles)
      .set({ status, updatedAt: new Date() })
      .where(eq(vehicles.id, parseInt(id)))
      .returning();
      
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
