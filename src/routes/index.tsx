import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, useRef, useEffect } from 'react';
import { Search, MapPin, ChevronDown, ChevronUp, Home, Check, Navigation, Plus, Maximize2, Minimize2, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedPost, type SheetKind } from '@/components/listing-controls';
import { FilterSheet, SearchOverlay, ListingSheet, ListRoomSheet } from '@/components/listing-overlays';
import { listings as fixtures, type Listing } from '@/lib/listings';
import { useListings, addListing } from '@/lib/listing-store';
import { nearby } from '@/lib/discovery';
export const Route = createFileRoute('/')({
 head: () => ({ meta: [
  { title: 'Backroom Finder — Find a room. Find a home.' },
  { name: 'description', content: 'Find affordable backrooms, rooms, cottages and flatlets in South African townships. Search by area and budget and contact landlords directly.' },
  { property: 'og:title', content: 'Backroom Finder — Find a room. Find a home.' },
  { property: 'og:description', content: 'Affordable township accommodation, as simple as searching online.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: Index,
});
type Overlay = 'search' | 'filters' | 'list-room' | SheetKind;
function Index() {
 const listings = useListings();
 const [tab, setTab] = useState<'For You' | 'Near You'>('For You');
 const [location, setLocation] = useState('Soweto'); const [radius, setRadius] = useState(10); const [budget, setBudget] = useState(Infinity);
 const [likes, setLikes] = useState<Record<string, boolean>>({}); const [saves, setSaves] = useState<Record<string, boolean>>({});
 const [overlay, setOverlay] = useState<Overlay | null>(null); const [selected, setSelected] = useState<Listing>(fixtures[0]);
 const [active, setActive] = useState(0); const [message, setMessage] = useState(''); const [recent, setRecent] = useState(['Backroom', 'Soweto']);
 const [, setRequests] = useState<{ listingId: string; name: string; moveIn: string; message: string }[]>([]);
 const scrollRef = useRef<HTMLDivElement>(null);
 const [fullscreen, setFullscreen] = useState(false); const [canFullscreen, setCanFullscreen] = useState(false);
 useEffect(() => { setCanFullscreen(Boolean(document.fullscreenEnabled)); const sync = () => setFullscreen(Boolean(document.fullscreenElement)); document.addEventListener("fullscreenchange", sync); return () => document.removeEventListener("fullscreenchange", sync); }, []);
 function toggleFullscreen() { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => setMessage("Full screen isn’t available in this browser.")); }
 const visible = tab === 'Near You' ? nearby(listings, location, radius, budget) : listings;
 useEffect(() => { scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' }); setActive(0); }, [tab, location, radius, budget]);
 useEffect(() => { if (!message) return; const timeout = setTimeout(() => setMessage(''), 4500); return () => clearTimeout(timeout); }, [message]);
 useEffect(() => { const id = new URLSearchParams(window.location.search).get('room'); const listing = fixtures.find(p => p.id === id); if (listing) { setSelected(listing); setOverlay('listing'); scrollRef.current?.children[fixtures.indexOf(listing)]?.scrollIntoView(); } }, []);
 const toggleLike = (id: string) => setLikes(prev => ({ ...prev, [id]: !prev[id] }));
 const toggleSave = (id: string) => setSaves(prev => ({ ...prev, [id]: !prev[id] }));
 function changeTab(next: 'For You' | 'Near You') { setTab(next); setActive(0); scrollRef.current?.scrollTo({ top: 0 }); }
 function move(direction: number) { const el = scrollRef.current; if (el) el.scrollTo({ top: el.clientHeight * (active + direction), behavior: 'smooth' }); }
 return <main className="app"><header className="feed-header"><div className="brand"><img src="/logo.svg" alt="" className="brand-logo" width={34} height={34} /><span>Backroom Finder<span>.</span></span></div><nav className="feed-tabs" aria-label="Room feeds">{(['For You', 'Near You'] as const).map(t => <Button key={t} variant="feedTab" className={`${tab === t ? 'active' : ''} ${t === 'For You' ? 'tab-for-you' : 'tab-near-you'}`} aria-pressed={tab === t} onClick={() => changeTab(t)}>{t}</Button>)}</nav><div className="header-tools"><Button variant="media" className="location-button" aria-label="Choose area and budget" onClick={() => setOverlay('filters')}><MapPin/><span>{location}, Gauteng</span><ChevronDown size={12}/></Button><Button variant="media" size="icon" aria-label="List your room" title="List your room" onClick={() => setOverlay('list-room')}><Plus/></Button><Button variant="media" size="icon" aria-label="Search" onClick={() => setOverlay('search')}><Search/></Button><Button asChild variant="media" size="icon" aria-label="Admin dashboard" title="Admin dashboard"><Link to="/admin"><LayoutDashboard/></Link></Button>{canFullscreen && <Button variant="media" size="icon" aria-label={fullscreen ? "Exit full screen" : "Full screen"} title={fullscreen ? "Exit full screen" : "Full screen"} aria-pressed={fullscreen} onClick={toggleFullscreen}>{fullscreen ? <Minimize2/> : <Maximize2/>}</Button>}</div></header>
 <div className="feed-stage"><div ref={scrollRef} className="feed-scroll" onScroll={e => setActive(Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight))}>{visible.map((p, i) => <FeedPost key={p.id} listing={p} index={i} total={visible.length} location={location} liked={Boolean(likes[p.id])} saved={Boolean(saves[p.id])} onLike={() => toggleLike(p.id)} onSave={() => toggleSave(p.id)} onOpen={kind => { setSelected(p); setOverlay(kind); }}/>) }<div className="feed-post empty-state"><Navigation/><h2>{visible.length ? 'You’ve seen every room' : 'No rooms this close. Yet.'}</h2><p>{visible.length ? 'Try a different area or budget to see more places.' : 'Try a wider radius, a higher budget or a different area.'}</p><Button onClick={() => setOverlay('filters')}>Change area or budget</Button>{visible.length > 0 && <Button variant="media" onClick={() => { setActive(0); scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to the first room</Button>}<Button variant="media" onClick={() => setOverlay('list-room')}><Plus/> Have a room? List it</Button></div></div><div className="desktop-arrows"><Button variant="media" aria-label="Previous room" title="Previous room" disabled={active === 0} onClick={() => move(-1)}><ChevronUp/></Button><Button variant="media" aria-label="Next room" title="Next room" disabled={active >= visible.length} onClick={() => move(1)}><ChevronDown/></Button></div></div>
 <footer className="feed-footer"><Home/> Affordable rooms in your community <span>·</span> FIND A ROOM. FIND A HOME.</footer>
 {overlay === 'filters' && <FilterSheet location={location} radius={radius} budget={budget} onClose={() => setOverlay(null)} onApply={(l, r, b) => { setLocation(l); setRadius(r); setBudget(b); changeTab('Near You'); setOverlay(null); }}/>} 
 {overlay === 'search' && <SearchOverlay listings={listings} recent={recent} onRecent={q => setRecent(prev => [q, ...prev.filter(s => s !== q)].slice(0, 5))} onClose={() => setOverlay(null)} onSelect={p => { setSelected(p); setOverlay('listing'); }}/>} 
 {overlay === 'list-room' && <ListRoomSheet onClose={() => setOverlay(null)} onPublish={l => { addListing(l); changeTab('For You'); setOverlay(null); setMessage('Your room is in the feed. It is saved on this device only.'); }}/>} 
 {overlay && overlay !== 'search' && overlay !== 'filters' && overlay !== 'list-room' && <ListingSheet key={`${selected.id}-${overlay}`} kind={overlay} listing={selected} location={location} saved={Boolean(saves[selected.id])} onSave={() => toggleSave(selected.id)} onClose={() => setOverlay(null)} onChange={setOverlay} notify={setMessage} onRequest={r => setRequests(prev => [...prev, r])}/>} 
 {message && <div role="status" className="toast"><Check/>{message}</div>}
 </main>;
}
