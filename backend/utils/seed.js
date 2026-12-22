require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { DEFAULT_CATEGORIES, DEFAULT_DEPARTMENTS } = require('../config/constants');

const seedDatabase = async () => {
  await connectDB();

  console.log('Seeding default categories...');
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne({ name: cat.name }, { $setOnInsert: cat }, { upsert: true });
  }

  console.log('Seeding default departments...');
  for (const dept of DEFAULT_DEPARTMENTS) {
    await Department.updateOne({ name: dept.name }, { $setOnInsert: dept }, { upsert: true });
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@civicpulse.local').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const citizenEmail = (process.env.SEED_CITIZEN_EMAIL || 'citizen@civicpulse.local').toLowerCase();
  const citizenPassword = process.env.SEED_CITIZEN_PASSWORD;

  if (!adminPassword || !citizenPassword) {
    console.log(
      'Skipping sample user seeding because SEED_ADMIN_PASSWORD / SEED_CITIZEN_PASSWORD are not set in .env.'
    );
    await mongoose.disconnect();
    return;
  }

  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = await User.create({
      name: process.env.SEED_ADMIN_NAME || 'CivicPulse Admin',
      email: adminEmail,
      password: adminPassword,
      phone: '+91 9000000001',
      address: 'Municipal Corporation HQ, City Center',
      role: 'admin',
    });
    console.log(`Created admin user: ${adminEmail}`);
  }

  let citizenUser = await User.findOne({ email: citizenEmail });
  if (!citizenUser) {
    citizenUser = await User.create({
      name: process.env.SEED_CITIZEN_NAME || 'Demo Citizen',
      email: citizenEmail,
      password: citizenPassword,
      phone: '+91 9000000002',
      address: '42 Park Avenue, Sector 7',
      role: 'citizen',
    });
    console.log(`Created citizen user: ${citizenEmail}`);
  }

  const existingComplaints = await Complaint.countDocuments();
  if (existingComplaints === 0) {
    const roadsDept = await Department.findOne({ name: 'Roads & Infrastructure' });
    const waterDept = await Department.findOne({ name: 'Water Supply & Leakage' });
    const lightDept = await Department.findOne({ name: 'Electrical & Street Lighting' });
    const sanitationDept = await Department.findOne({ name: 'Sanitation & Waste Management' });
    const drainageDept = await Department.findOne({ name: 'Drainage & Sewerage' });

    const now = new Date();
    const monthsAgo = (m, d = 10) => new Date(now.getFullYear(), now.getMonth() - m, d, 10, 30);

    const sampleComplaints = [
      {
        complaintId: `CP-${now.getFullYear()}-0001`,
        title: 'Large pothole near Central Metro Exit B',
        description:
          'Deep pothole across the right lane causing traffic slowdowns and posing a hazard to two-wheelers during evening rush hour.',
        category: 'Road & Potholes',
        address: 'Central Metro Station Road, Exit B, Sector 4',
        location: { type: 'Point', coordinates: [77.209, 28.6139] },
        citizen: citizenUser._id,
        assignedDepartment: roadsDept?._id || null,
        assignedTo: 'Rajesh Sharma',
        priority: 'High',
        status: 'In Progress',
        createdAt: monthsAgo(1, 8),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: monthsAgo(1, 8),
          },
          {
            status: 'Under Review',
            updatedBy: adminUser._id,
            description: 'Verified location photos and marked high priority.',
            timestamp: monthsAgo(1, 9),
          },
          {
            status: 'Assigned',
            updatedBy: adminUser._id,
            description: 'Assigned to Roads & Infrastructure (Staff: Rajesh Sharma).',
            timestamp: monthsAgo(1, 10),
          },
          {
            status: 'In Progress',
            updatedBy: adminUser._id,
            description: 'Repair crew scheduled with hot-mix asphalt patching.',
            timestamp: monthsAgo(0, 2),
          },
        ],
      },
      {
        complaintId: `CP-${now.getFullYear()}-0002`,
        title: 'Continuous water pipeline leakage at Elm Street',
        description:
          'Potable water has been leaking from an underground joint for two days, flooding the pedestrian footpath.',
        category: 'Water Leakage',
        address: '18 Elm Street, Near Community Library',
        location: { type: 'Point', coordinates: [77.2167, 28.628] },
        citizen: citizenUser._id,
        assignedDepartment: waterDept?._id || null,
        assignedTo: 'Anita Verma',
        priority: 'Urgent',
        status: 'Resolved',
        createdAt: monthsAgo(2, 12),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: monthsAgo(2, 12),
          },
          {
            status: 'Assigned',
            updatedBy: adminUser._id,
            description: 'Assigned to Water Supply & Leakage.',
            timestamp: monthsAgo(2, 13),
          },
          {
            status: 'Resolved',
            updatedBy: adminUser._id,
            description: 'Cracked joint replaced and pressure tested.',
            timestamp: monthsAgo(2, 15),
          },
        ],
      },
      {
        complaintId: `CP-${now.getFullYear()}-0003`,
        title: 'Four streetlights non-functional on Green Park Lane',
        description:
          'Consecutive poles 14 through 17 have been completely dark after sunset, making the lane unsafe for pedestrians.',
        category: 'Streetlights',
        address: 'Green Park Lane, Block C',
        location: { type: 'Point', coordinates: [77.204, 28.606] },
        citizen: citizenUser._id,
        assignedDepartment: lightDept?._id || null,
        assignedTo: 'Vikram Patel',
        priority: 'Medium',
        status: 'Assigned',
        createdAt: monthsAgo(0, 3),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: monthsAgo(0, 3),
          },
          {
            status: 'Assigned',
            updatedBy: adminUser._id,
            description: 'Assigned to Electrical & Street Lighting (Staff: Vikram Patel).',
            timestamp: monthsAgo(0, 4),
          },
        ],
      },
      {
        complaintId: `CP-${now.getFullYear()}-0004`,
        title: 'Overflowing garbage bins outside Sunrise Market',
        description:
          'Waste has not been cleared for three days behind the market gate, attracting stray animals and creating strong odor.',
        category: 'Garbage & Sanitation',
        address: 'Sunrise Market Back Gate, Sector 12',
        citizen: citizenUser._id,
        assignedDepartment: sanitationDept?._id || null,
        priority: 'Medium',
        status: 'Resolved',
        createdAt: monthsAgo(3, 18),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: monthsAgo(3, 18),
          },
          {
            status: 'Resolved',
            updatedBy: adminUser._id,
            description: 'Cleared waste and replaced damaged bin lid.',
            timestamp: monthsAgo(3, 20),
          },
        ],
      },
      {
        complaintId: `CP-${now.getFullYear()}-0005`,
        title: 'Blocked storm drain causing waterlogging',
        description:
          'Heavy silt and plastic debris have completely clogged the roadside storm drain outside Oakwood Apartments.',
        category: 'Drainage & Sewage',
        address: 'Oakwood Apartments Main Gate, Ward 9',
        citizen: citizenUser._id,
        assignedDepartment: drainageDept?._id || null,
        priority: 'High',
        status: 'Under Review',
        createdAt: monthsAgo(0, 5),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: monthsAgo(0, 5),
          },
          {
            status: 'Under Review',
            updatedBy: adminUser._id,
            description: 'Drainage inspector reviewing site priority.',
            timestamp: monthsAgo(0, 6),
          },
        ],
      },
      {
        complaintId: `CP-${now.getFullYear()}-0006`,
        title: 'Damaged park bench near children play zone',
        description:
          'One wooden bench has broken slats with exposed bolts near the west entrance of Riverside Park.',
        category: 'Public Property Damage',
        address: 'Riverside Park, West Entrance',
        citizen: citizenUser._id,
        priority: 'Low',
        status: 'Submitted',
        createdAt: new Date(),
        statusHistory: [
          {
            status: 'Submitted',
            updatedBy: citizenUser._id,
            description: 'Complaint submitted by citizen.',
            timestamp: new Date(),
          },
        ],
      },
    ];

    const created = await Complaint.insertMany(sampleComplaints);

    await Notification.create({
      recipient: citizenUser._id,
      complaint: created[0]._id,
      title: 'Complaint In Progress',
      message: `Your complaint ${created[0].complaintId} is now in progress. Repair crew scheduled with hot-mix asphalt patching.`,
      isRead: false,
    });

    console.log(`Seeded ${created.length} sample complaints.`);
  }

  console.log('Database seeding completed successfully.');
  await mongoose.disconnect();
};

seedDatabase().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
