import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const startOfDay = (d) => { const dt = new Date(d); dt.setHours(0,0,0,0); return dt; };
const endOfDay = (d) => { const dt = new Date(d); dt.setHours(23,59,59,999); return dt; };

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('schedule'); // 'schedule' | 'pending' | 'history' | 'patients'
  const [view, setView] = useState('all'); // 'daily' | 'weekly' | 'all'
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [patientFilter, setPatientFilter] = useState(null); // { uid, email } or null
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'accepted' | 'completed' | 'cancelled' | 'no-show'

  const isHistoryAppointment = (appt) => (
    ['cancelled', 'completed'].includes(appt.status) || appt.visitStatus === 'no-show'
  );

  const isSameDay = (d1, d2) => {
    const a = new Date(d1); const b = new Date(d2);
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  };

  const today = new Date();
  const todayIso = today.toISOString();

  const activeAppointments = useMemo(
    () => appointments.filter(a => !isHistoryAppointment(a)),
    [appointments]
  );
  const pendingAppointments = useMemo(
    () => activeAppointments.filter(a => a.status === 'pending'),
    [activeAppointments]
  );
  const nonPendingActive = useMemo(
    () => activeAppointments.filter(a => a.status !== 'pending'),
    [activeAppointments]
  );

  const historyAppointments = useMemo(
    () => appointments.filter(a => isHistoryAppointment(a)).sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate)),
    [appointments]
  );

  useEffect(() => {
    setStatusFilter('all');
  }, [tab]);

  const range = useMemo(() => {
    if (view === 'all') {
      // For 'all' view, fetch appointments from today onwards (past 30 days to future 365 days)
      const today = new Date();
      const past30Days = new Date(today);
      past30Days.setDate(today.getDate() - 30);
      const future365Days = new Date(today);
      future365Days.setDate(today.getDate() + 365);
      return { start: startOfDay(past30Days).toISOString(), end: endOfDay(future365Days).toISOString() };
    }
    const base = new Date(date);
    if (view === 'daily') {
      return { start: startOfDay(base).toISOString(), end: endOfDay(base).toISOString() };
    }
    const day = base.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day; // Monday start
    const monday = new Date(base); monday.setDate(base.getDate() + diffToMonday);
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    return { start: startOfDay(monday).toISOString(), end: endOfDay(sunday).toISOString() };
  }, [date, view]);

  useEffect(() => {
    async function load() {
      if (!user?.uid) return;
      setLoading(true); setError('');
      try {
        const qs = new URLSearchParams({ start: range.start, end: range.end }).toString();
        const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctor/${user.uid}/appointments?${qs}`);
        if (!res.ok) throw new Error('Failed to load appointments');
        const data = await res.json();
        setAppointments(data);
      } catch (e) { 
        setError(e.message); 
        console.error('Error loading appointments:', e);
      } finally { setLoading(false); }
    }
    load();
  }, [user?.uid, range.start, range.end]);

  const refreshAppointments = async () => {
    if (!user?.uid) return;
    try {
      const qs = new URLSearchParams({ start: range.start, end: range.end }).toString();
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctor/${user.uid}/appointments?${qs}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (e) {
      console.error('Error refreshing appointments:', e);
    }
  };

  const act = async (id, url, method = 'PUT', body) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}${url}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'Action failed');
      // Refresh the full list to ensure consistency
      await refreshAppointments();
    } catch (e) {
      alert(`Action failed: ${e.message}`);
      throw e;
    }
  };

  const onAccept = (id) => act(id, `/api/appointments/${id}/accept`);
  const onCancel = (id) => act(id, `/api/appointments/${id}/cancel`);
  const onReschedule = async (id, newDate, newSlot) => act(id, `/api/appointments/${id}/reschedule`, 'PUT', { appointmentDate: newDate, timeSlot: newSlot });
  const onVisit = (id, visitStatus, notes, diagnosis) => act(id, `/api/appointments/${id}/visit`, 'PUT', { visitStatus, notes, diagnosis });

  const uploadFile = async (id, type, file) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      const payload = { filename: file.name, mimetype: file.type, data: base64 };
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments/${id}/${type}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Upload failed');
        // Refresh appointments
        const qs = new URLSearchParams({ start: range.start, end: range.end }).toString();
        const refreshRes = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctor/${user.uid}/appointments?${qs}`);
        if (refreshRes.ok) setAppointments(await refreshRes.json());
      } catch (e) { alert(`Upload failed: ${e.message}`); }
    };
    reader.readAsDataURL(file);
  };

  const filteredAppointments = useMemo(() => {
    const base = tab === 'history'
      ? historyAppointments
      : tab === 'pending'
        ? pendingAppointments
        : nonPendingActive;
    let filtered = [...base];
    
    // Apply status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'no-show') {
        filtered = filtered.filter(a => a.visitStatus === 'no-show');
      } else {
        filtered = filtered.filter(a => a.status === statusFilter);
      }
    }
    
    // Apply patient filter
    if (patientFilter) {
      filtered = filtered.filter(a => 
        (patientFilter.uid && a.patientUid === patientFilter.uid) || 
        (patientFilter.email && a.patientEmail === patientFilter.email)
      );
    }
    
    return filtered;
  }, [nonPendingActive, historyAppointments, pendingAppointments, patientFilter, statusFilter, tab]);

  const todayAppointments = useMemo(
    () => filteredAppointments.filter(a => isSameDay(a.appointmentDate, todayIso)),
    [filteredAppointments, todayIso]
  );
  const upcomingAppointments = useMemo(
    () => filteredAppointments.filter(a => !isSameDay(a.appointmentDate, todayIso)),
    [filteredAppointments, todayIso]
  );

  const groupByDate = (list, { descending = false } = {}) => {
    const map = new Map();
    for (const a of list) {
      const key = new Date(a.appointmentDate).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(a);
    }
    return Array.from(map.entries()).sort((a,b) => {
      const diff = new Date(a[0]) - new Date(b[0]);
      return descending ? -diff : diff;
    });
  };

  if (!user) return <div className="p-6">Please login.</div>;

  // Build unique patients list
