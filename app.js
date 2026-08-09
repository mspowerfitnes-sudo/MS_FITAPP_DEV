const STORAGE_KEY = 'ms-fitness-members';
const SESSION_KEY = 'ms-fitness-admin';
const PHONE_NUMBER = '919000000000'; // Replace with the gym's WhatsApp Business number before publishing.
const durationMap = { Monthly: 1, '3 Months': 3, '6 Months': 6, Yearly: 12 };

const registerModal = document.getElementById('registerModal');
const planSelect = document.getElementById('planSelect');
const dashboardTemplate = document.getElementById('dashboardTemplate');

function members() { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
function saveMembers(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function cleanPhone(phone) { return phone.replace(/\D/g, '').slice(-10); }
function formatDate(date) { return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date)); }
function addMonths(start, months) { const result = new Date(start); result.setMonth(result.getMonth() + months); return result.toISOString(); }
function toast(message) { const node = document.createElement('div'); node.className = 'toast'; node.textContent = message; document.body.append(node); requestAnimationFrame(() => node.classList.add('show')); setTimeout(() => { node.classList.remove('show'); setTimeout(() => node.remove(), 350); }, 3600); }
function openModal(modal) { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(node => { node.classList.remove('open'); node.setAttribute('aria-hidden', 'true'); }); document.body.style.overflow = ''; }

document.querySelectorAll('[data-open-register]').forEach(button => button.addEventListener('click', () => openModal(registerModal)));
document.querySelectorAll('[data-plan]').forEach(button => button.addEventListener('click', () => { planSelect.value = button.dataset.plan; openModal(registerModal); }));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', closeModals));
document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModals(); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModals(); });

document.getElementById('registrationForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const phone = cleanPhone(form.get('phone'));
  if (phone.length !== 10) return toast('Please enter a valid 10-digit WhatsApp number.');
  const records = members();
  const existing = records.find(member => member.phone === phone);
  if (existing) { closeModals(); toast(`${existing.name} is already a member. Please use renewal through the gym desk.`); return; }
  const startDate = new Date(`${form.get('joinedAt')}T12:00:00`).toISOString();
  const plan = form.get('plan');
  const member = { id: crypto.randomUUID(), name: form.get('name').trim(), phone, email: form.get('email').trim(), goal: form.get('goal'), joinedAt: startDate, history: [{ plan, startDate, endDate: addMonths(startDate, durationMap[plan]), status: 'Active' }] };
  records.push(member); saveMembers(records);
  const message = `Hi ${member.name}! Welcome to MS Fitness Gym, Rayachoti. Your ${plan} membership registration has been received. We will contact you shortly to complete activation.`;
  closeModals(); event.currentTarget.reset();
  toast('Registration saved. Opening WhatsApp confirmation…');
  window.open(`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

document.getElementById('customerJoiningDate').value = new Date().toISOString().slice(0, 10);
document.getElementById('year').textContent = new Date().getFullYear();
