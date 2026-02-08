// server.js - HR Lite Backend with MongoDB Atlas

require('dotenv').config();

// Debug env
console.log('Loaded MONGODB_URI:', process.env.MONGODB_URI ? 'OK' : 'MISSING');
console.log('Loaded PORT:', process.env.PORT || 5001);

if (!process.env.MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is missing in environment variables!');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();

// ─── CORS CONFIG ────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    true,                                                 // localhost / local dev
    'https://*.vercel.app',                               // all Vercel domains (preview + production)
    'https://hrms-lite-full-stack-git-main-sakshi-kumaris-projects-a14a2aa4.vercel.app', // your exact preview
    'http://localhost:5173',                              // local Vite dev
    'http://127.0.0.1:5173'                               // local variant
  ],
  methods: ['GET', 'POST', 'DELETE', 'PUT', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 204,
  preflightContinue: false
}));

app.use(express.json());

// ─── MONGODB CONNECTION ────────────────────────────────────────────────
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

let db;

async function connectDB() {
  try {
    await client.connect();
    db = client.db('hrlite');
    console.log('✅ Connected to MongoDB Atlas!');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

connectDB();

// ─── HEALTH CHECK ──────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    dbConnected: !!db,
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ─── TEST ROUTES ───────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'HR Lite Backend is running!',
    status: 'ok',
    time: new Date().toISOString()
  });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working perfectly!' });
});

// ─── EMPLOYEE ROUTES ───────────────────────────────────────────────────
const getEmployeesCollection = () => db.collection('employees');

app.get('/api/employees', async (req, res) => {
  try {
    const employees = await getEmployeesCollection().find({}).toArray();
    res.json(employees);
  } catch (err) {
    console.error('GET /api/employees error:', err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

app.post('/api/employees', async (req, res) => {
  const { employee_id, full_name, email, department } = req.body;

  if (!employee_id || !full_name || !email) {
    return res.status(400).json({ error: 'Employee ID, Full Name and Email are required' });
  }

  try {
    const existing = await getEmployeesCollection().findOne({
      $or: [{ employee_id }, { email }]
    });

    if (existing) {
      return res.status(409).json({ error: 'Employee ID or email already exists' });
    }

    const newEmployee = {
      employee_id,
      full_name,
      email,
      department: department || null,
      createdAt: new Date()
    };

    const result = await getEmployeesCollection().insertOne(newEmployee);

    res.status(201).json({
      ...newEmployee,
      _id: result.insertedId
    });
  } catch (err) {
    console.error('POST /api/employees error:', err);
    res.status(500).json({ error: 'Failed to add employee' });
  }
});

app.delete('/api/employees/:employee_id', async (req, res) => {
  const { employee_id } = req.params;

  try {
    const result = await getEmployeesCollection().deleteOne({ employee_id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('DELETE /api/employees error:', err);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

// ─── ATTENDANCE ROUTES ─────────────────────────────────────────────────
const getAttendanceCollection = () => db.collection('attendance');

app.get('/api/attendance', async (req, res) => {
  try {
    const { employee_id } = req.query;
    const query = employee_id ? { employee_id } : {};
    const records = await getAttendanceCollection()
      .find(query)
      .sort({ date: -1 })
      .toArray();
    res.json(records);
  } catch (err) {
    console.error('GET /api/attendance error:', err);
    res.status(500).json({ error: 'Failed to load attendance records' });
  }
});

app.post('/api/attendance', async (req, res) => {
  const { employee_id, date, status } = req.body;

  if (!employee_id || !date || !status) {
    return res.status(400).json({ error: 'employee_id, date, and status required' });
  }

  if (!['Present', 'Absent'].includes(status)) {
    return res.status(400).json({ error: 'status must be "Present" or "Absent"' });
  }

  try {
    const existing = await getAttendanceCollection().findOne({ employee_id, date });

    if (existing) {
      await getAttendanceCollection().updateOne(
        { _id: existing._id },
        { $set: { status, updatedAt: new Date() } }
      );
      return res.json({ ...existing, status });
    }

    const newRecord = {
      employee_id,
      date,
      status,
      createdAt: new Date()
    };

    const result = await getAttendanceCollection().insertOne(newRecord);

    res.status(201).json({
      ...newRecord,
      _id: result.insertedId
    });
  } catch (err) {
    console.error('POST /api/attendance error:', err);
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
});

// ─── START SERVER ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;

// Explicitly bind to 0.0.0.0 for Railway/Render/cloud
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
  console.log(`Test root:    http://localhost:${PORT}/`);
  console.log(`Employees API: http://localhost:${PORT}/api/employees`);
  console.log(`Attendance API: http://localhost:${PORT}/api/attendance`);
});

// Graceful shutdown (important for Railway)
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');
  server.close(() => {
    console.log('Server closed');
    client.close().then(() => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});