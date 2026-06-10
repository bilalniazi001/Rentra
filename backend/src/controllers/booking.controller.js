const db = require('../lib/db');
const { bookings, vehicles, transactions } = require('../db/schema');
const { eq, and, desc, inArray } = require('drizzle-orm');
const emailService = require('../lib/email.service');
const { users } = require('../db/schema');

exports.getAllBookings = async (req, res) => {
  try {
    const bookingsData = await db.query.bookings.findMany({
      with: { 
        vehicle: true, 
        customer: true, 
        creator: {
          columns: {
            role: true
          }
        } 
      },
      orderBy: [desc(bookings.createdAt)]
    });

    // Role-based filtering (logic from previous version)
    const filteredBookings = bookingsData.filter(b => {
      if (req.user.role === 'CUSTOMER') {
        return b.customerId === req.user.id;
      } else if (req.user.role === 'OWNER') {
        return b.vehicle?.ownerId === req.user.id;
      } else {
        // Admin/HR
        return ['ADMIN', 'HR'].includes(b.creator?.role);
      }
    });

    res.json(filteredBookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBookingById = async (req, res) => {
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
    if (req.user.role === 'OWNER' && booking.vehicle?.ownerId !== req.user.id) {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createBooking = async (req, res) => {
  const { 
    vehicleId, customerId, startDate, endDate, rentalBasis, baseRate, securityDeposit,
    clientPhone, clientCNIC, clientAddress, bankDetails, fuelOption, driverOption, 
    driverRate, otherLiabilities, totalRent
  } = req.body;
  try {
    const vehicle = await db.query.vehicles.findFirst({ 
      where: eq(vehicles.id, parseInt(vehicleId)),
      with: { owner: true }
    });
    
    const [newBooking] = await db.insert(bookings).values({
      vehicleId: parseInt(vehicleId),
      customerId: req.user.role === 'CUSTOMER' ? req.user.id : (customerId ? parseInt(customerId) : req.user.id),
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      rentalBasis,
      baseRate: parseFloat(baseRate) || 0,
      securityDeposit: parseFloat(securityDeposit) || 0,
      status: 'DRAFT',
      clientPhone,
      clientCnic: clientCNIC,
      clientAddress,
      bankDetails,
      fuelOption,
      driverOption,
      driverRate: parseFloat(driverRate) || 0,
      otherLiabilities: parseFloat(otherLiabilities) || 0,
      totalRent: parseFloat(totalRent) || 0,
      ownerName: vehicle?.owner?.name || 'Company',
      creatorId: req.user.id
    }).returning();
    
    
    // Alert HR
    const customerData = await db.query.users.findFirst({ where: eq(users.id, newBooking.customerId) });
    await emailService.sendHRBookingAlert(newBooking, customerData, vehicle);

    res.json(newBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateBooking = async (req, res) => {
  const { id } = req.params;
  const { 
    startDate, endDate, rentalBasis, baseRate, securityDeposit, status,
    clientPhone, clientCNIC, clientAddress, bankDetails, fuelOption, driverOption, 
    driverRate, otherLiabilities, totalRent
  } = req.body;
  try {
    const [updatedBooking] = await db.update(bookings)
      .set({
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        rentalBasis,
        baseRate: baseRate !== undefined ? parseFloat(baseRate) : undefined,
        securityDeposit: securityDeposit !== undefined ? parseFloat(securityDeposit) : undefined,
        status,
        clientPhone,
        clientCnic: clientCNIC,
        clientAddress,
        bankDetails,
        fuelOption,
        driverOption,
        driverRate: driverRate !== undefined ? parseFloat(driverRate) : undefined,
        otherLiabilities: otherLiabilities !== undefined ? parseFloat(otherLiabilities) : undefined,
        totalRent: totalRent !== undefined ? parseFloat(totalRent) : undefined,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, parseInt(id)))
      .returning();

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteBooking = async (req, res) => {
  const { id } = req.params;
  try {
    await db.delete(bookings).where(eq(bookings.id, parseInt(id)));
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.completeBooking = async (req, res) => {
  const { id } = req.params;
  const { endMileage, totalRent } = req.body;
  try {
    const [booking] = await db.update(bookings)
      .set({
        status: 'COMPLETED',
        endMileage: endMileage !== undefined ? parseFloat(endMileage) : undefined,
        totalRent: parseFloat(totalRent) || 0,
        updatedAt: new Date()
      })
      .where(eq(bookings.id, parseInt(id)))
      .returning();
    
    // Update vehicle status back to AVAILABLE
    await db.update(vehicles)
      .set({ status: 'AVAILABLE', updatedAt: new Date() })
      .where(eq(vehicles.id, booking.vehicleId));

    // Create transaction record
    await db.insert(transactions).values({
        type: 'CREDIT',
        category: 'RENT',
        amount: parseFloat(totalRent) || 0,
        description: `Rental Income - Booking #${booking.id}`,
        bookingId: booking.id,
        creatorId: req.user.id
    });

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.assignDriver = async (req, res) => {
  const { id } = req.params;
  const { driverId } = req.body;
  try {
    const [booking] = await db.update(bookings)
      .set({
        assignedDriverId: parseInt(driverId),
        updatedAt: new Date()
      })
      .where(eq(bookings.id, parseInt(id)))
      .returning();

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Fetch full data for email
    const fullBooking = await db.query.bookings.findFirst({
      where: eq(bookings.id, booking.id),
      with: { 
        vehicle: true, 
        customer: true,
        assignedDriver: true 
      }
    });

    // Alert Driver
    await emailService.sendDriverAssignmentAlert(fullBooking.assignedDriver, fullBooking, fullBooking.vehicle);
    
    // Confirm to Customer
    await emailService.sendCustomerConfirmation(fullBooking.customer, fullBooking.assignedDriver, fullBooking.vehicle, fullBooking);

    res.json(fullBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
