const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../lib/db');
const { users } = require('../db/schema');
const { eq } = require('drizzle-orm');
const JWT_SECRET = process.env.JWT_SECRET || 'Rentra_Secure_Secret_2026_Fleet';

exports.register = async (req, res) => {
  const { name, email, password, role, cnic, phone } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({ 
      name, 
      email, 
      password: hashedPassword, 
      role: role || 'CUSTOMER', 
      cnic, 
      phone 
    }).returning();
    
    res.json({ message: 'User created successfully', userId: user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await db.query.users.findFirst({ 
      where: eq(users.email, email) 
    });

    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
    
    res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
};

exports.me = (req, res) => {
  res.json(req.user);
};

// ── Update own profile (any authenticated user) ───────────────────────────
exports.updateProfile = async (req, res) => {
  const { name, email, phone, cnic, password, currentPassword } = req.body;
  const userId = req.user.id;
  try {
    const existing = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!existing) return res.status(404).json({ error: 'User not found.' });

    const updateData = {};

    if (name  && name.trim())  updateData.name  = name.trim();
    if (phone && phone.trim()) updateData.phone = phone.trim();
    if (cnic  && cnic.trim())  updateData.cnic  = cnic.trim();

    // Email change — check uniqueness
    if (email && email.trim() !== existing.email) {
      const clash = await db.query.users.findFirst({ where: eq(users.email, email.trim()) });
      if (clash) return res.status(400).json({ error: 'This email is already in use.' });
      updateData.email = email.trim();
    }

    // Password change — verify current first
    if (password && password.length >= 8) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set a new password.' });
      }
      const valid = await bcrypt.compare(currentPassword, existing.password);
      if (!valid) return res.status(400).json({ error: 'Current password is incorrect.' });
      updateData.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No changes to save.' });
    }

    updateData.updatedAt = new Date();

    const [updated] = await db.update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    // Return updated user (without password)
    const { password: _pw, ...safeUser } = updated;
    res.json({ message: 'Profile updated successfully.', user: safeUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
