import * as Dialog from '@radix-ui/react-dialog';
import { X, BadgeCheck, MapPin, Heart, Bookmark, Star, Share2, MessageCircle, Home, ArrowUpRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Listing } from '@/lib/listings';
import { distanceAt, formatRand } from '@/lib/discovery';
import type { ReactNode } from 'react';
export type SheetKind = 'listing' | 'reviews' | 'contact' | 'share';
export function Sheet({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: ReactNode }) {
 return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}><Dialog.Portal><Dialog.Overlay className="overlay-backdrop"/><Dialog.Content className="sheet"><Dialog.Title className="sheet-title">{title}</Dialog.Title><Dialog.Description className="sheet-description">{description}</Dialog.Description><Button className="sheet-close" variant="media" size="icon" aria-label="Close" onClick={onClose}><X/></Button>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function initials(name: string) { return name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join(''); }
export function LandlordAvatar({ listing, className = '' }: { listing: Listing; className?: string }) {
 return <span role="img" aria-label={listing.landlord} className={`avatar avatar-initials ${className}`}>{initials(listing.landlord)}</span>;
}
function count(n: number) { return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n); }
export function FeedPost({ listing: p, index, total, location, liked, saved, onLike, onSave, onOpen }: { listing: Listing; index: number; total: number; location: string; liked: boolean; saved: boolean; onLike: () => void; onSave: () => void; onOpen: (kind: SheetKind) => void }) {
 const actions = [
  { Icon: Heart, label: 'Like', caption: count(p.likes + Number(liked)), click: onLike, active: liked ? 'liked' : '', pressed: liked },
  { Icon: Bookmark, label: 'Save room', caption: String(p.saves + Number(saved)), click: onSave, active: saved ? 'saved' : '', pressed: saved },
  { Icon: Star, label: 'Read reviews', caption: p.reviews ? String(p.rating) : 'New', click: () => onOpen('reviews') },
  { Icon: Share2, label: 'Share room', caption: 'Share', click: () => onOpen('share') },
  { Icon: MessageCircle, label: 'Contact landlord', caption: 'Contact', click: () => onOpen('contact') },
 ];
 return <article className="feed-post" data-listing={p.id} aria-label={`${p.name} listing`}>
  <img className="post-backdrop" src={p.image} alt="" aria-hidden="true" loading={index === 0 ? "eager" : "lazy"}/>
  <div className="post-frame">
  <img className="post-image" src={p.image} alt={`${p.category} to rent in ${p.location}`} width={1024} height={1536} loading={index === 0 ? 'eager' : 'lazy'}/>
  <div className="post-top"><span className="post-type"><Home/> {p.available.toUpperCase()}</span><span className="post-counter">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span></div>
  <div className="action-rail"><Button variant="media" className="avatar-button" aria-label={`About ${p.name}`} onClick={() => onOpen('listing')}><LandlordAvatar listing={p}/>{p.verified && <span className="avatar-badge"><Check/></span>}</Button>{actions.map(a => <div className="rail-action" key={a.label}><Button variant="media" size="icon" className={a.active} aria-label={a.label} aria-pressed={a.pressed} title={a.label} onClick={a.click}><a.Icon/></Button><span>{a.caption}</span></div>)}</div>
  <div className="provider-caption"><Button variant="media" className="caption-heading" onClick={() => onOpen('listing')}>{p.name}{p.verified && <BadgeCheck className="verified"/>}</Button><div className="caption-meta"><span className="category-label">{p.category}</span><span>·</span><MapPin size={11}/><span>{p.location}</span><span>·</span><span>{distanceAt(p, location)} km away</span></div><p className="caption-description">{p.description}</p><div className="caption-tags">#{p.category.toLowerCase()} #{p.location.toLowerCase()} #FindARoomFindAHome</div><div className="caption-rating"><Star/><strong>{p.reviews ? p.rating : 'New'}</strong><span>·</span><Button variant="media" className="review-link" onClick={() => onOpen('reviews')}>{p.reviews} tenant reviews</Button></div><div className="flex items-center"><Button className="contact-button" onClick={() => onOpen('contact')}><MessageCircle/> Contact landlord <ArrowUpRight/></Button><span className="caption-price">{formatRand(p.price)} / month</span></div></div>
  <div className="post-bottom"><span>{p.handle}</span></div>
  </div>
 </article>;
}
