const mongoose = require('mongoose');
const request = require('supertest');
const path = require('path');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'civicpulse-test-secret-key-2026';
process.env.JWT_EXPIRES_IN = '1h';

const app = require('../app');
const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

// Minimal valid 1x1 PNG buffer for upload testing
const VALID_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

let mongoServer;
let citizenToken;
let citizenUser;
let otherCitizenToken;
let adminToken;
let departmentId;
let createdComplaintId;

beforeAll(async () => {
  if (process.env.TEST_MONGODB_URI) {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
  } else {
    const candidateSystemBinaries = [
      process.env.MONGOMS_SYSTEM_BINARY,
      'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe',
      'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
      'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    ].filter(Boolean);

    const existingBinary = candidateSystemBinaries.find((p) => fs.existsSync(p));
    const options = existingBinary ? { binary: { systemBinary: existingBinary } } : {};
    mongoServer = await MongoMemoryServer.create(options);
    await mongoose.connect(mongoServer.getUri());
  }

  await Category.create({
    name: 'Road & Potholes',
    description: 'Damaged roads and potholes.',
    icon: 'Construction',
  });

  const dept = await Department.create({
    name: 'Roads & Infrastructure',
    description: 'Road repairs and maintenance.',
    contactEmail: 'roads@test.local',
  });
  departmentId = dept._id.toString();

  await User.create({
    name: 'Test Admin',
    email: 'admin@test.local',
    password: 'AdminPassword123!',
    role: 'admin',
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.local', password: 'AdminPassword123!' });
  adminToken = adminLogin.body.data.token;
}, 30000);

afterAll(async () => {
  // Clean up any test uploaded files created during the run
  const uploadsDir = path.resolve(__dirname, '..', 'uploads');
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir);
    files.forEach((file) => {
      if (file.startsWith('issue-')) {
        fs.unlinkSync(path.join(uploadsDir, file));
      }
    });
  }

  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('1. Authentication & Authorization', () => {
  test('registers a new citizen and ignores attempted role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Citizen',
      email: 'alice@test.local',
      password: 'Password123!',
      phone: '9876543210',
      role: 'admin', // Should be ignored
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('citizen');
    expect(res.body.data.user.password).toBeUndefined();

    citizenToken = res.body.data.token;
    citizenUser = res.body.data.user;
  });

  test('prevents duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Duplicate',
      email: 'alice@test.local',
      password: 'Password123!',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('logs in with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@test.local',
      password: 'Password123!',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('rejects login with invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@test.local',
      password: 'WrongPassword!',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('returns current user via /api/auth/me', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('alice@test.local');
  });

  test('blocks citizen from changing their own role via profile update', async () => {
    const res = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ name: 'Alice Updated', role: 'admin' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.name).toBe('Alice Updated');
    expect(res.body.data.user.role).toBe('citizen');
  });

  test('registers a second citizen for cross-user authorization checks', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob Citizen',
      email: 'bob@test.local',
      password: 'Password123!',
    });

    expect(res.statusCode).toBe(201);
    otherCitizenToken = res.body.data.token;
  });
});

