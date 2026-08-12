import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './nav.css';
import './crud.css';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';
const plans = ['Monthly', '3 Months', '6 Months', 'Yearly'];
const paymentModes = ['UPI', 'Cash'];
const goals = ['General fitness', 'Weight loss', 'Muscle gain', 'Strength training'];
const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];
const today = () => new Date().toISOString().slice(0, 10);
const formatDate = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));

async function callApi(path, options = {}, token) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  const body = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'Something went wrong.');
  return body;
}

function Brand() { return <a className="brand" href="/"><b>MS</b><span>FITNESS <em>GYM</em></span></a>; }
function Notice({ message }) { return message ? <div className="notice">{message}</div> : null; }

function MemberForm({ initial = {}, onSave, busy, submitLabel }) {
  const [data, setData] = useState({ name: '', phone: '', email: '', gender: 'Prefer not to say', goal: goals[0], personalTrainerSubscribed: false, plan: plans[0], paymentMode: paymentModes[0], joinedAt: today(), ...initial });
  const update = (event) => setData({ ...data, [event.target.name]: event.target.value });
  const updateTrainerSubscription = (event) => setData({ ...data, personalTrainerSubscribed: event.target.value === 'true' });
  return <form className="member-form" onSubmit={(event) => { event.preventDefault(); onSave(data); }}>
    <div className="form-grid">
      <label>FULL NAME<input required name="name" value={data.name} onChange={update} placeholder="Customer full name" /></label>
      <label>WHATSAPP NUMBER<input required name="phone" value={data.phone} onChange={update} inputMode="numeric" placeholder="10-digit number" /></label>
      <label>EMAIL <small>(optional)</small><input name="email" type="email" value={data.email} onChange={update} placeholder="you@example.com" /></label>
      <label>GENDER<select required name="gender" value={data.gender} onChange={update}>{genders.map((gender) => <option key={gender}>{gender}</option>)}</select></label>
      <label>PERSONAL TRAINER?<select name="personalTrainerSubscribed" value={String(Boolean(data.personalTrainerSubscribed))} onChange={updateTrainerSubscription}><option value="false">No</option><option value="true">Yes</option></select></label>
      <label>MEMBERSHIP<select required name="plan" value={data.plan} onChange={update}>{plans.map((plan) => <option key={plan}>{plan}</option>)}</select></label>
      <label>PAYMENT MODE<select required name="paymentMode" value={data.paymentMode} onChange={update}>{paymentModes.map((paymentMode) => <option key={paymentMode}>{paymentMode}</option>)}</select></label>
      <label>DATE OF JOINING<input required name="joinedAt" type="date" value={data.joinedAt} onChange={update} /></label>
      <label className="full-field">FITNESS GOAL<select name="goal" value={data.goal} onChange={update}>{goals.map((goal) => <option key={goal}>{goal}</option>)}</select></label>
    </div>
    <button className="primary" disabled={busy}>{busy ? 'PLEASE WAIT…' : <>{submitLabel} <span>→</span></>}</button>
  </form>;
}

