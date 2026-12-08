require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Orthopedics',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Joshi',
    specialization: 'Neurology',
    consultationFee: 1200,
    isAvailable: false,
  },
];

async function seedDatabase() {
  await connectDB();

  for (const docData of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: docData.name },
      { $setOnInsert: docData },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log('[SEED] Doctors seeded (at least 3 doctors, 1 unavailable).');

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('[SEED] Doctor account created: doctor@medislot.com / Doctor@123');
  }

  const patientEmail = 'patient@medislot.com';
  const existingPatientUser = await User.findOne({ email: patientEmail });
  if (!existingPatientUser) {
    const hashedPassword = await bcrypt.hash('Patient@123', 10);
    await User.create({
      name: 'Karan Patel',
      email: patientEmail,
      password: hashedPassword,
      phone: '9123456789',
      role: 'patient',
    });
    console.log('[SEED] Patient account created: patient@medislot.com / Patient@123');
  }

  await mongoose.disconnect();
  console.log('[SEED] Done.');
}

seedDatabase().catch(async (err) => {
  console.error('[SEED] Failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
