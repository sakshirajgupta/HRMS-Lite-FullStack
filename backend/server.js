// server.js - HR Lite Backend with MongoDB Atlas

// 1. Load environment variables FIRST
require('dotenv').config();

// Debug: Confirm .env is loaded
console.log('Loaded MONGODB_URI:', process.env.MONGODB_URI || 'NOT FOUND');
console.log('Loaded PORT:', process.env.PORT || 'Not set (default 5001)');

if (!process.env.MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is missing in .env file!');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], // allow frontend
  methods: ['GET', 'POST', 'DELETE', 'PUT', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json());

// MongoDB connection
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

// ─── EMPLOYEE API ROUTES ───────────────────────────────────────────────
const getEmployeesCollection = () => db.collection('employees');

// GET all employees
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await getEmployeesCollection().find({}).toArray();
    res.json(employees);
  } catch (err) {
    console.error('GET /api/employees error:', err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// POST - Add new employee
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

// DELETE employee by employee_id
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

// ─── ATTENDANCE API ROUTES ─────────────────────────────────────────────
const getAttendanceCollection = () => db.collection('attendance');

// GET attendance (all or filtered by employee_id)
app.get('/api/attendance', async (req, res) => {
  try {
    const { employee_id } = req.query;
    const query = employee_id ? { employee_id } : {};
    const records = await getAttendanceCollection()
      .find(query)
      .sort({ date: -1 }) // newest first
      .toArray();
    res.json(records);
  } catch (err) {
    console.error('GET /api/attendance error:', err);
    res.status(500).json({ error: 'Failed to load attendance records' });
  }
});

// POST - Mark or update attendance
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
      // Update existing record
      await getAttendanceCollection().updateOne(
        { _id: existing._id },
        { $set: { status, updatedAt: new Date() } }
      );
      return res.json({ ...existing, status });
    }

    // Create new record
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
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`Test root:    http://localhost:${PORT}/`);
  console.log(`Employees API: http://localhost:${PORT}/api/employees`);
  console.log(`Attendance API: http://localhost:${PORT}/api/attendance`);
});