function CustomerSite() {
  const [open, setOpen] = useState(false); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false);
  const register = async (data) => {
    setBusy(true);
    try { await callApi('/public/memberships', { method: 'POST', body: JSON.stringify(data) }); setOpen(false); setNotice('Your membership registration has been received. A WhatsApp confirmation is being prepared.'); }
    catch (error) { setNotice(error.message); } finally { setBusy(false); }
  };
  return <>
    <header className="site-header"><Brand /><nav><a href="#programs">Programs</a><a href="#plans">Membership</a><a href="#about">About</a><a href="/admin">Admin Dashboard</a></nav><button className="nav-cta" onClick={() => setOpen(true)}>JOIN NOW ↗</button></header>
    <main>
      <section className="hero"><div className="hero-shade" /><div className="hero-copy"><p className="eyebrow">RAYACHOTI’S TRAINING DESTINATION</p><h1>BUILD YOUR<br /><i>BEST</i> SELF.</h1><p>Your goals deserve more than a routine. Train with purpose, expert guidance, and a community that shows up.</p><button className="primary" onClick={() => setOpen(true)}>START YOUR JOURNEY <span>→</span></button></div><div className="hero-stats"><div><b>06<span>+</span></b><small>TRAINING ZONES</small></div><div><b>01<span>:</span>01</b><small>COACHING SUPPORT</small></div><div><b>365</b><small>DAYS OF PROGRESS</small></div></div></section>
      <section className="light-section" id="about"><p className="section-number">01 &nbsp; WHY MS FITNESS</p><div className="two-col"><h2>MORE THAN A GYM.<br /><i>A PLACE TO EVOLVE.</i></h2><p>Whether you are stepping into the gym for the first time or chasing your next personal best, MS Fitness gives you the space, structure, and support to move forward.</p></div><div className="feature-grid"><article><span>01</span><h3>STRENGTH<br />TRAINING</h3><p>Purpose-built equipment for every level of lifter.</p></article><article><span>02</span><h3>PERSONAL<br />COACHING</h3><p>Guidance that keeps your training intentional.</p></article><article><span>03</span><h3>CARDIO &<br />CONDITIONING</h3><p>Build endurance, confidence, and momentum.</p></article></div></section>
      <section className="dark-section" id="programs"><p className="section-number">02 &nbsp; WHAT WE OFFER</p><div className="two-col"><h2>TRAINING THAT<br /><i>MEETS YOU WHERE</i><br />YOU ARE.</h2><p>A complete gym floor, focused coaching, and room to make your own progress.</p></div><div className="program-list">{['Gym Floor', 'Personal Training', 'Body Transformation', 'Fitness Coaching'].map((item, index) => <div key={item}><span>0{index + 1}</span><h3>{item}</h3><p>{['Strength, cardio, and functional training equipment.', 'Custom plans with a coach in your corner.', 'Build sustainable habits and measurable results.', 'Focused support to keep you moving forward.'][index]}</p><b>↗</b></div>)}</div></section>
      <section className="plans-section" id="plans"><p className="section-number">03 &nbsp; MEMBERSHIP PLANS</p><div className="two-col"><h2>PICK YOUR<br /><i>PACE.</i></h2><p>Every plan gives you full gym access. Choose the commitment that fits your goals.</p></div><div className="plan-grid">{plans.map((plan, index) => <article className={index === 1 ? 'featured' : ''} key={plan}><small>{index === 1 ? 'MOST POPULAR' : plan.toUpperCase()}</small><h3>{[1, 3, 6, 12][index]} <span>MONTH{index ? 'S' : ''}</span></h3><p>Full gym access<br />Fitness assessment<br />Training guidance</p><button onClick={() => setOpen(true)}>CHOOSE {plan.toUpperCase()} →</button></article>)}</div></section>
      <section className="final-cta"><div><p className="eyebrow">START TODAY</p><h2>READY TO<br /><i>SHOW UP?</i></h2></div><button className="dark-button" onClick={() => setOpen(true)}>JOIN MS FITNESS →</button></section>
    </main>
    <footer><Brand /><span>RAYACHOTI, ANDHRA PRADESH</span><a href="/admin">ADMIN DASHBOARD ↗</a></footer>
    <Notice message={notice} />
    {open && <Modal title={<>START YOUR<br /><i>MEMBERSHIP.</i></>} onClose={() => setOpen(false)}><p>Already a member? Your WhatsApp number is checked before registration.</p><MemberForm onSave={register} busy={busy} submitLabel="CONTINUE TO WHATSAPP" /></Modal>}
  </>;
}

function Modal({ title, onClose, children }) { return <div className="overlay"><section className="modal"><button className="close" onClick={onClose}>×</button><p className="eyebrow">MS FITNESS GYM</p><h2>{title}</h2>{children}</section></div>; }
function Metric({ label, value, hint, red }) { return <article><span className={red ? 'metric-icon red' : 'metric-icon'}>◉</span><p>{label}</p><b>{value}</b><small>{hint}</small></article>; }

