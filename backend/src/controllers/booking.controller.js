const db = require('../lib/db');
const { bookings, vehicles, transactions, users } = require('../db/schema');
const { eq, and, desc, inArray } = require('drizzle-orm');
const emailService = require('../lib/email.service');
const { createNotification, notifyAdmins } = require('./notification.controller');

exports.getAllBookings = async (req, res) => {
  try {
    const bookingsData = await db.query.bookings.findMany({
      with: { 
        vehicle: true, 
        customer: true,
        assignedDriver: true,
        creator: {
          columns: {
            role: true
          }
        } 
      },
      orderBy: [desc(bookings.createdAt)]
    });

    // Role-based filtering — null-safe creator check
    const filteredBookings = bookingsData.filter(b => {
      if (req.user.role === 'CUSTOMER') {
        return b.customerId === req.user.id;
      } else if (req.user.role === 'OWNER') {
        return b.vehicle?.ownerId === req.user.id;
      } else if (req.user.role === 'DRIVER') {
        return b.assignedDriverId === req.user.id;
      } else {
        // ADMIN/HR — show all bookings (include those with null creator too)
        return true;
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

    // Notify admins/HR
    await notifyAdmins({
      title: 'New Booking Created',
      message: `${customerData?.name || 'A customer'} created booking #BK-${newBooking.id.toString().padStart(4, '0')} for ${vehicle?.plateNo || 'a vehicle'}`,
      type: 'INFO',
      link: '/admin/bookings',
      bookingId: newBooking.id,
    });

    // Notify customer
    await createNotification({
      userId: newBooking.customerId,
      title: 'Booking Submitted',
      message: `Your booking #BK-${newBooking.id.toString().padStart(4, '0')} has been submitted and is pending review.`,
      type: 'SUCCESS',
      link: '/dashboard',
      bookingId: newBooking.id,
    });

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

    // Notify customer
    await createNotification({
      userId: booking.customerId,
      title: 'Booking Completed',
      message: `Your booking #BK-${booking.id.toString().padStart(4, '0')} has been completed. Thank you!`,
      type: 'SUCCESS',
      link: '/dashboard',
      bookingId: booking.id,
    });

    // Notify admins
    await notifyAdmins({
      title: 'Booking Completed',
      message: `Booking #BK-${booking.id.toString().padStart(4, '0')} marked as completed. PKR ${parseFloat(totalRent || 0).toLocaleString()} revenue recorded.`,
      type: 'SUCCESS',
      link: '/admin/bookings',
      bookingId: booking.id,
    });

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.activateBooking = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id))
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'DRAFT') {
      return res.status(400).json({ error: `Cannot activate a booking with status: ${booking.status}` });
    }

    const [updatedBooking] = await db.update(bookings)
      .set({ status: 'ACTIVE', updatedAt: new Date() })
      .where(eq(bookings.id, parseInt(id)))
      .returning();

    // Mark vehicle as RENTED
    await db.update(vehicles)
      .set({ status: 'RENTED', updatedAt: new Date() })
      .where(eq(vehicles.id, updatedBooking.vehicleId));

    // Notify customer
    await createNotification({
      userId: updatedBooking.customerId,
      title: 'Booking Activated!',
      message: `Your booking #BK-${updatedBooking.id.toString().padStart(4, '0')} is now ACTIVE. Enjoy your ride!`,
      type: 'SUCCESS',
      link: '/dashboard',
      bookingId: updatedBooking.id,
    });

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelBooking = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id))
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status === 'COMPLETED') {
      return res.status(400).json({ error: 'Cannot cancel a completed booking.' });
    }

    const [updatedBooking] = await db.update(bookings)
      .set({ status: 'CANCELLED', updatedAt: new Date() })
      .where(eq(bookings.id, parseInt(id)))
      .returning();

    // Free up vehicle if it was RENTED
    if (booking.status === 'ACTIVE') {
      await db.update(vehicles)
        .set({ status: 'AVAILABLE', updatedAt: new Date() })
        .where(eq(vehicles.id, booking.vehicleId));
    }

    res.json({ ...updatedBooking, cancelReason: reason || null });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.recordPayment = async (req, res) => {
  const { id } = req.params;
  const { amount, paymentMethod, referenceNo, notes } = req.body;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { customer: true, vehicle: true }
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const [transaction] = await db.insert(transactions).values({
      type: 'CREDIT',
      category: 'RENT',
      amount: parseFloat(amount),
      description: notes || `Payment received for Booking #BK-${id.toString().padStart(4, '0')}`,
      accountType: ['BANK', 'CHEQUE'].includes(paymentMethod) ? 'BANK' : 'CASH',
      paymentMethod: paymentMethod || 'CASH',
      referenceNo: referenceNo || `PAY-${Date.now()}`,
      payee: booking.customer?.name || null,
      bookingId: parseInt(id),
      creatorId: req.user.id
    }).returning();

    res.json({ message: 'Payment recorded successfully', transaction });

    // Notify customer about payment
    await createNotification({
      userId: booking.customerId,
      title: 'Payment Received',
      message: `PKR ${parseFloat(amount).toLocaleString()} payment received for booking #BK-${id.toString().padStart(4, '0')}.`,
      type: 'SUCCESS',
      link: '/dashboard',
      bookingId: parseInt(id),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBookingPayments = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { customer: true, vehicle: true }
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const paymentHistory = await db.query.transactions.findMany({
      where: and(
        eq(transactions.bookingId, parseInt(id)),
        eq(transactions.type, 'CREDIT')
      ),
      orderBy: [desc(transactions.createdAt)]
    });

    const totalPaid = paymentHistory.reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const totalDue = parseFloat(booking.totalRent || 0) + parseFloat(booking.securityDeposit || 0);
    const balance = totalDue - totalPaid;

    res.json({
      booking,
      payments: paymentHistory,
      summary: { totalDue, totalPaid, balance }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDriverBookings = async (req, res) => {
  try {
    const driverBookings = await db.query.bookings.findMany({
      where: eq(bookings.assignedDriverId, req.user.id),
      with: { vehicle: true, customer: true },
      orderBy: [desc(bookings.createdAt)]
    });
    res.json(driverBookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateTripStatus = async (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'start' | 'end'
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { vehicle: true, customer: true }
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.assignedDriverId !== req.user.id) {
      return res.status(403).json({ error: 'This booking is not assigned to you.' });
    }

    if (action === 'start') {
      if (booking.status !== 'ACTIVE') {
        return res.status(400).json({ error: `Cannot start a trip with status: ${booking.status}` });
      }
      if (booking.tripStartedAt) {
        return res.status(400).json({ error: 'Trip already started.' });
      }

      const [updated] = await db.update(bookings)
        .set({ tripStartedAt: new Date(), updatedAt: new Date() })
        .where(eq(bookings.id, parseInt(id)))
        .returning();

      await notifyAdmins({
        title: 'Trip Started',
        message: `Driver ${req.user.name} started trip #BK-${id.toString().padStart(4, '0')} — ${booking.vehicle?.plateNo}.`,
        type: 'INFO', link: '/admin/bookings', bookingId: parseInt(id),
      });
      await createNotification({
        userId: booking.customerId,
        title: 'Driver On The Way!',
        message: `Your driver ${req.user.name} has started and is heading to pick you up for booking #BK-${id.toString().padStart(4, '0')}.`,
        type: 'INFO', link: '/dashboard', bookingId: parseInt(id),
      });

      return res.json(updated);

    } else if (action === 'pickup') {
      if (booking.status !== 'ACTIVE') {
        return res.status(400).json({ error: `Cannot update pickup on status: ${booking.status}` });
      }
      if (!booking.tripStartedAt) {
        return res.status(400).json({ error: 'Start the trip first before marking pickup.' });
      }
      if (booking.pickedUpAt) {
        return res.status(400).json({ error: 'Customer already marked as picked up.' });
      }

      const [updated] = await db.update(bookings)
        .set({ pickedUpAt: new Date(), updatedAt: new Date() })
        .where(eq(bookings.id, parseInt(id)))
        .returning();

      await notifyAdmins({
        title: 'Customer Picked Up',
        message: `Driver ${req.user.name} has picked up customer for booking #BK-${id.toString().padStart(4, '0')}. En route to destination.`,
        type: 'INFO', link: '/admin/bookings', bookingId: parseInt(id),
      });
      await createNotification({
        userId: booking.customerId,
        title: 'You Have Been Picked Up!',
        message: `You are now in the vehicle for booking #BK-${id.toString().padStart(4, '0')}. En route to destination.`,
        type: 'SUCCESS', link: '/dashboard', bookingId: parseInt(id),
      });

      return res.json(updated);

    } else if (action === 'end') {
      if (booking.status !== 'ACTIVE') {
        return res.status(400).json({ error: `Cannot end a trip with status: ${booking.status}` });
      }
      if (!booking.tripStartedAt) {
        return res.status(400).json({ error: 'Trip has not been started yet.' });
      }
      if (!booking.pickedUpAt) {
        return res.status(400).json({ error: 'Mark customer as picked up before completing the trip.' });
      }

      const [updated] = await db.update(bookings)
        .set({ status: 'COMPLETED', updatedAt: new Date() })
        .where(eq(bookings.id, parseInt(id)))
        .returning();

      // Free up vehicle
      await db.update(vehicles)
        .set({ status: 'AVAILABLE', updatedAt: new Date() })
        .where(eq(vehicles.id, booking.vehicleId));

      // Create transaction
      await db.insert(transactions).values({
        type: 'CREDIT',
        category: 'RENT',
        amount: parseFloat(booking.totalRent) || 0,
        description: `Trip completed by driver - Booking #${booking.id}`,
        bookingId: booking.id,
        creatorId: req.user.id
      });

      // Notify admins
      await notifyAdmins({
        title: 'Trip Completed',
        message: `Driver ${req.user.name} completed trip for booking #BK-${id.toString().padStart(4, '0')}. PKR ${parseFloat(booking.totalRent || '0').toLocaleString()} revenue.`,
        type: 'SUCCESS',
        link: '/admin/bookings',
        bookingId: parseInt(id),
      });

      // Notify customer
      await createNotification({
        userId: booking.customerId,
        title: 'Trip Completed',
        message: `Your trip for booking #BK-${id.toString().padStart(4, '0')} has been completed. Thank you!`,
        type: 'SUCCESS',
        link: '/dashboard',
        bookingId: parseInt(id),
      });

      return res.json(updated);

    } else {
      return res.status(400).json({ error: `Invalid action: ${action}. Use 'start' or 'end'.` });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── Customer Cancel Booking ──────────────────────────────────────────────────
exports.customerCancelBooking = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { vehicle: true, customer: true }
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Only the booking's customer can cancel
    if (booking.customerId !== req.user.id) {
      return res.status(403).json({ error: 'You can only cancel your own bookings.' });
    }

    // DRAFT — free cancellation
    if (booking.status === 'DRAFT') {
      const [updated] = await db.update(bookings)
        .set({ status: 'CANCELLED', updatedAt: new Date() })
        .where(eq(bookings.id, parseInt(id)))
        .returning();

      // Notify admins
      await notifyAdmins({
        title: 'Customer Cancelled Booking',
        message: `${booking.customer?.name || 'Customer'} cancelled booking #BK-${booking.id.toString().padStart(4, '0')}. Reason: ${reason || 'Not provided'}`,
        type: 'WARNING',
        link: '/admin/bookings',
        bookingId: booking.id,
      });

      return res.json({ message: 'Booking cancelled successfully.', booking: updated, cancellationType: 'FREE' });
    }

    // ACTIVE — cannot cancel directly, send cancellation request to admin
    if (booking.status === 'ACTIVE') {
      // Notify admins of cancellation request
      await notifyAdmins({
        title: 'Cancellation Request',
        message: `${booking.customer?.name || 'Customer'} has requested cancellation for active booking #BK-${booking.id.toString().padStart(4, '0')}. Vehicle: ${booking.vehicle?.plateNo}. Reason: ${reason || 'Not provided'}`,
        type: 'ALERT',
        link: '/admin/bookings',
        bookingId: booking.id,
      });

      // Notify customer that request is pending
      await createNotification({
        userId: req.user.id,
        title: 'Cancellation Request Sent',
        message: `Your cancellation request for booking #BK-${booking.id.toString().padStart(4, '0')} has been sent to our team. We will process it shortly.`,
        type: 'INFO',
        link: '/dashboard',
        bookingId: booking.id,
      });

      return res.json({
        message: 'Cancellation request sent to admin. Active bookings require admin approval.',
        cancellationType: 'PENDING_APPROVAL',
        bookingId: booking.id,
      });
    }

    // COMPLETED or already CANCELLED
    return res.status(400).json({ error: `Cannot cancel a booking with status: ${booking.status}` });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── Customer Reschedule Booking ───────────────────────────────────────────────
exports.rescheduleBooking = async (req, res) => {
  const { id } = req.params;
  const { startDate, endDate } = req.body;

  if (!startDate) return res.status(400).json({ error: 'startDate is required.' });

  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: { vehicle: true }
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Only the booking's customer (or admin/HR) can reschedule
    const isOwner   = booking.customerId === req.user.id;
    const isStaff   = ['ADMIN', 'HR'].includes(req.user.role);
    if (!isOwner && !isStaff) {
      return res.status(403).json({ error: 'You can only reschedule your own bookings.' });
    }

    // Only DRAFT bookings can be rescheduled
    if (booking.status !== 'DRAFT') {
      return res.status(400).json({ error: 'Only DRAFT bookings can be rescheduled. Contact support for active bookings.' });
    }

    // Recalculate totalRent based on new dates
    const newStart = new Date(startDate);
    const newEnd   = endDate ? new Date(endDate) : null;
    let newTotalRent = parseFloat(booking.totalRent || '0');

    if (booking.rentalBasis === 'DAILY' && newEnd) {
      const days = Math.max(1, Math.ceil((newEnd.getTime() - newStart.getTime()) / (1000 * 60 * 60 * 24)));
      const rate = parseFloat(booking.baseRate || '0');
      newTotalRent = (rate * days) + parseFloat(booking.securityDeposit || '0') + parseFloat(booking.otherLiabilities || '0');
    }

    const [updated] = await db.update(bookings)
      .set({
        startDate: newStart,
        endDate:   newEnd,
        totalRent: newTotalRent,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, parseInt(id)))
      .returning();

    // Notify customer
    await createNotification({
      userId: booking.customerId,
      title: 'Booking Rescheduled',
      message: `Your booking #BK-${booking.id.toString().padStart(4, '0')} has been rescheduled to ${newStart.toLocaleDateString('en-PK')}.`,
      type: 'SUCCESS',
      link: '/dashboard',
      bookingId: booking.id,
    });

    res.json({ message: 'Booking rescheduled successfully.', booking: updated, newTotalRent });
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

    // In-app notifications
    if (fullBooking.assignedDriver) {
      await createNotification({
        userId: fullBooking.assignedDriverId,
        title: 'New Trip Assigned',
        message: `You have been assigned to booking #BK-${fullBooking.id.toString().padStart(4, '0')} for ${fullBooking.vehicle?.plateNo}. Customer: ${fullBooking.customer?.name}.`,
        type: 'INFO',
        link: '/driver',
        bookingId: fullBooking.id,
      });
    }
    await createNotification({
      userId: fullBooking.customerId,
      title: 'Driver Assigned',
      message: `${fullBooking.assignedDriver?.name} has been assigned as your driver for booking #BK-${fullBooking.id.toString().padStart(4, '0')}.`,
      type: 'INFO',
      link: '/dashboard',
      bookingId: fullBooking.id,
    });

    res.json(fullBooking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ── Live Tracking (Phase 14) ──────────────────────────────────────────────────
exports.getBookingTracking = async (req, res) => {
  const { id } = req.params;
  try {
    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.id, parseInt(id)),
      with: {
        vehicle: true,
        customer: true,
        assignedDriver: {
          columns: { id: true, name: true, phone: true }
        }
      }
    });

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Access control
    if (req.user.role === 'CUSTOMER' && booking.customerId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    if (req.user.role === 'DRIVER' && booking.assignedDriverId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json({
      bookingId: booking.id,
      status: booking.status,
      tripStartedAt: booking.tripStartedAt || null,
      pickedUpAt: booking.pickedUpAt || null,
      driver: booking.assignedDriver || null,
      vehicle: booking.vehicle
        ? { plateNo: booking.vehicle.plateNo, make: booking.vehicle.make, model: booking.vehicle.model }
        : null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
