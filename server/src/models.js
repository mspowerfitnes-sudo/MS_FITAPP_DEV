import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema({
  plan: { type: String, enum: ['Monthly', '3 Months', '6 Months', 'Yearly'], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  paymentMode: { type: String, enum: ['UPI', 'Cash'], required: true, default: 'Cash' },
  status: { type: String, default: 'Active' },
  renewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
}, { _id: true });

const memberSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true },
  phone: { type: String, trim: true, required: true, unique: true, index: true },
  email: { type: String, trim: true, lowercase: true, default: '' },
  gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'], default: 'Prefer not to say' },
  goal: { type: String, default: 'General fitness' },
  personalTrainerSubscribed: { type: Boolean, default: false },
  joinedAt: { type: Date, required: true },
  membershipHistory: { type: [membershipSchema], default: [] }
}, { timestamps: true });

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, unique: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

export const Member = mongoose.model('Member', memberSchema);
export const Admin = mongoose.model('Admin', adminSchema);
