const db = require('../lib/db');
const { maintenance, vehicles, users } = require('../db/schema');
const { eq, and, desc, inArray } = require('drizzle-orm');

exports.getAllMaintenance = async (req, res) => {
  try {
    const data = await db.query.maintenance.findMany({
      with: { 
        vehicle: true,
        creator: { columns: { role: true } }
      },
      orderBy: [desc(maintenance.date)]
    });

    const filtered = data.filter(m => {
      if (req.user.role === 'OWNER') {
        return m.vehicle?.ownerId === req.user.id;
      } else {
        return ['ADMIN', 'HR'].includes(m.creator?.role);
      }
    });

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMaintenanceStatus = async (req, res) => {
  try {
    const ownerId = req.user.role === 'OWNER' ? req.user.id : null;
    
    const vehiclesData = await db.query.vehicles.findMany({
      where: ownerId ? eq(vehicles.ownerId, ownerId) : undefined,
      with: {
        maintenance: {
          orderBy: [desc(maintenance.date)],
          limit: 1
        }
      }
    });

    const statusData = vehiclesData.map(v => {
      const lastService = v.maintenance[0];
      const lastDate = lastService ? new Date(lastService.date) : new Date(0);
      const diffDays = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      
      return {
        id: v.id,
        plateNo: v.plateNo,
        status: v.status,
        lastServiceDate: lastDate.toISOString(),
        isOverdue: diffDays > 90, 
        nextServiceKm: 5000 
      };
    });

    res.json(statusData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createMaintenance = async (req, res) => {
  const { 
    vehicleId, type, date, cost, notes, 
    workshopName, servicedBy, nextServiceDate, partsReplaced 
  } = req.body;
  try {
    if (req.user.role === 'OWNER') {
        const vehicle = await db.query.vehicles.findFirst({ 
          where: eq(vehicles.id, parseInt(vehicleId)) 
        });
        if (!vehicle || vehicle.ownerId !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
    }

    const [newRecord] = await db.insert(maintenance).values({
      vehicleId: parseInt(vehicleId),
      type,
      date: new Date(date),
      cost: parseFloat(cost) || 0,
      notes,
      workshopName,
      servicedBy,
      nextServiceDate: nextServiceDate ? new Date(nextServiceDate) : null,
      partsReplaced,
      creatorId: req.user.id
    }).returning();
    
    await db.update(vehicles)
        .set({ status: 'AVAILABLE', updatedAt: new Date() })
        .where(eq(vehicles.id, parseInt(vehicleId)));

    res.json(newRecord);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateMaintenance = async (req, res) => {
  const { id } = req.params;
  const { 
    type, date, cost, notes,
    workshopName, servicedBy, nextServiceDate, partsReplaced 
  } = req.body;
  try {
    const [updatedRecord] = await db.update(maintenance)
      .set({
        type,
        date: date ? new Date(date) : undefined,
        cost: cost !== undefined ? parseFloat(cost) : undefined,
        notes,
        workshopName,
        servicedBy,
        nextServiceDate: nextServiceDate ? new Date(nextServiceDate) : undefined,
        partsReplaced
      })
      .where(eq(maintenance.id, parseInt(id)))
      .returning();

    res.json(updatedRecord);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteMaintenance = async (req, res) => {
  const { id } = req.params;
  try {
    await db.delete(maintenance).where(eq(maintenance.id, parseInt(id)));
    res.json({ message: 'Maintenance record deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
