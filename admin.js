const STORAGE_KEY = 'ms-fitness-members';
const SESSION_KEY = 'ms-fitness-admin';
const durationMap = { Monthly: 1, '3 Months': 3, '6 Months': 6, Yearly: 12 };

function members() { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
function saveMembers(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function currentMembership(member) { return member.history[member.history.length - 1]; }
function daysUntil(date) { return Math.ceil((new Date(date) - new Date()) / 86400000); }
function formatDate(date) { return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date)); }
function addMonths(start, months) { const result = new Date(start); result.setMonth(result.getMonth() + months); return result.toISOString(); }
function toast(message) { const node = document.getElementById('toast'); node.textContent = message; node.classList.add('show'); setTimeout(() => node.classList.remove('show'), 3300); }

function renderDashboard() {
  const data = members(); const active = data.filter(member => daysUntil(currentMembership(member).endDate) >= 0); const due = active.filter(member => daysUntil(currentMembership(member).endDate) <= 7);
  document.getElementById('activeCount').textContent = active.length;
  document.getElementById('dueCount').textContent = due.length;
  document.getElementById('totalCount').textContent = data.length;
  document.getElementById('todayDate').textContent = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date()).toUpperCase();
  const attention = document.getElementById('attention');
  if (due.length) { attention.className = 'attention show'; attention.innerHTML = `<b>RENEWAL ATTENTION</b> &nbsp; ${due.length} member${due.length === 1 ? '' : 's'} ${due.length === 1 ? 'has' : 'have'} a membership expiring within 7 days.`; } else attention.className = 'attention';
  renderTable('');
  document.getElementById('memberSearch').oninput = event => renderTable(event.target.value);
}
function renderTable(query) {
  const table = document.getElementById('memberTable'); const find = query.trim().toLowerCase(); const data = members().filter(member => member.name.toLowerCase().includes(find) || member.phone.includes(find)); table.replaceChildren();
  if (!data.length) { table.innerHTML = `<div class="empty-list">${query ? 'No matching members found.' : 'No registrations yet. New online registrations will appear here.'}</div>`; return; }
  data.sort((a, b) => new Date(currentMembership(a).endDate) - new Date(currentMembership(b).endDate)).forEach(member => {
    const current = currentMembership(member); const active = daysUntil(current.endDate) >= 0; const row = document.createElement('button'); row.className = 'member-row';
    row.innerHTML = `<span><b class="member-name">${member.name}</b><small>${member.phone}</small></span><span class="plan-tag">${current.plan}</span><span>${formatDate(current.endDate)}</span><span class="status ${active ? '' : 'expired'}">${active ? 'ACTIVE' : 'EXPIRED'}</span>`;
    row.addEventListener('click', () => { document.querySelectorAll('.member-row').forEach(item => item.classList.remove('selected')); row.classList.add('selected'); showProfile(member.id); }); table.append(row);
  });
}
function showProfile(memberId) {
  const member = members().find(item => item.id === memberId); if (!member) return; const current = currentMembership(member); const active = daysUntil(current.endDate) >= 0; const panel = document.getElementById('profilePanel');
  panel.innerHTML = `<p class="profile-kicker">MEMBER PROFILE</p><h2 class="profile-name">${member.name.split(' ').map((part, index) => index ? `<i>${part}</i>` : part).join(' ')}</h2><p class="profile-contact">${member.phone}${member.email ? `<br>${member.email}` : ''}<br>Member since ${formatDate(member.joinedAt)}</p><section class="current-plan"><small>CURRENT MEMBERSHIP · ${active ? 'ACTIVE' : 'EXPIRED'}</small><strong>${current.plan}</strong><span>Ends ${formatDate(current.endDate)}</span></section><h3>MEMBERSHIP HISTORY</h3><div>${member.history.slice().reverse().map(item => `<div class="history-item"><b>${item.plan}</b><span>${formatDate(item.startDate)}<br>to ${formatDate(item.endDate)}</span></div>`).join('')}</div><form class="renew-box" id="renewForm"><label>RENEW / ADD MEMBERSHIP<select name="plan"><option value="Monthly">Monthly · 1 month</option><option value="3 Months">3 Months</option><option value="6 Months">6 Months</option><option value="Yearly">Yearly · 12 months</option></select></label><button class="renew-button" type="submit">RENEW MEMBERSHIP →</button></form>`;
  document.getElementById('renewForm').addEventListener('submit', event => { event.preventDefault(); const plan = new FormData(event.currentTarget).get('plan'); const data = members(); const target = data.find(item => item.id === memberId); const recent = currentMembership(target); const start = new Date(recent.endDate) > new Date() ? recent.endDate : new Date().toISOString(); target.history.push({ plan, startDate: start, endDate: addMonths(start, durationMap[plan]), status: 'Active' }); saveMembers(data); toast(`${target.name}'s ${plan} membership is renewed.`); renderDashboard(); showProfile(memberId); });
}
function showApp() { const authenticated = sessionStorage.getItem(SESSION_KEY) === 'true'; document.getElementById('loginScreen').hidden = authenticated; document.getElementById('dashboard').hidden = !authenticated; if (authenticated) renderDashboard(); }
document.getElementById('loginForm').addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.currentTarget); if (form.get('email').trim().toLowerCase() === 'admin@msfitness.local' && form.get('password') === 'MSFitness@2026') { sessionStorage.setItem(SESSION_KEY, 'true'); showApp(); } else toast('Incorrect admin email or password.'); });
document.getElementById('logoutBtn').addEventListener('click', () => { sessionStorage.removeItem(SESSION_KEY); showApp(); });

const addMemberModal = document.getElementById('addMemberModal');
const adminJoiningDate = document.getElementById('adminJoiningDate');
document.querySelector('.dash-header').append(document.getElementById('addMemberBtn'));
function setJoiningDateToday() { adminJoiningDate.value = new Date().toISOString().slice(0, 10); }
function openAddMember() { setJoiningDateToday(); addMemberModal.hidden = false; document.querySelector('#addMemberForm input[name="name"]').focus(); }
function closeAddMember() { addMemberModal.hidden = true; }
document.getElementById('addMemberBtn').addEventListener('click', openAddMember);
document.getElementById('closeAddMember').addEventListener('click', closeAddMember);
addMemberModal.addEventListener('click', event => { if (event.target === addMemberModal) closeAddMember(); });
document.getElementById('addMemberForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget); const phone = form.get('phone').replace(/\D/g, '').slice(-10);
  if (phone.length !== 10) return toast('Enter a valid 10-digit WhatsApp number.');
  const data = members();
  if (data.some(member => member.phone === phone)) return toast('This mobile number is already registered. Use renewal for existing members.');
  const plan = form.get('plan'); const startDate = new Date(`${form.get('joinedAt')}T12:00:00`).toISOString();
  const member = { id: crypto.randomUUID(), name: form.get('name').trim(), phone, email: form.get('email').trim(), goal: form.get('goal'), joinedAt: startDate, history: [{ plan, startDate, endDate: addMonths(startDate, durationMap[plan]), status: 'Active' }] };
  data.push(member); saveMembers(data); event.currentTarget.reset(); closeAddMember(); renderDashboard(); showProfile(member.id); toast(`${member.name} was added to MS Fitness Gym.`);
});
showApp();
