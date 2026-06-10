const db = require('../lib/db');
const { vehicles, vehicleCategories, users } = require('../db/schema');
const { eq, and, inArray } = require('drizzle-orm');

exports.getAllVehicles = async (req, res) => {
  const { category } = req.query;
  
  try {
    // Drizzle query with relations
    const vehiclesData = await db.query.vehicles.findMany({
      where: (vehicles, { eq, and, exists }) => {
        const filters = [];
        if (category) filters.push(eq(vehicles.categoryId, parseInt(category)));
        
        // Admin/HR Filtering via exists/subquery or join
        // For simplicity, we can filter using a join in findMany if relations are setup
        return and(...filters);
      },
      with: {
        owner: true,
        creator: true
      }
    });

    // Custom filtering for creator role (since findMany 'with' filtering is limited)
    const filteredVehicles = vehiclesData.filter(v => 
      ['ADMIN', 'HR'].includes(v.creator?.role)
    );

    res.json(filteredVehicles);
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
      with: { owner: true }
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
    engineNo, chassisNo, color, insuranceExpiry, registrationDate, seatingCapacity, category, imageUrl
  } = req.body;
  try {
    const [vehicle] = await db.insert(vehicles).values({ 
      plateNo, 
      model, 
      ownershipType, 
      ownerId: ownerId ? parseInt(ownerId) : null,
      monthlyPayout: parseFloat(monthlyPayout) || 0,
      engineNo: engineNo || null,
      chassisNo: chassisNo || null,
      color,
      insuranceExpiry: insuranceExpiry ? new Date(insuranceExpiry) : null,
      registrationDate: registrationDate ? new Date(registrationDate) : null,
      seatingCapacity: seatingCapacity ? parseInt(seatingCapacity) : 4,
      category,
      imageUrl,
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
    engineNo, chassisNo, color, insuranceExpiry, registrationDate, seatingCapacity, category, imageUrl
  } = req.body;
  try {
    const [vehicle] = await db.update(vehicles)
      .set({ 
        plateNo, 
        model, 
        ownershipType, 
        ownerId: ownerId ? parseInt(ownerId) : null,
        status,
        monthlyPayout: monthlyPayout !== undefined ? parseFloat(monthlyPayout) : undefined,
        engineNo: engineNo !== undefined ? (engineNo || null) : undefined,
        chassisNo: chassisNo !== undefined ? (chassisNo || null) : undefined,
        color,
        insuranceExpiry: insuranceExpiry ? new Date(insuranceExpiry) : undefined,
        registrationDate: registrationDate ? new Date(registrationDate) : undefined,
        seatingCapacity: seatingCapacity ? parseInt(seatingCapacity) : undefined,
        category,
        imageUrl,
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