describe('2. Complaint Submission & Image Upload Validation', () => {
  test('submits a valid complaint with PNG image and GeoJSON coordinates', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Deep pothole on Main Boulevard')
      .field('category', 'Road & Potholes')
      .field('description', 'There is a dangerous pothole blocking the left lane near the traffic signal.')
      .field('address', '120 Main Boulevard, Sector 9')
      .field('priority', 'High')
      .field('latitude', '28.6139')
      .field('longitude', '77.2090')
      .attach('image', VALID_PNG_BUFFER, {
        filename: 'pothole.png',
        contentType: 'image/png',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.complaintId).toMatch(/^CP-\d{4}-\d{4}$/);
    expect(res.body.data.status).toBe('Submitted');
    expect(res.body.data.image).toMatch(/^\/uploads\/issue-/);
    expect(res.body.data.location.coordinates).toEqual([77.209, 28.6139]);
    expect(res.body.data.statusHistory).toHaveLength(1);

    createdComplaintId = res.body.data._id;
  });

  test('rejects invalid file types during image upload', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Complaint with invalid attachment')
      .field('category', 'Road & Potholes')
      .field('description', 'Attempting to upload a text file instead of an image.')
      .field('address', '123 Test Street')
      .attach('image', Buffer.from('not an image'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Invalid file type/i);
  });

  test('rejects complaint with missing/short fields', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Hi')
      .field('category', '')
      .field('description', 'Too short')
      .field('address', 'A');

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('3. Listing, Filtering & Access Control', () => {
  test('citizen can list only their own complaints', async () => {
    const res = await request(app)
      .get('/api/complaints/my')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  test('blocks another citizen from viewing someone else’s complaint', async () => {
    const res = await request(app)
      .get(`/api/complaints/${createdComplaintId}`)
      .set('Authorization', `Bearer ${otherCitizenToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('blocks citizen from accessing admin complaint listing', async () => {
    const res = await request(app)
      .get('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('blocks unauthenticated user from protected routes', async () => {
    const res = await request(app).get('/api/complaints/my');
    expect(res.statusCode).toBe(401);
  });

  test('admin can list and filter all complaints', async () => {
    const res = await request(app)
      .get('/api/complaints?priority=High&category=Road%20%26%20Potholes')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]._id).toBe(createdComplaintId);
  });
});

describe('4. Admin Workflow: Assign, Status Updates & Notifications', () => {
  test('blocks citizen from assigning a department', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${createdComplaintId}/assign`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ departmentId });

    expect(res.statusCode).toBe(403);
  });

  test('admin assigns complaint to a department and transitions status to Assigned', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${createdComplaintId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId,
        assignedTo: 'Inspector Rao',
        note: 'Inspect before evening rush hour.',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('Assigned');
    expect(res.body.data.assignedDepartment._id).toBe(departmentId);
    expect(res.body.data.assignedTo).toBe('Inspector Rao');
    expect(res.body.data.statusHistory.length).toBe(2);
  });

  test('citizen cannot edit complaint once Assigned', async () => {
    const res = await request(app)
      .put(`/api/complaints/${createdComplaintId}`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Attempted late edit');

    expect(res.statusCode).toBe(400);
  });

  test('requires rejection reason when marking complaint as Rejected', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${createdComplaintId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Rejected' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/reason is required/i);
  });

  test('admin updates status to Resolved and sends notification to citizen', async () => {
    const res = await request(app)
      .patch(`/api/complaints/${createdComplaintId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Resolved',
        description: 'Pothole filled with hot-mix asphalt and compacted.',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('Resolved');
    expect(res.body.data.statusHistory.length).toBe(3);

    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(notifRes.statusCode).toBe(200);
    expect(notifRes.body.data.notifications.length).toBeGreaterThanOrEqual(2);
    expect(notifRes.body.data.unreadCount).toBeGreaterThanOrEqual(2);

    const firstId = notifRes.body.data.notifications[0]._id;
    const readRes = await request(app)
      .patch(`/api/notifications/${firstId}/read`)
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(readRes.statusCode).toBe(200);
    expect(readRes.body.data.isRead).toBe(true);
  });
});

describe('5. Dashboard Analytics & Departments CRUD', () => {
  test('returns real citizen dashboard stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/citizen')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.stats.total).toBe(1);
    expect(res.body.data.stats.resolved).toBe(1);
  });

  test('blocks citizen from viewing admin dashboard', async () => {
    const res = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.statusCode).toBe(403);
  });

  test('returns real admin dashboard stats & chart series', async () => {
    const res = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.stats.total).toBe(1);
    expect(res.body.data.stats.resolved).toBe(1);
    expect(res.body.data.charts.byCategory).toHaveLength(1);
    expect(res.body.data.charts.monthlyTrend).toHaveLength(6);
    expect(res.body.data.recentActivity.length).toBeGreaterThanOrEqual(3);
  });

  test('returns real public stats for landing page', async () => {
    const res = await request(app).get('/api/public/stats');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalComplaints).toBe(1);
    expect(res.body.data.resolvedComplaints).toBe(1);
    expect(res.body.data.activeDepartments).toBe(1);
  });

  test('blocks citizen from creating department; admin can create & delete', async () => {
    const forbidden = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ name: 'Unauthorized Dept', contactEmail: 'no@test.local' });
    expect(forbidden.statusCode).toBe(403);

    const created = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Parks & Gardens',
        contactEmail: 'parks@test.local',
        description: 'Maintains public parks.',
      });
    expect(created.statusCode).toBe(201);

    const deleted = await request(app)
      .delete(`/api/departments/${created.body.data._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.statusCode).toBe(200);
  });
});
