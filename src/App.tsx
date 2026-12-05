
import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen, GraduationCap, Users, ShieldCheck, Lock, Trash2, Search
} from 'lucide-react';
import { db, configured } from './supabase';
import './styles.css';

const money = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n || 0);

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function Header({ user, admin }: { user: any; admin: boolean }) {
  return (
    <header>
      <div className="nav">
        <Link className="brand" to="/">
          <span className="logo"><GraduationCap /></span>
          <span>SmartGrowthHub1<small>Learn • Grow • Earn</small></span>
        </Link>
        <nav>
          <Link to="/courses">Courses</Link>
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              {admin && <Link to="/admin">Admin Panel</Link>}
              <button onClick={() => db.auth.signOut()}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link className="pill" to="/signup">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [busy, setBusy] = useState(true);

  async function load(u: any) {
    setUser(u);
    if (u) {
      const { data } = await db.from('profiles').select('*').eq('id', u.id).maybeSingle();
      setProfile(data);
    } else {
      setProfile(null);
    }
    setBusy(false);
  }

  useEffect(() => {
    if (!configured) {
      setBusy(false);
      return;
    }

    db.auth.getSession().then(({ data }) => load(data.session?.user || null));

    const {
      data: { subscription }
    } = db.auth.onAuthStateChange((_e, s) => {
      load(s?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (busy) return <div className="center">Loading…</div>;

  return (
    <>
      <Header user={user} admin={profile?.role?.toLowerCase() === 'admin'} />

      {!configured && (
        <div className="warn">
          Connect Supabase using the .env file. See README.md.
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/course/:id" element={<Course user={user} />} />
        <Route path="/login" element={<Auth signup={false} />} />
        <Route path="/signup" element={<Auth signup />} />
        <Route path="/dashboard" element={<Dashboard user={user} profile={profile} />} />
        <Route path="/learn/:id" element={<Learn user={user} />} />
        <Route path="/admin" element={<Admin user={user} profile={profile} />} />
        <Route path="*" element={<main className="wrap"><h1>Page not found</h1></main>} />
      </Routes>

      <footer>SmartGrowthHub1 / Learn • Grow • Earn / © 2026 All Rights Reserved.</footer>
    </>
  );
}

function Home() {
  const [c, setC] = useState<any[]>([]);

  useEffect(() => {
    if (configured) {
      db.from('courses').select('*').eq('is_published', true).limit(6)
        .then(({ data }) => setC(data || []));
    }
  }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <small>SMARTGROWHUB1 LEARNING PLATFORM</small>
          <h1>Learn new skills.<br /><em>Grow your future.</em></h1>
          <p>Practical courses, step-by-step lessons, and a learning experience designed to help you move forward.</p>
          <Link className="button white" to="/courses">Explore Courses →</Link>
        </div>
      </section>

      <main className="wrap section">
        <h2>Explore our courses</h2>
        <p className="muted">Choose your next learning goal.</p>
        <CourseGrid courses={c} />
      </main>
    </>
  );
}

function Card({ c }: any) {
  return (
    <article className="card">
      <Link to={'/course/' + c.id}>
        <div className="thumb">
          {c.thumbnail_url ? <img src={c.thumbnail_url} /> : <GraduationCap size={42} />}
        </div>
        <div className="pad">
          <small>ONLINE COURSE</small>
          <h3>{c.title}</h3>
          <p>{c.description}</p>
          <b>{money(c.sale_price ?? c.price)}</b>
        </div>
      </Link>
    </article>
  );
}

function CourseGrid({ courses }: any) {
  return courses.length ? (
    <div className="grid">
      {courses.map((c: any) => <Card key={c.id} c={c} />)}
    </div>
  ) : (
    <div className="empty">
      <BookOpen />
      <h3>Courses are coming soon</h3>
      <p>New learning content will appear here.</p>
    </div>
  );
}

function Courses() {
  const [c, setC] = useState<any[]>([]);
  const [q, Q] = useState('');

  useEffect(() => {
    if (configured) {
      db.from('courses').select('*').eq('is_published', true)
        .then(({ data }) => setC(data || []));
    }
  }, []);

  return (
    <main className="wrap section">
      <h1>All Courses</h1>
      <div className="search">
        <Search />
        <input
          placeholder="Search courses"
          value={q}
          onChange={e => Q(e.target.value)}
        />
      </div>
      <CourseGrid courses={c.filter(x => x.title.toLowerCase().includes(q.toLowerCase()))} />
    </main>
  );
}

function Auth({ signup }: any) {
  const [mail, M] = useState('');
  const [pass, P] = useState('');
  const [name, N] = useState('');
  const [msg, S] = useState('');
  const nav = useNavigate();

  async function go(e: any) {
    e.preventDefault();

    const r = signup
      ? await db.auth.signUp({
          email: mail,
          password: pass,
          options: { data: { full_name: name } }
        })
      : await db.auth.signInWithPassword({ email: mail, password: pass });

    S(r.error?.message || (signup
      ? 'Account created. Check email confirmation, then login.'
      : 'Login successful.'));

    if (!r.error && !signup) nav('/dashboard');
  }

  return (
    <main className="auth">
      <form onSubmit={go}>
        <GraduationCap />
        <h1>{signup ? 'Create account' : 'Welcome back'}</h1>

        {signup && (
          <label>
            Full name
            <input required value={name} onChange={e => N(e.target.value)} />
          </label>
        )}

        <label>
          Email
          <input required type="email" value={mail} onChange={e => M(e.target.value)} />
        </label>

        <label>
          Password
          <input required minLength={6} type="password" value={pass} onChange={e => P(e.target.value)} />
        </label>

        {msg && <p className="warn">{msg}</p>}

        <button className="button">{signup ? 'Sign up' : 'Login'}</button>

        <p>
          {signup ? 'Already registered? ' : 'New here? '}
          <Link to={signup ? '/login' : '/signup'}>
            {signup ? 'Login' : 'Create account'}
          </Link>
        </p>
      </form>
    </main>
  );
}

function Course({ user }: any) {
  const { id = '' } = useParams();
  const [c, C] = useState<any>();
  const [mods, M] = useState<any[]>([]);
  const [msg, S] = useState('');
  const [has, H] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await db.from('courses').select('*').eq('id', id).single();
      C(data);

      const { data: m } = await db.from('modules').select('*,lessons(*)')
        .eq('course_id', id).order('sort_order');
      M(m || []);

      if (user) {
        const { data: e } = await db.from('enrollments').select('id')
          .eq('course_id', id).eq('student_id', user.id)
          .eq('is_active', true).maybeSingle();
        H(!!e);
      }
    })();
  }, [id, user]);

  async function buy() {
    if (!user) {
      location.href = '/login';
      return;
    }

    const { error } = await db.from('purchases').insert({
      student_id: user.id,
      course_id: id,
      amount: c.sale_price ?? c.price,
      status: 'pending',
      payment_method: 'manual'
    });

    S(error?.message || 'Purchase request submitted. Admin will verify payment and activate access.');
  }

  if (!c) return <main className="wrap section">Loading course…</main>;

  return (
    <main className="wrap section">
      <Link to="/courses">← All courses</Link>
      <div className="detail">
        <div>
          <h1>{c.title}</h1>
          <p>{c.description}</p>
          <h2>Course curriculum</h2>
          {mods.map((m, i) => (
            <div className="module" key={m.id}>
              <b>Module {i + 1}: {m.title}</b>
              <p>{m.lessons?.length || 0} lessons</p>
            </div>
          ))}
        </div>

        <aside className="panel">
          <div className="thumb big">
            {c.thumbnail_url ? <img src={c.thumbnail_url} /> : <GraduationCap size={50} />}
          </div>
          <h2>{money(c.sale_price ?? c.price)}</h2>
          {has
            ? <Link className="button" to={'/learn/' + id}>Start Learning</Link>
            : <button className="button" onClick={buy}>Buy / Request Purchase</button>}
          {msg && <p>{msg}</p>}
          <small>Access starts after verified payment or admin enrollment.</small>
        </aside>
      </div>
    </main>
  );
}

function Dashboard({ user, profile }: any) {
  const [c, C] = useState<any[]>([]);
  const [p, P] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      (async () => {
        const { data: e } = await db.from('enrollments').select('course_id')
          .eq('student_id', user.id).eq('is_active', true);

        const ids = (e || []).map(x => x.course_id);

        if (ids.length) {
          const { data } = await db.from('courses').select('*').in('id', ids);
          C(data || []);
        }

        const { data } = await db.from('purchases').select('*,courses(title)')
          .eq('student_id', user.id);
        P(data || []);
      })();
    }
  }, [user]);

  if (!user) {
    return (
      <main className="wrap section">
        <h2>Login required</h2>
        <Link to="/login" className="button">Login</Link>
      </main>
    );
  }

  return (
    <main className="wrap section">
      <h1>Welcome, {profile?.full_name || user.email}</h1>
      <h2>My Courses</h2>
      <CourseGrid courses={c} />
      <h2>Payment History</h2>
      <div className="table">
        <table>
          <tr><th>Course</th><th>Amount</th><th>Status</th></tr>
          {p.map(x => (
            <tr key={x.id}>
              <td>{x.courses?.title}</td>
              <td>{money(x.amount)}</td>
              <td>{x.status}</td>
            </tr>
          ))}
        </table>
      </div>
    </main>
  );
}

function Learn({ user }: any) {
  const { id = '' } = useParams();
  const [ok, O] = useState(false);
  const [mods, M] = useState<any[]>([]);
  const [lesson, L] = useState<any>();

  useEffect(() => {
    if (user) {
      (async () => {
        const { data: e } = await db.from('enrollments').select('*')
          .eq('student_id', user.id).eq('course_id', id)
          .eq('is_active', true).maybeSingle();

        if (!e) return;

        O(true);

        const { data: m } = await db.from('modules').select('*,lessons(*)')
          .eq('course_id', id).order('sort_order');

        M(m || []);
        L(m?.[0]?.lessons?.[0]);
      })();
    }
  }, [user, id]);

  if (!user || !ok) {
    return (
      <main className="wrap section">
        <Lock />
        <h2>Course access required</h2>
        <Link to="/dashboard">Dashboard</Link>
      </main>
    );
  }

  return (
    <main className="learn">
      <aside>
        <Link to="/dashboard">← Dashboard</Link>
        {mods.map((m: any) => (
          <section key={m.id}>
            <b>{m.title}</b>
            {m.lessons?.map((l: any) => (
              <button key={l.id} onClick={() => L(l)}>{l.title}</button>
            ))}
          </section>
        ))}
      </aside>

      <article>
        {lesson ? (
          <>
            <div className="video">
              {lesson.video_url
                ? <iframe src={lesson.video_url} allowFullScreen />
                : 'Video not added yet'}
            </div>
            <h1>{lesson.title}</h1>
            <p>{lesson.description}</p>
            {lesson.resource_url && (
              <a href={lesson.resource_url} target="_blank" rel="noreferrer">
                Download lesson resource
              </a>
            )}
            <button
              className="button"
              onClick={() => db.from('lesson_progress').upsert(
                { student_id: user.id, lesson_id: lesson.id, completed: true },
                { onConflict: 'student_id,lesson_id' }
              )}
            >
              Mark Complete
            </button>
          </>
        ) : <p>Select a lesson</p>}
      </article>
    </main>
  );
}

function Admin({ user, profile }: any) {
  const [tab, T] = useState('overview');
  const [courses, C] = useState<any[]>([]);
  const [students, S] = useState<any[]>([]);
  const [purchases, P] = useState<any[]>([]);
  const [selected, SEL] = useState<any>();
  const [mods, M] = useState<any[]>([]);
  const [title, TT] = useState('');
  const [desc, D] = useState('');
  const [price, PR] = useState('0');
  const [sale, SA] = useState('');
  const [thumb, TH] = useState('');
  const [mt, MT] = useState('');
  const [lt, LT] = useState('');
  const [vid, V] = useState('');
  const [resource, R] = useState('');
  const [mid, MI] = useState('');
  const [email, E] = useState('');
  const [courseId, CI] = useState('');
  const [notice, N] = useState('');

  async function refresh() {
    const [a, b, c] = await Promise.all([
      db.from('courses').select('*').order('created_at', { ascending: false }),
      db.from('profiles').select('*'),
      db.from('purchases').select('*,profiles(email,full_name),courses(title)')
        .order('created_at', { ascending: false })
    ]);

    C(a.data || []);
    S(b.data || []);
    P(c.data || []);
  }

  useEffect(() => {
    if (profile?.role?.toLowerCase() === 'admin') refresh();
  }, [profile]);

  if (!user) {
    return <main className="wrap section"><Link to="/login">Login</Link></main>;
  }

  if (profile?.role?.toLowerCase() !== 'admin') {
    return <main className="wrap section"><h2>Admin only</h2></main>;
  }

  async function createCourse(e: any) {
    e.preventDefault();

    const { error } = await db.from('courses').insert({
      title,
      slug: slug(title) + '-' + Date.now(),
      description: desc,
      price: Number(price),
      sale_price: sale ? Number(sale) : null,
      thumbnail_url: thumb,
      is_published: true
    });

    N(error?.message || 'Course created');
    TT('');
    D('');
    refresh();
  }

  async function open(c: any) {
    SEL(c);
    T('builder');

    const { data } = await db.from('modules').select('*')
      .eq('course_id', c.id).order('sort_order');

    M(data || []);
  }

  async function addMod(e: any) {
    e.preventDefault();

    await db.from('modules').insert({
      course_id: selected.id,
      title: mt,
      sort_order: mods.length + 1
    });

    MT('');
    open(selected);
  }

  async function addLesson(e: any) {
    e.preventDefault();

    const { error } = await db.from('lessons').insert({
      module_id: mid,
      title: lt,
      video_url: vid,
      resource_url: resource
    });

    N(error?.message || 'Lesson added');
    LT('');
    V('');
    R('');
    open(selected);
  }

  async function approve(p: any) {
    await db.from('purchases').update({ status: 'paid' }).eq('id', p.id);

    await db.from('enrollments').upsert({
      student_id: p.student_id,
      course_id: p.course_id,
      source: 'manual_payment_verified',
      is_active: true
    }, { onConflict: 'student_id,course_id' });

    refresh();
  }

  async function grant(e: any) {
    e.preventDefault();

    const { data: u } = await db.from('profiles').select('id')
      .eq('email', email).single();

    if (!u) {
      N('Student not found');
      return;
    }

    const { error } = await db.from('enrollments').upsert({
      student_id: u.id,
      course_id: courseId,
      source: 'admin_manual',
      is_active: true
    }, { onConflict: 'student_id,course_id' });

    N(error?.message || 'Access granted');
  }

  return (
    <div className="admin">
      <aside>
        <b><ShieldCheck /> SmartGrowthHub1</b>
        <small>ADMIN PANEL</small>

        {[
          ['overview', 'Dashboard'],
          ['courses', 'Courses'],
          ['students', 'Members'],
          ['payments', 'Payments'],
          ['access', 'Course Access']
        ].map(([k, v]) => (
          <button
            key={k}
            className={tab === k ? 'selected' : ''}
            onClick={() => { T(k); SEL(null); }}
          >
            {v}
          </button>
        ))}

        <Link to="/">View Website</Link>
      </aside>

      <main>
        <h1>{tab === 'builder' ? 'Course Builder' : tab === 'overview' ? 'Admin Dashboard' : tab}</h1>

        {notice && <p className="warn">{notice}</p>}

        {tab === 'overview' && (
          <>
            <div className="stats">
              <div>Total Members<b>{students.length}</b></div>
              <div>Total Courses<b>{courses.length}</b></div>
              <div>Purchase Requests<b>{purchases.length}</b></div>
              <div>
                Paid Revenue
                <b>{money(purchases.filter(p => p.status === 'paid')
                  .reduce((a, p) => a + Number(p.amount), 0))}</b>
              </div>
            </div>
            <h2>Recent Orders</h2>
            <PurchaseRows rows={purchases.slice(0, 8)} approve={approve} />
          </>
        )}

        {tab === 'courses' && (
          <div className="columns">
            <form className="panel" onSubmit={createCourse}>
              <h2>Create Course</h2>
              <label>Title<input required value={title} onChange={e => TT(e.target.value)} /></label>
              <label>Description<textarea value={desc} onChange={e => D(e.target.value)} /></label>
              <label>Thumbnail URL<input value={thumb} onChange={e => TH(e.target.value)} /></label>
              <label>Price ₹<input type="number" value={price} onChange={e => PR(e.target.value)} /></label>
              <label>Sale price ₹<input type="number" value={sale} onChange={e => SA(e.target.value)} /></label>
              <button className="button">Create Course</button>
            </form>

            <div className="panel">
              <h2>Manage Courses</h2>
              {courses.map(c => (
                <div className="row" key={c.id}>
                  <span>{c.title}<small>{c.is_published ? 'Published' : 'Draft'}</small></span>
                  <button onClick={() => open(c)}>Modules / Lessons</button>
                  <button onClick={async () => {
                    if (confirm('Delete course?')) {
                      await db.from('courses').delete().eq('id', c.id);
                      refresh();
                    }
                  }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'builder' && selected && (
          <div className="panel">
            <h2>{selected.title}</h2>

            <form className="inline" onSubmit={addMod}>
              <input
                placeholder="Module title"
                required
                value={mt}
                onChange={e => MT(e.target.value)}
              />
              <button className="button">+ Add Module</button>
            </form>

            {mods.map((m: any) => (
              <section className="module" key={m.id}>
                <b>{m.title}</b>

                <form className="lessonform" onSubmit={addLesson}>
                  <input type="hidden" value={m.id} />
                  <input
                    required
                    placeholder="Lesson title"
                    value={mid === m.id ? lt : ''}
                    onChange={e => { MI(m.id); LT(e.target.value); }}
                  />
                  <input
                    placeholder="Video embed URL"
                    value={mid === m.id ? vid : ''}
                    onChange={e => { MI(m.id); V(e.target.value); }}
                  />
                  <input
                    placeholder="PDF / resource URL"
                    value={mid === m.id ? resource : ''}
                    onChange={e => { MI(m.id); R(e.target.value); }}
                  />
                  <button className="button">Add Lesson</button>
                </form>

                <button
                  className="text"
                  onClick={async () => {
                    await db.from('modules').delete().eq('id', m.id);
                    open(selected);
                  }}
                >
                  Delete module
                </button>
              </section>
            ))}
          </div>
        )}

        {tab === 'students' && (
          <div className="panel">
            <h2>Registered Members ({students.length})</h2>
            <table>
              <tr><th>Name</th><th>Email</th><th>Role</th></tr>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.full_name}</td>
                  <td>{s.email}</td>
                  <td>{s.role}</td>
                </tr>
              ))}
            </table>
          </div>
        )}

        {tab === 'payments' && (
          <div className="panel">
            <h2>Payment requests</h2>
            <PurchaseRows rows={purchases} approve={approve} />
          </div>
        )}

        {tab === 'access' && (
          <div className="panel">
            <h2>Manually grant access</h2>
            <form onSubmit={grant}>
              <label>Student email<input type="email" required value={email} onChange={e => E(e.target.value)} /></label>
              <label>
                Course
                <select value={courseId} onChange={e => CI(e.target.value)}>
                  <option value="">Choose course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </label>
              <button className="button">Grant access</button>
            </form>
            <p>To revoke access, use Supabase Table Editor → enrollments → set is_active to false.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function PurchaseRows({ rows, approve }: any) {
  return (
    <div className="table">
      <table>
        <tr>
          <th>Student</th><th>Course</th><th>Amount</th><th>Status</th><th>Action</th>
        </tr>
        {rows.map((p: any) => (
          <tr key={p.id}>
            <td>{p.profiles?.full_name || p.profiles?.email}</td>
            <td>{p.courses?.title}</td>
            <td>{money(p.amount)}</td>
            <td>{p.status}</td>
            <td>
              {p.status === 'pending'
                ? <button onClick={() => approve(p)}>Verify & Activate</button>
                : '—'}
            </td>
          </tr>
        ))}
      </table>
    </div>
  );
}

export default App;
