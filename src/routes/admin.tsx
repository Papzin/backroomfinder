import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, BadgeCheck, Check, Eye, EyeOff, Home, ImagePlus, Loader2, LockKeyhole, LogOut, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useAdminAuth, authErrorMessage, adminEmails } from '@/lib/admin-auth';
import { Button } from '@/components/ui/button';
import { useListings, addListing, updateListing, removeListing, resetListings } from '@/lib/listing-store';
import { typeImages, type Listing } from '@/lib/listings';
import { distancesFrom, formatRand, locations, roomTypes } from '@/lib/discovery';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Admin · Backroom Finder' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminGate,
});

interface Draft { name: string; landlord: string; handle: string; category: string; location: string; price: string; deposit: string; available: string; suits: string; features: string; description: string; verified: boolean; image: string }
const emptyDraft: Draft = { name: '', landlord: '', handle: '', category: roomTypes[0]!, location: locations[0]!, price: '', deposit: '', available: 'Available now', suits: '', features: '', description: '', verified: false, image: '' };

function toDraft(l: Listing): Draft {
  return { name: l.name, landlord: l.landlord, handle: l.handle, category: l.category, location: l.location, price: String(l.price), deposit: String(l.deposit), available: l.available, suits: l.suits, features: l.features.join(', '), description: l.description, verified: l.verified, image: l.image.startsWith('data:') ? l.image : '' };
}
function fromDraft(d: Draft, base?: Listing): Listing {
  const price = Number(d.price); const landlord = d.landlord.trim();
  return {
    id: base?.id ?? `room-${Date.now()}`, likes: base?.likes ?? 0, saves: base?.saves ?? 0, rating: base?.rating ?? 0, reviews: base?.reviews ?? 0, tag: base?.tag ?? '',
    name: d.name.trim() || `${d.category} in ${d.location}`, landlord,
    handle: d.handle.trim() ? `@${d.handle.trim().replace(/^@/, '')}` : `@${landlord.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
    category: d.category, location: d.location, distances: base && base.location === d.location ? base.distances : distancesFrom(d.location),
    price, deposit: d.deposit ? Number(d.deposit) : price, available: d.available.trim() || 'Available now', suits: d.suits.trim() || 'Ask the landlord',
    features: d.features.split(',').map(f => f.trim()).filter(Boolean), description: d.description.trim(), verified: d.verified,
    image: d.image || (base && base.category === d.category ? base.image : typeImages[d.category]!),
  };
}

/** Shrink an uploaded photo so it fits in device storage. */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas'); canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height); URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Unreadable image')); };
    img.src = url;
  });
}

function AdminGate() {
  const auth = useAdminAuth();
  if (auth.status === "loading") return <main className="admin-login"><div className="login-card login-loading" role="status"><Loader2 className="spin"/> Checking sign-in…</div></main>;
  if (auth.status === "admin" && auth.user) return <Admin email={auth.user.email ?? ""} onSignOut={() => void auth.signOut()}/>;
  return <LoginScreen notAdminEmail={auth.status === "not-admin" ? auth.user?.email ?? "" : null} signIn={auth.signIn} signOut={auth.signOut} resetPassword={auth.resetPassword}/>;
}

function LoginScreen({ notAdminEmail, signIn, signOut, resetPassword }: { notAdminEmail: string | null; signIn: (email: string, password: string) => Promise<void>; signOut: () => Promise<void>; resetPassword: (email: string) => Promise<void> }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [info, setInfo] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setInfo("");
    try { await signIn(email, password); setPassword(""); } catch (err) { setError(authErrorMessage(err)); } finally { setBusy(false); }
  }
  async function forgot() {
    setError(""); setInfo("");
    if (!email.trim()) { setError("Enter your email first, then choose “Forgot password”."); return; }
    try { await resetPassword(email); setInfo("If that email has an account, a reset link is on its way."); } catch (err) { setError(authErrorMessage(err)); }
  }
  return <main className="admin-login">
    <div className="login-card">
      <div className="login-brand"><img src="/logo.svg" alt="" width={44} height={44}/><div><div className="login-title">Backroom Finder</div><div className="login-subtitle">Admin sign-in</div></div></div>
      {notAdminEmail !== null ? <>
        <div className="login-alert" role="alert"><strong>{notAdminEmail || "This account"}</strong> is signed in but is not an admin.</div>
        {adminEmails.length === 0 && <p className="login-help">No admin emails are set up yet. Add VITE_ADMIN_EMAILS to the app’s settings.</p>}
        <Button className="w-full" variant="outline" onClick={() => void signOut()}><LogOut/> Sign out and use another account</Button>
      </> : <form onSubmit={submit} noValidate={false}>
        <label className="form-field">Email<input type="email" autoComplete="username" required autoFocus value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
        <label className="form-field">Password<span className="password-wrap"><input type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}/><Button type="button" variant="ghost" size="icon" className="password-toggle" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(v => !v)}>{show ? <EyeOff/> : <Eye/>}</Button></span></label>
        {error && <div className="login-alert" role="alert">{error}</div>}
        {info && <div className="login-info" role="status">{info}</div>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? <><Loader2 className="spin"/> Signing in…</> : <><LockKeyhole/> Sign in</>}</Button>
        <Button type="button" variant="link" className="login-forgot" onClick={() => void forgot()}>Forgot password?</Button>
      </form>}
      <Link to="/" className="login-back"><ArrowLeft size={14}/> Back to the room feed</Link>
    </div>
  </main>;
}

function Admin({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const listings = useListings();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [message, setMessage] = useState('');
  useEffect(() => { if (!message) return; const t = setTimeout(() => setMessage(''), 3500); return () => clearTimeout(t); }, [message]);
  const field = (key: keyof Draft) => (e: { target: { value: string } }) => setDraft(prev => ({ ...prev, [key]: e.target.value }));
  const preview = draft.image || (editing && editing.category === draft.category ? editing.image : typeImages[draft.category]);

  const available = listings.filter(l => /now/i.test(l.available)).length;
  const avgRent = listings.length ? Math.round(listings.reduce((s, l) => s + l.price, 0) / listings.length) : 0;
  const stats = [
    { label: 'Rooms listed', value: String(listings.length) },
    { label: 'Available now', value: String(available) },
    { label: 'Average rent', value: `${formatRand(avgRent)}/m` },
    { label: 'Areas covered', value: String(new Set(listings.map(l => l.location)).size) },
  ];

  function submit(e: FormEvent) {
    e.preventDefault();
    if (editing) { updateListing(fromDraft(draft, editing)); setMessage('Room updated'); }
    else { addListing(fromDraft(draft)); setMessage('Room added to the feed'); }
    setDraft(emptyDraft); setEditing(null);
  }
  function edit(l: Listing) { setEditing(l); setDraft(toDraft(l)); document.getElementById('room-form')?.scrollIntoView({ behavior: 'smooth' }); }
  function cancelEdit() { setEditing(null); setDraft(emptyDraft); }
  function remove(l: Listing) { if (window.confirm(`Delete “${l.name}”?`)) { removeListing(l.id); if (editing?.id === l.id) cancelEdit(); setMessage('Room deleted'); } }
  async function upload(file?: File) { if (!file) return; try { const image = await readPhoto(file); setDraft(prev => ({ ...prev, image })); } catch { setMessage('That photo could not be read'); } }

  return <main className="admin">
    <header className="admin-header">
      <div className="brand"><img src="/logo.svg" alt="" className="brand-logo" width={34} height={34}/><span>Backroom Finder<span>.</span></span><span className="admin-badge">Admin</span></div>
      <div className="admin-header-actions">
        <Button variant="outline" onClick={() => { if (window.confirm('Remove every change and restore the sample rooms?')) { resetListings(); cancelEdit(); setMessage('Sample rooms restored'); } }}><RotateCcw/> Reset</Button>
        <Button asChild><Link to="/"><ArrowLeft/> View feed</Link></Button>
        <span className="admin-user" title={email}>{email}</span>
        <Button variant="outline" onClick={onSignOut}><LogOut/> Sign out</Button>
      </div>
    </header>
    <div className="admin-note">Rooms are saved in this browser only. Only admin accounts can open this page, but nothing is published online.</div>

    <section className="admin-stats" aria-label="Summary">{stats.map(s => <div key={s.label} className="stat-card"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>)}</section>

    <div className="admin-grid">
      <section id="room-form" className="admin-panel" aria-labelledby="form-title">
        <div className="admin-panel-head"><h2 id="form-title">{editing ? 'Edit room' : 'Add a room'}</h2>{editing && <Button variant="outline" size="sm" onClick={cancelEdit}><X/> Cancel</Button>}</div>
        <form onSubmit={submit}>
          <div className="photo-picker">
            {preview && <img src={preview} alt="Room preview" width={120} height={160}/>}
            <div>
              <label className="photo-upload"><ImagePlus/> {draft.image ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/*" onChange={e => void upload(e.target.files?.[0])}/></label>
              <p className="text-muted-foreground">{draft.image ? 'Your photo will be used.' : 'No photo? A picture for the room type is used.'}</p>
              {draft.image && <Button type="button" variant="outline" size="sm" onClick={() => setDraft(prev => ({ ...prev, image: '' }))}>Remove photo</Button>}
            </div>
          </div>
          <label className="form-field">Listing title<input value={draft.name} onChange={field('name')} placeholder={`${draft.category} in ${draft.location}`}/></label>
          <div className="form-row">
            <label className="form-field">Type<select value={draft.category} onChange={field('category')}>{roomTypes.map(t => <option key={t}>{t}</option>)}</select></label>
            <label className="form-field">Area<select value={draft.location} onChange={field('location')}>{locations.map(l => <option key={l}>{l}</option>)}</select></label>
          </div>
          <div className="form-row">
            <label className="form-field">Rent per month (R)<input type="number" min={100} step={50} required value={draft.price} onChange={field('price')} placeholder="1800"/></label>
            <label className="form-field">Deposit (R)<input type="number" min={0} step={50} value={draft.deposit} onChange={field('deposit')} placeholder="Same as rent"/></label>
          </div>
          <div className="form-row">
            <label className="form-field">Landlord name<input required value={draft.landlord} onChange={field('landlord')} placeholder="Mama Dudu"/></label>
            <label className="form-field">Handle<input value={draft.handle} onChange={field('handle')} placeholder="@mamadudu_rooms"/></label>
          </div>
          <div className="form-row">
            <label className="form-field">Availability<input required value={draft.available} onChange={field('available')}/></label>
            <label className="form-field">Suits<input value={draft.suits} onChange={field('suits')} placeholder="Single working person"/></label>
          </div>
          <label className="form-field">Features (comma separated)<input value={draft.features} onChange={field('features')} placeholder="Own entrance, Prepaid electricity, Secure yard"/></label>
          <label className="form-field">Description<textarea required value={draft.description} onChange={field('description')} placeholder="Neat backroom with its own entrance…"/></label>
          <label className="check-field"><input type="checkbox" checked={draft.verified} onChange={e => setDraft(prev => ({ ...prev, verified: e.target.checked }))}/> Verified landlord</label>
          <Button type="submit" className="w-full">{editing ? <><Check/> Save changes</> : <><Plus/> Add room</>}</Button>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="rooms-title">
        <div className="admin-panel-head"><h2 id="rooms-title">All rooms <span className="text-muted-foreground">({listings.length})</span></h2></div>
        {listings.length === 0 && <div className="empty-state"><Home/><h2>No rooms yet</h2><p>Add your first room with the form.</p></div>}
        <ul className="admin-list">{listings.map(l => <li key={l.id} className={editing?.id === l.id ? 'editing' : ''}>
          <img src={l.image} alt="" width={56} height={74}/>
          <div className="admin-item-info">
            <div className="admin-item-name">{l.name}{l.verified && <BadgeCheck className="verified"/>}</div>
            <div className="admin-item-meta">{l.category} · {l.location} · {l.landlord}</div>
            <div className="admin-item-meta"><strong>{formatRand(l.price)}/m</strong> · {l.available}</div>
          </div>
          <div className="admin-item-actions">
            <Button variant="outline" size="icon" aria-label={`Edit ${l.name}`} title="Edit" onClick={() => edit(l)}><Pencil/></Button>
            <Button variant="outline" size="icon" aria-label={`Delete ${l.name}`} title="Delete" onClick={() => remove(l)}><Trash2/></Button>
          </div>
        </li>)}</ul>
      </section>
    </div>
    {message && <div role="status" className="toast"><Check/>{message}</div>}
  </main>;
}
