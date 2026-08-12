import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import cron from 'node-cron';
import { Admin, Member } from './models.js';
import { createToken, requireAdmin } from './auth.js';
import { sendWhatsApp } from './whatsapp.js';

dotenv.config({ path: new URL('../.env', import.meta.url) });

const app = express();
const port = process.env.PORT || 5000;
const plans = { Monthly: 1, '3 Months': 3, '6 Months': 6, Yearly: 12 };
const paymentModes = ['UPI', 'Cash'];
let memoryMongo;
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }));
app.use(express.json());

const normalizePhone = (phone = '') => phone.replace(/\D/g, '').slice(-10);
const dateAtNoon = (value) => { const date = value ? new Date(value) : new Date(); return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12); };
const endDateFor = (startDate, plan) => { const end = new Date(startDate); end.setMonth(end.getMonth() + plans[plan]); return end; };
const activeMembership = (member) => member.membershipHistory.at(-1);
const serializeMember = (member) => ({ ...member.toObject(), currentMembership: activeMembership(member) });

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@msfitness.local';
  if (await Admin.exists({ email })) return;
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'MSFitness@2026', 12);
  await Admin.create({ name: 'MS Fitness Admin', email, passwordHash });
  console.log(`Seeded admin account: ${email}`);
}

async function createMember(payload, renewedBy) {
  const phone = normalizePhone(payload.phone);
  if (phone.length !== 10) throw Object.assign(new Error('Enter a valid 10-digit WhatsApp number.'), { status: 400 });
  if (!plans[payload.plan]) throw Object.assign(new Error('Choose a valid membership plan.'), { status: 400 });
  if (!paymentModes.includes(payload.paymentMode)) throw Object.assign(new Error('Choose UPI or Cash as the payment mode.'), { status: 400 });
  if (await Member.exists({ phone })) throw Object.assign(new Error('A member already exists with this WhatsApp number. Use renewal instead.'), { status: 409 });
  const joinedAt = dateAtNoon(payload.joinedAt || new Date());
  const personalTrainerSubscribed = payload.personalTrainerSubscribed === true || payload.personalTrainerSubscribed === 'true';
  const member = await Member.create({ name: payload.name?.trim(), phone, email: payload.email?.trim(), gender: payload.gender, goal: payload.goal, personalTrainerSubscribed, joinedAt, membershipHistory: [{ plan: payload.plan, startDate: joinedAt, endDate: endDateFor(joinedAt, payload.plan), paymentMode: payload.paymentMode, renewedBy }] });
  return member;
}

app.get('/api/health', (_, res) => res.json({ ok: true }));
app.post('/api/auth/login', async (req, res) => {
  const admin = await Admin.findOne({ email: req.body.email?.toLowerCase() });
  if (!admin || !(await bcrypt.compare(req.body.password || '', admin.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: createToken(admin), admin: { name: admin.name, email: admin.email } });
});
app.post('/api/public/memberships', async (req, res, next) => {
  try { const member = await createMember(req.body); await sendWhatsApp({ phone: member.phone, name: member.name, type: 'welcome' }); res.status(201).json({ member: serializeMember(member) }); } catch (error) { next(error); }
});
app.get('/api/members', requireAdmin, async (_, res) => { const members = await Member.find().sort({ joinedAt: 1 }); res.json({ members: members.map(serializeMember) }); });
app.get('/api/members/:id', requireAdmin, async (req, res) => { const member = await Member.findById(req.params.id); if (!member) return res.status(404).json({ message: 'Member not found.' }); res.json({ member: serializeMember(member) }); });
app.post('/api/members', requireAdmin, async (req, res, next) => { try { const member = await createMember(req.body, req.admin.sub); res.status(201).json({ member: serializeMember(member) }); } catch (error) { next(error); } });
app.put('/api/members/:id', requireAdmin, async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id); if (!member) return res.status(404).json({ message: 'Member not found.' });
    const phone = normalizePhone(req.body.phone); if (phone.length !== 10) throw Object.assign(new Error('Enter a valid 10-digit WhatsApp number.'), { status: 400 });
    const duplicate = await Member.exists({ phone, _id: { $ne: member._id } }); if (duplicate) throw Object.assign(new Error('Another member already has this WhatsApp number.'), { status: 409 });
    member.name = req.body.name?.trim(); member.phone = phone; member.email = req.body.email?.trim(); member.gender = req.body.gender; member.goal = req.body.goal; member.personalTrainerSubscribed = req.body.personalTrainerSubscribed === true || req.body.personalTrainerSubscribed === 'true'; member.joinedAt = dateAtNoon(req.body.joinedAt);
    const current = activeMembership(member); if (req.body.plan && plans[req.body.plan] && current) current.plan = req.body.plan;
    if (req.body.paymentMode && !paymentModes.includes(req.body.paymentMode)) throw Object.assign(new Error('Choose UPI or Cash as the payment mode.'), { status: 400 });
    if (req.body.paymentMode && current) current.paymentMode = req.body.paymentMode;
    await member.save(); res.json({ member: serializeMember(member) });
  } catch (error) { next(error); }
});
app.delete('/api/members/:id', requireAdmin, async (req, res) => {
  const member = await Member.findByIdAndDelete(req.params.id); if (!member) return res.status(404).json({ message: 'Member not found.' });
  res.status(204).end();
});
app.post('/api/members/:id/renewals', requireAdmin, async (req, res, next) => {
  try {
    if (!plans[req.body.plan]) throw Object.assign(new Error('Choose a valid membership plan.'), { status: 400 });
    if (!paymentModes.includes(req.body.paymentMode)) throw Object.assign(new Error('Choose UPI or Cash as the payment mode.'), { status: 400 });
    const member = await Member.findById(req.params.id); if (!member) return res.status(404).json({ message: 'Member not found.' });
    const latest = activeMembership(member); const startDate = latest?.endDate > new Date() ? latest.endDate : dateAtNoon(req.body.joinedAt || new Date());
    member.membershipHistory.push({ plan: req.body.plan, startDate, endDate: endDateFor(startDate, req.body.plan), paymentMode: req.body.paymentMode, renewedBy: req.admin.sub });
    await member.save(); res.json({ member: serializeMember(member) });
  } catch (error) { next(error); }
});
app.use((error, _, res, __) => { console.error(error); res.status(error.status || 500).json({ message: error.message || 'Something went wrong.' }); });

async function runReminders() {
  const today = new Date(); const inSevenDays = new Date(today); inSevenDays.setDate(today.getDate() + 7); inSevenDays.setHours(23, 59, 59, 999);
  const members = await Member.find({ 'membershipHistory.endDate': { $gte: today, $lte: inSevenDays } });
  for (const member of members) { const current = activeMembership(member); if (current?.endDate >= today && current.endDate <= inSevenDays) await sendWhatsApp({ phone: member.phone, name: member.name, type: 'expiry-reminder', expiryDate: current.endDate }); }
}

async function connectDatabase() {
  if (process.env.MONGODB_URI) return mongoose.connect(process.env.MONGODB_URI);
  memoryMongo = await MongoMemoryServer.create();
  console.warn('No MONGODB_URI set: using a temporary local MongoDB instance. Data resets when the API stops.');
  return mongoose.connect(memoryMongo.getUri('ms_fitness_gym'));
}

connectDatabase().then(async () => {
  await seedAdmin(); cron.schedule('0 9 * * *', () => runReminders().catch(console.error), { timezone: 'Asia/Kolkata' });
  app.listen(port, () => console.log(`MS Fitness API running at http://127.0.0.1:${port}`));
}).catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
process.on('SIGTERM', () => memoryMongo?.stop());