function AnalyticsPanel({ members }) {
  const active = members.filter((member) => new Date(member.currentMembership?.endDate) >= new Date());
  const joinedThisMonth = members.filter((member) => String(member.joinedAt).slice(0, 7) === today().slice(0, 7));
  const trainerCount = members.filter((member) => member.personalTrainerSubscribed).length;
  const planCounts = plans.map((plan) => ({ plan, count: members.filter((member) => member.currentMembership?.plan === plan).length }));
  const genderCounts = genders.map((gender) => ({ gender, count: members.filter((member) => (member.gender || 'Prefer not to say') === gender).length })).filter((item) => item.count);
  const monthCounts = Object.entries(members.reduce((counts, member) => { const key = String(member.joinedAt).slice(0, 7); counts[key] = (counts[key] || 0) + 1; return counts; }, {})).sort(([a], [b]) => a.localeCompare(b)).slice(-6);
  const highestMonthCount = Math.max(...monthCounts.map(([, count]) => count), 1);
  const formatMonth = (month) => new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' }).format(new Date(month + '-01T12:00:00'));

  return <section className="analytics-page">
    <header className="analytics-head"><div><p>MS FITNESS GYM · MEMBER INSIGHTS</p><h1>GYM <i>ANALYTICS.</i></h1></div><span>Live member data</span></header>
    <section className="metrics analytics-metrics"><Metric label="TOTAL MEMBERS" value={members.length} hint="registered with MS Fitness" /><Metric label="ACTIVE MEMBERS" value={active.length} hint="with a current plan" /><Metric label="NEW THIS MONTH" value={joinedThisMonth.length} hint="joined this calendar month" red /><Metric label="PT SUBSCRIBERS" value={trainerCount} hint={members.length ? Math.round((trainerCount / members.length) * 100) + '% of all members' : 'no members yet'} /></section>
    <section className="analytics-grid">
      <article className="analysis-card"><p>MEMBERSHIP MIX</p><h2>PLAN <i>BREAKDOWN</i></h2><div className="analysis-list">{planCounts.map((item) => <div key={item.plan}><span>{item.plan}</span><b>{item.count}</b></div>)}</div></article>
      <article className="analysis-card"><p>PERSONAL TRAINING</p><h2>PT <i>UPTAKE</i></h2><div className="pt-summary"><b>{trainerCount}</b><span>subscribed</span></div><div className="split-bar"><i style={{ width: members.length ? (trainerCount / members.length) * 100 + '%' : '0%' }} /></div><div className="split-labels"><span>SUBSCRIBED <b>{trainerCount}</b></span><span>NOT SUBSCRIBED <b>{members.length - trainerCount}</b></span></div></article>
      <article className="analysis-card trend-card"><p>MEMBER GROWTH</p><h2>RECENT <i>JOINS</i></h2>{monthCounts.length ? <div className="join-trend">{monthCounts.map(([month, count]) => <div key={month}><span>{formatMonth(month)}</span><div><i style={{ width: (count / highestMonthCount) * 100 + '%' }} /></div><b>{count}</b></div>)}</div> : <p className="analysis-empty">Add members to see monthly join trends.</p>}</article>
      <article className="analysis-card"><p>MEMBER PROFILE</p><h2>GENDER <i>MIX</i></h2><div className="analysis-list">{genderCounts.length ? genderCounts.map((item) => <div key={item.gender}><span>{item.gender}</span><b>{item.count}</b></div>) : <p className="analysis-empty">No profile data yet.</p>}</div></article>
    </section>
  </section>;
}