const patients = useMemo(() => {
    const map = new Map();
    for (const a of appointments) {
      const key = a.patientUid || a.patientEmail;
      if (!key) continue;
      if (!map.has(key)) map.set(key, { key, uid: a.patientUid, email: a.patientEmail, count: 0, next: null, appts: [] });
      const entry = map.get(key);
      entry.count += 1;
      entry.appts.push(a);
      const ad = new Date(a.appointmentDate);
      if (!entry.next || ad < entry.next) entry.next = ad;
    }
    return Array.from(map.values()).sort((a,b) => (a.next?.getTime()||0) - (b.next?.getTime()||0));
  }, [appointments]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Doctor Dashboard</h2>

      <div className="tabs tabs-boxed mb-4">
        <button className={`tab ${tab==='schedule'?'tab-active':''}`} onClick={() => setTab('schedule')}>Schedule</button>
        <button className={`tab ${tab==='pending'?'tab-active':''}`} onClick={() => setTab('pending')}>Pending</button>
        <button className={`tab ${tab==='history'?'tab-active':''}`} onClick={() => setTab('history')}>History</button>
        <button className={`tab ${tab==='patients'?'tab-active':''}`} onClick={() => setTab('patients')}>Patients</button>
      </div>

      {(tab === 'schedule' || tab === 'history' || tab === 'pending') && (
        <>
          <div className="flex flex-wrap gap-3 items-center mb-4">
            <select className="select select-bordered" value={view} onChange={e => setView(e.target.value)}>
              <option value="all">All Appointments</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            {view !== 'all' && (
              <input type="date" className="input input-bordered" value={date} onChange={e => setDate(e.target.value)} />
            )}
            <select className="select select-bordered" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              {tab === 'history' ? (
                <>
                  <option value="all">All History</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no-show">No-show</option>
                </>
              ) : tab === 'pending' ? (
                <>
                  <option value="all">All Pending</option>
                  <option value="pending">Pending</option>
                </>
              ) : (
                <>
                  <option value="all">All Status</option>
                  <option value="accepted">Accepted</option>
                </>
              )}
            </select>
            <button 
              className="btn btn-sm btn-outline" 
              onClick={refreshAppointments}
              title="Refresh appointments"
            >
              🔄 Refresh
            </button>
            {patientFilter && (
              <div className="badge badge-info gap-2">
                Filtering: {patientFilter.email || patientFilter.uid}
                <button className="btn btn-xs" onClick={() => setPatientFilter(null)}>Clear</button>
              </div>
            )}
          </div>
          
          {loading && <div>Loading...</div>}
          {error && <div className="text-red-500">{error}</div>}

          {tab === 'pending' && (
            <>
              <h3 className="text-xl font-semibold mb-2">Pending Requests</h3>
              {pendingAppointments.length === 0 && <div className="mb-4">No pending requests.</div>}
              {groupByDate(filteredAppointments, { descending: true }).map(([day, list]) => (
                <AppointmentGroup
                  key={day}
                  day={day}
                  list={list}
                  canFullManage
                  allowVisit={false}
                  onAccept={onAccept}
                  onReschedule={onReschedule}
                  onCancel={onCancel}
                  onVisit={onVisit}
                  uploadFile={uploadFile}
                />
              ))}
            </>
          )}

          {tab === 'schedule' && (
            <>
              <h3 className="text-xl font-semibold mb-2">Today's Appointments</h3>
              {todayAppointments.length === 0 && <div className="mb-4">No appointments today.</div>}
              {groupByDate(todayAppointments).map(([day, list]) => (
                <AppointmentGroup
                  key={day}
                  day={day}
                  list={list}
                  canFullManage
                  onAccept={onAccept}
                  onReschedule={onReschedule}
                  onCancel={onCancel}
                  onVisit={onVisit}
                  uploadFile={uploadFile}
                />
              ))}

              <div className="mt-6">
                <h3 className="text-xl font-semibold mb-2">Upcoming Schedule</h3>
                {upcomingAppointments.length === 0 && <div>No upcoming appointments.</div>}
              {groupByDate(upcomingAppointments, { descending: true }).map(([day, list]) => (
                <AppointmentGroup
                  key={day}
                  day={day}
                  list={list}
                    canFullManage={false}
                    onAccept={onAccept}
                    onReschedule={onReschedule}
                    onCancel={onCancel}
                    onVisit={onVisit}
                    uploadFile={uploadFile}
                  />
                ))}
              </div>
            </>
          )}

          {tab === 'history' && (
            <>
              {!loading && historyAppointments.length === 0 && <div>No appointment history in selected range.</div>}
              {groupByDate(filteredAppointments, { descending: true }).map(([day, list]) => (
                <AppointmentGroup
                  key={day}
                  day={day}
                  list={list}
                  canFullManage={false}
                  showFiles={false}
                  allowRescheduleCancelled
                  onAccept={onAccept}
                  onReschedule={onReschedule}
                  onCancel={null}
                  onVisit={onVisit}
                  uploadFile={uploadFile}
                />
              ))}
            </>
          )}

          <div className="bg-white rounded-xl p-4 shadow">
            <h3 className="font-semibold mb-3">Availability & Schedule</h3>
            <ScheduleEditor />
          </div>
        </>
      )}

      {tab === 'patients' && (
        <div className="bg-white rounded-xl p-4 shadow">
          <div className="mb-3 text-sm opacity-70">Unique patients with appointments</div>
          {patients.length === 0 && <div>No patients yet.</div>}
          <div className="space-y-3">
            {patients.map(p => (
              <PatientCard 
                key={p.key} 
                patient={p} 
                appointments={p.appts}
                onFilter={() => { setPatientFilter({ uid: p.uid, email: p.email }); setTab('schedule'); }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const AppointmentGroup = ({ day, list, canFullManage, onAccept, onReschedule, onCancel, onVisit, uploadFile, showFiles = true, allowRescheduleCancelled = false, allowVisit = true }) => (
  <div className="mb-6 bg-white rounded-xl p-4 shadow">
    <h3 className="font-semibold mb-3">{day}</h3>
    <div className="space-y-3">
      {list.map(a => (
        <div key={a._id} className="border rounded p-3 flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="font-medium">{a.timeSlot} — {a.patientEmail || a.patientUid}</div>
              <div className="text-sm opacity-70">Status: {a.status} | Visit: {a.visitStatus}</div>
              {a.reason && <div className="text-sm">Reason: {a.reason}</div>}
              {a.notes && <div className="text-sm">Notes: {a.notes}</div>}
              {a.diagnosis && <div className="text-sm">Diagnosis: {a.diagnosis}</div>}
            </div>
            {canFullManage ? (
              <div className="flex flex-wrap gap-2">
                {a.status === 'pending' && (
                  <button className="btn btn-sm btn-primary" onClick={() => onAccept(a._id)}>Accept</button>
                )}
                {a.status !== 'cancelled' && (
                  <button className="btn btn-sm" onClick={() => {
                    const d = prompt('New date (YYYY-MM-DD):');
                    const t = d ? prompt('New time slot (e.g., 10:30 AM):') : '';
                    if (d && t) onReschedule(a._id, new Date(d).toISOString(), t);
                  }}>Reschedule</button>
                )}
                {a.status !== 'cancelled' && (
                  <button className="btn btn-sm btn-error" onClick={() => onCancel(a._id)}>Cancel</button>
                )}
                {allowVisit && (
                  <>
                    <button className="btn btn-sm btn-success" onClick={() => {
                      const notes = prompt('Consultation notes (optional):') || '';
                      const diagnosis = prompt('Diagnosis (optional):') || '';
                      onVisit(a._id, 'checked', notes, diagnosis);
                    }}>Mark Checked</button>
                    <button className="btn btn-sm" onClick={() => onVisit(a._id, 'no-show')}>No-show</button>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(onReschedule && (allowRescheduleCancelled || a.status !== 'cancelled')) && (
                  <button className="btn btn-sm" onClick={() => {
                    const d = prompt('New date (YYYY-MM-DD):');
                    const t = d ? prompt('New time slot (e.g., 10:30 AM):') : '';
                    if (d && t) onReschedule(a._id, new Date(d).toISOString(), t);
                  }}>Reschedule</button>
                )}
                {a.status !== 'cancelled' && onCancel && (
                  <button className="btn btn-sm btn-error" onClick={() => onCancel(a._id)}>Cancel</button>
                )}
              </div>
            )}
          </div>
            {showFiles && canFullManage && a.status !== 'pending' && (
            <div className="border-t pt-3">
              <div className="text-sm font-medium mb-2">Files</div>
              <div className="space-y-2">
                <div>
                  <div className="text-xs opacity-70 mb-1">Prescriptions</div>
                  {a.prescriptions && a.prescriptions.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {a.prescriptions.map((f, idx) => (
                        f.mimetype.startsWith('image/') ? (
                          <img key={idx} src={`data:${f.mimetype};base64,${f.data}`} alt={f.filename} className="w-16 h-16 object-cover border rounded" />
                        ) : (
                          <a key={idx} href={`data:${f.mimetype};base64,${f.data}`} download={f.filename} className="btn btn-xs btn-outline">{f.filename}</a>
                        )
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs opacity-50 mb-2">No prescriptions uploaded</div>
                  )}
                  <input type="file" className="file-input file-input-bordered file-input-xs" onChange={(e) => { if (e.target.files[0]) uploadFile(a._id, 'prescriptions', e.target.files[0]); }} />
                </div>
                <div>
                  <div className="text-xs opacity-70 mb-1">Lab Reports</div>
                  {a.labReports && a.labReports.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {a.labReports.map((f, idx) => (
                        f.mimetype.startsWith('image/') ? (
                          <img key={idx} src={`data:${f.mimetype};base64,${f.data}`} alt={f.filename} className="w-16 h-16 object-cover border rounded" />
                        ) : (
                          <a key={idx} href={`data:${f.mimetype};base64,${f.data}`} download={f.filename} className="btn btn-xs btn-outline">{f.filename}</a>
                        )
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs opacity-50 mb-2">No lab reports uploaded</div>
                  )}
                  <input type="file" className="file-input file-input-bordered file-input-xs" onChange={(e) => { if (e.target.files[0]) uploadFile(a._id, 'reports', e.target.files[0]); }} />
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

const ScheduleEditor = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ available_days: [], start: '09:00', end: '17:00', onlineConsult: false, blockedDates: '' });
  const [saving, setSaving] = useState(false);
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

  useEffect(() => {
    const loadDoctor = async () => {
      if (!user?.uid) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${user.uid}`);
        if (res.ok) {
          const data = await res.json();
          setForm({
            available_days: data.available_days || [],
            start: data.consultationHours?.start || '09:00',
            end: data.consultationHours?.end || '17:00',
            onlineConsult: !!data.onlineConsult,
            blockedDates: (data.blockedDates || []).map(d => new Date(d).toISOString().slice(0,10)).join(', ')
          });
        }
      } catch (e) {
        console.error('Failed to load doctor schedule', e);
      }
    };
    loadDoctor();
  }, [user?.uid]);

  const toggleDay = (d) => setForm(f => ({ ...f, available_days: f.available_days.includes(d) ? f.available_days.filter(x => x!==d) : [...f.available_days, d] }));

  const save = async () => {
    if (!user?.uid) return;
    setSaving(true);
    try {
      const payload = {
        available_days: form.available_days,
        consultationHours: { start: form.start, end: form.end },
        onlineConsult: !!form.onlineConsult,
        blockedDates: form.blockedDates ? form.blockedDates.split(',').map(s => new Date(s.trim())) : [],
      };
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${user.uid}/schedule`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save');
      alert('Schedule updated');
    } catch (e) { alert(e.message); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {days.map(d => (
          <label key={d} className={`badge p-3 cursor-pointer ${form.available_days.includes(d) ? 'bg-blue-600 text-white' : ''}`}>
            <input type="checkbox" className="hidden" checked={form.available_days.includes(d)} onChange={() => toggleDay(d)} />
            {d}
          </label>
        ))}
      </div>
      <div className="flex gap-3 items-center">
        <label className="label">Start</label>
        <input className="input input-bordered" value={form.start} onChange={e=>setForm(f=>({...f,start:e.target.value}))}/>
        <label className="label">End</label>
        <input className="input input-bordered" value={form.end} onChange={e=>setForm(f=>({...f,end:e.target.value}))}/>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.onlineConsult} onChange={e=>setForm(f=>({...f,onlineConsult:e.target.checked}))}/> Online consultation</label>
      </div>
      <div>
        <label className="label">Blocked dates (comma-separated YYYY-MM-DD)</label>
        <input className="input input-bordered w-full" value={form.blockedDates} onChange={e=>setForm(f=>({...f,blockedDates:e.target.value}))}/>
      </div>
      <button className="btn btn-primary" disabled={saving} onClick={save}>{saving ? 'Saving...' : 'Save'}</button>
    </div>
  );
};

const PatientCard = ({ patient, appointments, onFilter }) => {
  const [showHistory, setShowHistory] = useState(false);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const sortedAppointments = useMemo(
    () => [...appointments].sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate)),
    [appointments]
  );

  const downloadFile = (file) => {
    try {
      const byteCharacters = atob(file.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: file.mimetype || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.filename || 'file';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      window.open(`data:${file.mimetype};base64,${file.data}`, '_blank');
    }
  };

  const loadPatientProfile = async () => {
    if (patientProfile || loadingProfile) return;
    if (!patient.uid) return;
    
    setLoadingProfile(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${patient.uid}`);
      if (res.ok) {
        const profile = await res.json();
        setPatientProfile(profile);
      }
    } catch (e) {
      console.error('Failed to load patient profile:', e);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleShowHistory = () => {
    if (!showHistory) {
      loadPatientProfile();
    }
    setShowHistory(!showHistory);
  };

  return (
    <div className="border rounded p-3">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="font-medium">{patient.email || patient.uid}</div>
          <div className="text-sm opacity-70">Appointments: {patient.count}{patient.next ? ` · Next: ${patient.next.toLocaleString()}` : ''}</div>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-sm btn-outline" onClick={handleShowHistory}>
            {showHistory ? 'Hide' : 'View'} Medical History
          </button>
          <button className="btn btn-sm" onClick={onFilter}>Manage Appointments</button>
        </div>
      </div>
      
      {showHistory && (
        <div className="mt-4 pt-4 border-t">
          {loadingProfile ? (
            <div className="text-sm opacity-70">Loading...</div>
          ) : patientProfile ? (
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-semibold">Name:</span> {patientProfile.displayName || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Age:</span> {patientProfile.age || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Gender:</span> {patientProfile.gender || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Phone:</span> {patientProfile.phone || 'N/A'}
              </div>
              <div>
                <span className="font-semibold">Address:</span> {patientProfile.address || 'N/A'}
              </div>
              {patientProfile.medicalHistory && (
                <div>
                  <span className="font-semibold">Medical History:</span>
                  <p className="mt-1 p-2 bg-gray-50 rounded">{patientProfile.medicalHistory}</p>
                </div>
              )}
              <div className="mt-3">
                <span className="font-semibold">Previous Appointments with You:</span>
                <div className="mt-2 space-y-2">
                  {sortedAppointments.map(apt => (
                    <div key={apt._id} className="p-2 bg-gray-50 rounded text-xs">
                      <div>{new Date(apt.appointmentDate).toLocaleDateString()} at {apt.timeSlot}</div>
                      {apt.reason && <div>Reason: {apt.reason}</div>}
                      {apt.notes && <div>Notes: {apt.notes}</div>}
                      {apt.diagnosis && <div>Diagnosis: {apt.diagnosis}</div>}
                      <div className="text-xs opacity-70">Status: {apt.status}</div>
                      {(apt.prescriptions?.length || apt.labReports?.length) && (
                        <div className="mt-1 space-y-1">
                          {apt.prescriptions?.length > 0 && (
                            <div>
                              <div className="font-semibold">Prescriptions</div>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {apt.prescriptions.map((f, idx) => (
                                  <button key={idx} type="button" className="btn btn-ghost btn-xs border" onClick={() => downloadFile(f)}>
                                    {f.filename || 'Prescription'}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          {apt.labReports?.length > 0 && (
                            <div>
                              <div className="font-semibold">Lab Reports</div>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {apt.labReports.map((f, idx) => (
                                  <button key={idx} type="button" className="btn btn-ghost btn-xs border" onClick={() => downloadFile(f)}>
                                    {f.filename || 'Report'}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm opacity-70">No profile information available</div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
