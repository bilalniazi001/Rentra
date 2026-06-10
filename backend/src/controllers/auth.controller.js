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