function AdminSite() {
  const [token, setToken] = useState(localStorage.getItem('ms-admin-token'));
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState(null);
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [view, setView] = useState('members');
  const [busy, setBusy] = useState(false);
  const load = async (selectedId = selected?._id) => {
    try { const result = await callApi('/members', {}, token); setMembers(result.members); setSelected(selectedId ? result.members.find((member) => member._id === selectedId) || null : null); }
    catch (error) { setNotice(error.message); if (error.message.includes('session')) { localStorage.removeItem('ms-admin-token'); setToken(null); } }
  };
  useEffect(() => { if (token) load(); }, [token]);
  const login = async (event) => { event.preventDefault(); setBusy(true); try { const result = await callApi('/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) }); localStorage.setItem('ms-admin-token', result.token); setToken(result.token); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  const create = async (data) => { setBusy(true); try { const result = await callApi('/members', { method: 'POST', body: JSON.stringify(data) }, token); setMode(null); setNotice(result.member.name + ' was added successfully.'); await load(result.member._id); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  const update = async (data) => { setBusy(true); try { const result = await callApi('/members/' + mode._id, { method: 'PUT', body: JSON.stringify(data) }, token); setMode(null); setNotice(result.member.name + "'s details were updated."); await load(result.member._id); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  const remove = async () => { if (!selected || !window.confirm('Delete ' + selected.name + '? This cannot be undone.')) return; setBusy(true); try { await callApi('/members/' + selected._id, { method: 'DELETE' }, token); setSelected(null); setNotice(selected.name + ' was deleted.'); await load(); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  const renew = async (event) => { event.preventDefault(); setBusy(true); try { const renewalData = new FormData(event.currentTarget); const plan = renewalData.get('plan'); const paymentMode = renewalData.get('paymentMode'); const result = await callApi('/members/' + selected._id + '/renewals', { method: 'POST', body: JSON.stringify({ plan, paymentMode, joinedAt: today() }) }, token); setNotice(selected.name + "'s membership has been renewed."); await load(result.member._id); } catch (error) { setNotice(error.message); } finally { setBusy(false); } };
  if (!token) return <section className="admin-login"><Brand /><div className="login-card"><p>SECURE STAFF AREA</p><h1>MEMBER<br /><i>COMMAND</i><br />CENTRE.</h1><form onSubmit={login}><label>ADMIN EMAIL<input required name="email" type="email" defaultValue="admin@msfitness.local" /></label><label>PASSWORD<input required name="password" type="password" placeholder="Enter your password" /></label><button className="primary" disabled={busy}>OPEN DASHBOARD <span>→</span></button></form><small>Use the credentials configured in the server .env file.</small></div><Notice message={notice} /></section>;
  const monthMembers = monthFilter ? members.filter((member) => String(member.joinedAt).slice(0, 7) === monthFilter) : members;
  const results = monthMembers.filter((member) => (member.name + ' ' + member.phone).toLowerCase().includes(search.toLowerCase())).sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt));
  const active = members.filter((member) => new Date(member.currentMembership?.endDate) >= new Date());
  const due = active.filter((member) => Math.ceil((new Date(member.currentMembership.endDate) - new Date()) / 86400000) <= 7);
  const monthLabel = monthFilter ? new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date(monthFilter + '-01T12:00:00')) : '';
  return <main className="admin-shell"><aside className="sidebar"><Brand /><nav className="admin-nav" aria-label="Admin sections"><button className={view === 'members' ? 'sidebar-active' : ''} onClick={() => setView('members')}>⌘ MEMBERS</button><button className={view === 'analytics' ? 'sidebar-active' : ''} onClick={() => setView('analytics')}>◉ ANALYTICS</button><a href="/">↗ VIEW WEBSITE</a></nav><button className="logout-button" onClick={() => { localStorage.removeItem('ms-admin-token'); setToken(null); }}>← LOG OUT</button></aside><section className="admin-work">{view === 'analytics' ? <AnalyticsPanel members={members} /> : <><header className="admin-head"><div><p>MS FITNESS GYM · ADMINISTRATION</p><h1>GOOD DAY,<br /><i>ADMIN.</i></h1></div><button className="primary" onClick={() => setMode('create')}>+ ADD MEMBER</button></header><section className="metrics"><Metric label="ACTIVE MEMBERS" value={active.length} hint="with a current plan" /><Metric label="RENEWALS DUE" value={due.length} hint="within the next 7 days" red /><Metric label={monthFilter ? 'SELECTED MONTH' : 'ALL MEMBERS'} value={monthFilter ? monthMembers.length : members.length} hint={monthFilter ? 'joined in ' + monthLabel : 'registered with MS Fitness'} /></section><section className="directory" id="members"><div className="member-list"><header><div><p>MEMBER DIRECTORY</p><h2>ALL <i>MEMBERS</i></h2></div><div className="directory-filters"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="⌕ Search name or mobile" /><label>JOINED MONTH<input aria-label="Joined month" type="month" value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} /></label>{monthFilter && <button className="clear-filter" onClick={() => setMonthFilter('')}>CLEAR</button>}</div></header><div className="directory-status">{monthFilter ? <>Showing <b>{results.length}</b> members who joined in <b>{monthLabel}</b>. Sorted oldest to newest.</> : <>Showing all members, sorted <b>oldest to newest</b> by joining date.</>}</div><div className="table-label"><span>MEMBER</span><span>PLAN</span><span>PAYMENT</span><span>EXPIRY</span><span>PERSONAL TRAINING</span><span>STATUS</span></div>{results.length ? results.map((member) => <button key={member._id} className={selected?._id === member._id ? 'member-row selected' : 'member-row'} onClick={() => setSelected(member)}><span><b>{member.name}</b><small>{member.phone}<br />Joined {formatDate(member.joinedAt)}</small></span><span>{member.currentMembership?.plan}</span><span className="payment-mode">{member.currentMembership?.paymentMode || 'NOT RECORDED'}</span><span>{formatDate(member.currentMembership?.endDate)}</span><span className={member.personalTrainerSubscribed ? 'trainer-subscribed' : 'trainer-not-subscribed'}>{member.personalTrainerSubscribed ? 'SUBSCRIBED' : 'NOT SUBSCRIBED'}</span><span className={new Date(member.currentMembership?.endDate) >= new Date() ? 'active' : 'expired'}>{new Date(member.currentMembership?.endDate) >= new Date() ? 'ACTIVE' : 'EXPIRED'}</span></button>) : <p className="empty">No members match this month or search.</p>}</div><MemberProfile member={selected} busy={busy} onRenew={renew} onEdit={() => setMode(selected)} onDelete={remove} /></section></>}</section><Notice message={notice} />{mode && <Modal title={mode === 'create' ? <>ADD A<br /><i>MEMBER.</i></> : <>EDIT<br /><i>MEMBER.</i></>} onClose={() => setMode(null)}><MemberForm key={mode === 'create' ? 'create' : mode._id} initial={mode === 'create' ? {} : { ...mode, plan: mode.currentMembership?.plan, paymentMode: mode.currentMembership?.paymentMode || paymentModes[0], joinedAt: String(mode.joinedAt).slice(0, 10) }} onSave={mode === 'create' ? create : update} busy={busy} submitLabel={mode === 'create' ? 'SAVE MEMBER' : 'SAVE CHANGES'} /></Modal>}</main>;
}
function MemberProfile({ member, onRenew, onEdit, onDelete, busy }) {
  if (!member) return <aside className="profile empty-profile"><span>◌</span><h3>MEMBER<br /><i>PROFILE</i></h3><p>Select a customer from the directory to view, edit, renew, or delete their record.</p></aside>;
  const current = member.currentMembership;
  return <aside className="profile"><p className="eyebrow">MEMBER PROFILE</p><h2>{member.name}</h2><p className="contact">{member.phone}{member.email && <><br />{member.email}</>}<br />Gender: {member.gender || 'Prefer not to say'}<br />Personal trainer: {member.personalTrainerSubscribed ? 'Subscribed' : 'Not subscribed'}<br />Member since {formatDate(member.joinedAt)}</p><div className="profile-actions"><button className="outline-action" onClick={onEdit}>EDIT DETAILS</button><button className="danger-action" onClick={onDelete} disabled={busy}>DELETE</button></div><div className="current-plan"><small>CURRENT MEMBERSHIP</small><b>{current.plan}</b><span>Paid by {current.paymentMode || 'Not recorded'}<br />Ends {formatDate(current.endDate)}</span></div><h3>MEMBERSHIP HISTORY</h3>{[...member.membershipHistory].reverse().map((item) => <div className="history" key={item._id}><b>{item.plan}</b><span>Paid by {item.paymentMode || 'Not recorded'}<br />{formatDate(item.startDate)} to {formatDate(item.endDate)}</span></div>)}<form className="renew" onSubmit={onRenew}><label>RENEW MEMBERSHIP<select name="plan">{plans.map((plan) => <option key={plan}>{plan}</option>)}</select></label><label>PAYMENT MODE<select required name="paymentMode">{paymentModes.map((paymentMode) => <option key={paymentMode}>{paymentMode}</option>)}</select></label><button className="primary" disabled={busy}>RENEW MEMBERSHIP →</button></form></aside>;
}

createRoot(document.getElementById('root')).render(location.pathname.startsWith('/admin') ? <AdminSite /> : <CustomerSite />);
