const bcrypt = require('bcryptjs');
const db = require('../lib/db');
const { users } = require('../db/schema');
const { eq, inArray, desc } = require('drizzle-orm');

exports.getAllUsers = async (req, res) => {
  try {
    const data = await db.select().from(users).orderBy(desc(users.createdAt));
    res.json(data);
  } catch (error) {
    console.error('SERVER_ERROR [getAllUsers]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getEmployees = async (req, res) => {
  try {
    const data = await db.select()
      .from(users)
      .where(inArray(users.role, ['EMPLOYEE', 'HR', 'DRIVER', 'ADMIN']))
      .orderBy(desc(users.createdAt));
    res.json(data);
  } catch (error) {
    console.error('SERVER_ERROR [getEmployees]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getOwners = async (req, res) => {
  try {
    const data = await db.select()
      .from(users)
      .where(eq(users.role, 'OWNER'))
      .orderBy(desc(users.createdAt));
    res.json(data);
  } catch (error) {
    console.error('SERVER_ERROR [getOwners]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const data = await db.select()
      .from(users)
      .where(eq(users.role, 'CUSTOMER'))
      .orderBy(desc(users.createdAt));
    res.json(data);
  } catch (error) {
    console.error('SERVER_ERROR [getCustomers]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.createUser = async (req, res) => {
  let { name, email, password, role, cnic, phone, baseSalary, licenseNo, licenseExpiry } = req.body;
  
  // Normalize empty strings to null for unique columns
  email = email || null;
  licenseNo = licenseNo || null;

  try {
    const checks = [];
    if (email) checks.push(eq(users.email, email));
    if (cnic) checks.push(eq(users.cnic, cnic));
    if (licenseNo) checks.push(eq(users.licenseNo, licenseNo));

    if (checks.length > 0) {
      const existing = await db.query.users.findFirst({
        where: (u, { or }) => or(...checks)
      });

      if (existing) {
        let field = 'record';
        if (existing.email === email && email) field = 'Email';
        else if (existing.cnic === cnic && cnic) field = 'CNIC';
        else if (existing.licenseNo === licenseNo && licenseNo) field = 'License Number';
        
        return res.status(400).json({ 
          error: `Conflict detected: A ${existing.role} already exists with this ${field}.` 
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password || 'rentra123', 10);
    const [user] = await db.insert(users).values({ 
      name, 
      email, 
      password: hashedPassword,
      role: role || 'EMPLOYEE',
      cnic,
      phone,
      baseSalary: baseSalary ? parseFloat(baseSalary) : 0,
      licenseNo: licenseNo,
      licenseExpiry: licenseExpiry ? new Date(licenseExpiry) : null
    }).returning();
    
    res.json({ message: 'User created successfully', userId: user.id });
  } catch (error) {
    console.error('SERVER_ERROR [createUser]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, parseInt(id))
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    console.error('SERVER_ERROR [getUserById]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  let { name, email, role, cnic, phone, baseSalary, licenseNo, licenseExpiry, password } = req.body;
  
  // Normalize empty strings to null for unique columns
  email = email || null;
  licenseNo = licenseNo || null;

  try {
    // Build update payload — only hash password if provided
    const updateData = {
      name,
      email,
      role,
      cnic,
      phone,
      baseSalary: baseSalary ? parseFloat(baseSalary) : undefined,
      licenseNo,
      licenseExpiry: licenseExpiry ? new Date(licenseExpiry) : null,
      updatedAt: new Date(),
    };

    if (password && password.trim().length > 0) {
      updateData.password = await bcrypt.hash(password.trim(), 10);
    }

    const [user] = await db.update(users)
      .set(updateData)
      .where(eq(users.id, parseInt(id)))
      .returning();
    res.json(user);
  } catch (error) {
    console.error('SERVER_ERROR [updateUser]:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await db.delete(users).where(eq(users.id, parseInt(id)));
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('SERVER_ERROR [deleteUser]:', error);
    res.status(500).json({ error: error.message });
  }
};
