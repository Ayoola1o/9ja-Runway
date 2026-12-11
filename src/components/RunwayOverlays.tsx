import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { X, Plus, Minus, Heart, Search, ArrowUpRight, Check } from 'lucide-react';
import {
  DEPARTMENTS,
  RUNWAY_ITEMS,
  RUNWAY_LOOKS,
  formatNaira,
  type Department,
  type RunwayItem,
  type RunwayLook,
} from '../data/runway';
import { SpriteCrop } from './SpriteCrop';

export type OverlayState =
  | null
  | { type: 'look'; lookIndex: number }
  | { type: 'item'; itemId: string }
  | { type: 'cart' }
  | { type: 'saved' }
  | { type: 'lookbook' }
  | { type: 'shop'; department: Department }
  | { type: 'maison' }
  | { type: 'search' }
  | { type: 'login' };

export interface CartEntry {
  itemId: string;
  size: string;
  qty: number;
}

interface RunwayOverlaysProps {
  overlay: OverlayState;
  onClose: () => void;
  onOpen: (next: OverlayState) => void;
  onJumpToLook: (lookIndex: number) => void;
  cart: CartEntry[];
  onAddToCart: (item: RunwayItem, size?: string) => void;
  onUpdateQty: (itemId: string, size: string, delta: number) => void;
  onRemoveFromCart: (itemId: string, size: string) => void;
  onClearCart: () => void;
  savedIds: string[];
  onToggleSave: (itemId: string) => void;
  memberEmail: string | null;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
}

export function RunwayOverlays({
  overlay,
  onClose,
  onOpen,
  onJumpToLook,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveFromCart,
  onClearCart,
  savedIds,
  onToggleSave,
  memberEmail,
  onSignIn,
  onSignOut,
}: RunwayOverlaysProps) {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [lookFilter, setLookFilter] = useState<'All' | 'Menswear' | 'Womenswear'>('All');
  const [query, setQuery] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [addedFlash, setAddedFlash] = useState<string | null>(null);

  useEffect(() => {
    if (!overlay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, onClose]);

  useEffect(() => {
    if (overlay?.type !== 'cart') setOrderRef(null);
    if (overlay?.type !== 'search') setQuery('');
  }, [overlay]);

  const itemMap = useMemo(() => {
    const map = new Map<string, RunwayItem>();
    for (const item of RUNWAY_ITEMS) map.set(item.id, item);
    return map;
  }, []);

  const getSize = (item: RunwayItem) => selectedSizes[item.id] ?? item.sizes[0];

  const handleAdd = (item: RunwayItem) => {
    onAddToCart(item, getSize(item));
    setAddedFlash(item.id);
    window.setTimeout(() => {
      setAddedFlash((curr) => (curr === item.id ? null : curr));
    }, 1100);
  };

  if (!overlay) return null;

  const isDrawer =
    overlay.type === 'cart' ||
    overlay.type === 'saved' ||
    overlay.type === 'look' ||
    overlay.type === 'item' ||
    overlay.type === 'login';

  const cartLines = cart
    .map((entry) => {
      const item = itemMap.get(entry.itemId);
      return item ? { ...entry, item } : null;
    })
    .filter((x): x is CartEntry & { item: RunwayItem } => x !== null);

  const subtotal = cartLines.reduce((sum, line) => sum + line.item.price * line.qty, 0);
  const savedItems = savedIds
    .map((id) => itemMap.get(id))
    .filter((x): x is RunwayItem => Boolean(x));

  const renderLookDrawer = (look: RunwayLook) => {
    const pieces = RUNWAY_ITEMS.filter((i) => i.lookIndex === look.index);
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#e6ebf0] px-7 py-5">
          <div>
            <p className="wide text-[10px] tracking-[0.18em] text-[#737b86]">
              Look {look.number}
            </p>
            <h2 className="wide mt-1 text-[13px] tracking-[0.14em] text-[#16191f]">
              {look.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-10 w-10 items-center justify-center text-[#16191f] transition-opacity hover:opacity-55"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          <div className="flex h-64 items-center justify-center bg-gradient-to-b from-[#edf3f8] to-[#f7f9fc] p-4">
            <SpriteCrop
              sprite={look.sprite}
              className="h-full w-full"
              label={`Look ${look.number} — ${look.title}`}
            />
          </div>

          <p className="mt-4 text-xs text-[#737b86]">
            <span>{look.silhouette}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{look.craft}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{look.origin}</span>
          </p>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#4f5661]">
            {look.note}
          </p>

          <div className="mt-7 divide-y divide-[#e6ebf0] border-t border-[#e6ebf0]">
            {pieces.map((piece) => {
              const saved = savedIds.includes(piece.id);
              const activeSize = getSize(piece);
              const flashed = addedFlash === piece.id;
              return (
                <div key={piece.id} className="py-5">
                  <div className="flex gap-4">
                    <div className="flex h-28 w-24 shrink-0 items-center justify-center bg-[#f3f6fa] p-2.5">
                      <SpriteCrop sprite={piece.sprite} className="h-full w-full" label={piece.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="wide text-[10.5px] leading-snug tracking-[0.14em] text-[#16191f]">
                          {piece.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onToggleSave(piece.id)}
                          aria-pressed={saved}
                          aria-label={saved ? `Remove ${piece.name} from saved` : `Save ${piece.name}`}
                          className="shrink-0 p-1 text-[#16191f] transition-opacity hover:opacity-65"
                        >
                          <Heart
                            className="h-4 w-4"
                            strokeWidth={1.4}
                            fill={saved ? '#d8a7a0' : 'none'}
                            stroke={saved ? '#b98179' : 'currentColor'}
                          />
                        </button>
                      </div>
                      <p className="tabular mt-1 text-[13px] text-[#737b86]">
                        {formatNaira(piece.price)}
                      </p>
                      <p className="mt-1.5 text-xs leading-normal text-[#737b86]">
                        {piece.fabric}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {piece.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSizes((s) => ({ ...s, [piece.id]: sz }))}
                        className={`min-w-[40px] border px-2.5 py-1.5 text-[11px] transition-colors ${
                          activeSize === sz
                            ? 'border-[#16191f] bg-[#16191f] text-white'
                            : 'border-[#dde3ea] text-[#16191f] hover:border-[#16191f]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(piece)}
                    className="wide mt-3.5 flex w-full items-center justify-center gap-2 border border-[#16191f] px-4 py-2.5 text-[9.5px] tracking-[0.16em] text-[#16191f] transition-colors hover:bg-[#16191f] hover:text-white"
                  >
                    {flashed ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Added to bag
                      </>
                    ) : (
                      'Add to bag'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#e6ebf0] bg-white px-7 py-5">
          <button
            type="button"
            onClick={() => {
              pieces.forEach((p) => onAddToCart(p, getSize(p)));
              onOpen({ type: 'cart' });
            }}
            className="wide w-full bg-[#16191f] px-5 py-3.5 text-[10px] tracking-[0.18em] text-white transition-opacity hover:opacity-85"
          >
            Add complete look · {formatNaira(pieces.reduce((s, p) => s + p.price, 0))}
          </button>
        </div>
      </div>
    );
  };

  const renderItemDrawer = (item: RunwayItem) => {
    const saved = savedIds.includes(item.id);
    const activeSize = getSize(item);
    const flashed = addedFlash === item.id;
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#e6ebf0] px-7 py-5">
          <p className="wide text-[10px] tracking-[0.18em] text-[#737b86]">
            Look {item.lookNumber} · {item.category}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-10 w-10 items-center justify-center text-[#16191f] transition-opacity hover:opacity-55"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          <div className="flex h-72 items-center justify-center bg-[#f3f6fa] p-6">
            <SpriteCrop sprite={item.sprite} className="h-full w-full" label={item.name} />
          </div>

          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="wide text-[13px] leading-snug tracking-[0.14em] text-[#16191f]">
                {item.name}
              </h2>
              <p className="tabular mt-2 text-[15px] text-[#737b86]">
                {formatNaira(item.price)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
              className="flex h-10 w-10 items-center justify-center border border-[#e6ebf0] transition-colors hover:border-[#16191f]"
            >
              <Heart
                className="h-4 w-4"
                strokeWidth={1.4}
                fill={saved ? '#d8a7a0' : 'none'}
                stroke={saved ? '#b98179' : 'currentColor'}
              />
            </button>
          </div>

          <div className="mt-5 space-y-2 border-y border-[#e6ebf0] py-4 text-[13px] text-[#4f5661]">
            <p>{item.fabric}</p>
            <p className="text-xs text-[#737b86]">
              Crafted in {item.origin} · Made to order and ready-to-wear
            </p>
          </div>

          <div className="mt-5">
            <p className="wide text-[9.5px] tracking-[0.16em] text-[#737b86]">Select size</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {item.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSizes((s) => ({ ...s, [item.id]: sz }))}
                  className={`min-w-[46px] border px-3 py-2 text-xs transition-colors ${
                    activeSize === sz
                      ? 'border-[#16191f] bg-[#16191f] text-white'
                      : 'border-[#dde3ea] text-[#16191f] hover:border-[#16191f]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onJumpToLook(item.lookIndex);
              onClose();
            }}
            className="mt-6 inline-flex items-center gap-1.5 border-b border-[#16191f] pb-1 wide text-[9.5px] tracking-[0.14em] text-[#16191f] transition-opacity hover:opacity-60"
          >
            View Look {item.lookNumber} on runway
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-t border-[#e6ebf0] px-7 py-5">
          <button
            type="button"
            onClick={() => handleAdd(item)}
            className="wide flex w-full items-center justify-center gap-2 bg-[#16191f] px-5 py-3.5 text-[10px] tracking-[0.18em] text-white transition-opacity hover:opacity-85"
          >
            {flashed ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                Added to bag
              </>
            ) : (
              'Add to bag'
            )}
          </button>
        </div>
      </div>
    );
  };

  const renderCartDrawer = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#e6ebf0] px-7 py-5">
        <h2 className="wide text-[12px] tracking-[0.16em] text-[#16191f]">
          Shopping bag ({cart.reduce((s, c) => s + c.qty, 0)})
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bag"
          className="flex h-10 w-10 items-center justify-center text-[#16191f] transition-opacity hover:opacity-55"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-7 py-6">
        {orderRef ? (
          <div className="flex h-full flex-col items-start justify-center py-10">
            <p className="wide text-[10px] tracking-[0.18em] text-[#737b86]">
              Reservation confirmed
            </p>
            <h3 className="wide mt-2 text-[16px] tracking-[0.14em] text-[#16191f]">
              Order {orderRef}
            </h3>
            <p className="mt-4 text-[13.5px] leading-relaxed text-[#4f5661]">
              Your Lagos atelier concierge has reserved these pieces. Fitting notes and courier dispatch timing will be shared shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="wide mt-7 border border-[#16191f] px-6 py-3 text-[9.5px] tracking-[0.16em] text-[#16191f] transition-colors hover:bg-[#16191f] hover:text-white"
            >
              Return to runway
            </button>
          </div>
        ) : cartLines.length === 0 ? (
          <div className="flex h-full flex-col items-start justify-center py-10">
            <p className="text-[14px] text-[#737b86]">Your shopping bag is currently empty.</p>
            <button
              type="button"
              onClick={() => onOpen({ type: 'shop', department: 'All' })}
              className="wide mt-5 border-b border-[#16191f] pb-1 text-[9.5px] tracking-[0.16em] text-[#16191f] transition-opacity hover:opacity-60"
            >
              Browse collection
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#e6ebf0]">
            {cartLines.map(({ item, size, qty }) => (
              <li key={`${item.id}-${size}`} className="flex gap-4 py-5 first:pt-0">
                <button
                  type="button"
                  onClick={() => onOpen({ type: 'item', itemId: item.id })}
                  className="flex h-24 w-20 shrink-0 items-center justify-center bg-[#f3f6fa] p-2"
                  aria-label={`View ${item.name}`}
                >
                  <SpriteCrop sprite={item.sprite} className="h-full w-full" />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="wide text-[10px] leading-snug tracking-[0.14em] text-[#16191f]">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(item.id, size)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs text-[#737b86] transition-colors hover:text-[#16191f]"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-[#737b86]">
                    Look {item.lookNumber} · Size {size}
                  </p>
                  <div className="mt-3.5 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#e6ebf0]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, size, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center text-[#16191f] hover:bg-[#f3f6fa]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="tabular w-7 text-center text-xs">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, size, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center text-[#16191f] hover:bg-[#f3f6fa]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="tabular text-[13px] text-[#16191f]">
                      {formatNaira(item.price * qty)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cartLines.length > 0 && !orderRef && (
        <div className="border-t border-[#e6ebf0] bg-white px-7 py-5">
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-[#737b86]">Subtotal</span>
            <span className="tabular font-medium text-[#16191f]">{formatNaira(subtotal)}</span>
          </div>
          <p className="mt-1.5 text-xs text-[#737b86]">
            Complimentary garment courier across Lagos and insured worldwide shipping.
          </p>
          <button
            type="button"
            onClick={() => {
              const code = `#9JR-${Math.floor(1000 + Math.random() * 9000)}`;
              setOrderRef(code);
              onClearCart();
            }}
            className="wide mt-4 w-full bg-[#16191f] px-5 py-3.5 text-[10px] tracking-[0.18em] text-white transition-opacity hover:opacity-85"
          >
            Reserve pieces
          </button>
        </div>
      )}
    </div>
  );

  const renderSavedDrawer = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#e6ebf0] px-7 py-5">
        <h2 className="wide text-[12px] tracking-[0.16em] text-[#16191f]">
          Saved ({savedItems.length})
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close saved items"
          className="flex h-10 w-10 items-center justify-center text-[#16191f] transition-opacity hover:opacity-55"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-7 py-6">
        {savedItems.length === 0 ? (
          <p className="text-[14px] text-[#737b86]">
            Tap the heart on any garment to save it to your private edit.
          </p>
        ) : (
          <ul className="divide-y divide-[#e6ebf0]">
            {savedItems.map((item) => (
              <li key={item.id} className="flex gap-4 py-5 first:pt-0">
                <button
                  type="button"
                  onClick={() => onOpen({ type: 'item', itemId: item.id })}
                  className="flex h-24 w-20 shrink-0 items-center justify-center bg-[#f3f6fa] p-2"
                >
                  <SpriteCrop sprite={item.sprite} className="h-full w-full" label={item.name} />
                </button>
                <div className="min-w-0 flex-1">
                  <h3 className="wide text-[10px] leading-snug tracking-[0.14em] text-[#16191f]">
                    {item.name}
                  </h3>
                  <p className="tabular mt-1 text-[13px] text-[#737b86]">
                    {formatNaira(item.price)}
                  </p>
                  <div className="mt-3.5 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onAddToCart(item, item.sizes[0])}
                      className="wide border-b border-[#16191f] pb-0.5 text-[9px] tracking-[0.14em] text-[#16191f] hover:opacity-60"
                    >
                      Add to bag
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(item.id)}
                      className="text-xs text-[#737b86] hover:text-[#16191f]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  const renderLoginDrawer = () => {
    const submit = (e: FormEvent) => {
      e.preventDefault();
      const trimmed = emailInput.trim();
      if (!trimmed) return;
      onSignIn(trimmed);
      setEmailInput('');
      onClose();
    };
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#e6ebf0] px-7 py-5">
          <h2 className="wide text-[12px] tracking-[0.16em] text-[#16191f]">Client access</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in"
            className="flex h-10 w-10 items-center justify-center text-[#16191f] transition-opacity hover:opacity-55"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 px-7 py-8">
          {memberEmail ? (
            <div>
              <p className="wide text-[10px] tracking-[0.16em] text-[#737b86]">Signed in as</p>
              <p className="mt-2 text-[14px] text-[#16191f]">{memberEmail}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-[#737b86]">
                Your saved looks and bag are stored locally in this browser.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="wide mt-7 border border-[#16191f] px-6 py-3 text-[9.5px] tracking-[0.16em] text-[#16191f] hover:bg-[#16191f] hover:text-white"
              >
                Sign out
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <p className="text-[13.5px] leading-relaxed text-[#4f5661]">
                Enter your email to keep a local client profile for private fittings and saved runway pieces.
              </p>
              <div>
                <label
                  htmlFor="nr-email"
                  className="wide block text-[9.5px] tracking-[0.16em] text-[#737b86]"
                >
                  Email address
                </label>
                <input
                  id="nr-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-2 w-full border-b border-[#16191f] bg-transparent py-2.5 text-[14px] text-[#16191f] placeholder:text-[#a4adb8]"
                />
              </div>
              <button
                type="submit"
                className="wide w-full bg-[#16191f] px-5 py-3.5 text-[10px] tracking-[0.18em] text-white transition-opacity hover:opacity-85"
              >
                Continue
              </button>
            </form>
          )}
        </div>
      </div>
    );
  };

  const renderLookbookOverlay = () => {
    const looks =
      lookFilter === 'All'
        ? RUNWAY_LOOKS
        : RUNWAY_LOOKS.filter((l) => l.silhouette === lookFilter);
    return (
      <div className="mx-auto flex h-full w-full max-w-[1380px] flex-col px-6 py-8 md:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e6ebf0] pb-5">
          <div>
            <h2 className="wide text-[16px] tracking-[0.16em] text-[#16191f]">
              Runway Index · 10 Looks
            </h2>
            <p className="mt-1 text-[13px] text-[#737b86]">
              Select any silhouette to bring it to the front of the runway line.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-[10px] tracking-[0.14em]" role="tablist">
              {(['All', 'Menswear', 'Womenswear'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={lookFilter === tab}
                  onClick={() => setLookFilter(tab)}
                  className={`wide pb-1 transition-colors ${
                    lookFilter === tab
                      ? 'border-b border-[#16191f] text-[#16191f]'
                      : 'text-[#a4adb8] hover:text-[#16191f]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lookbook"
              className="flex h-10 w-10 items-center justify-center text-[#16191f] hover:opacity-55"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="mt-7 grid flex-1 grid-cols-2 gap-x-5 gap-y-8 overflow-y-auto pb-8 sm:grid-cols-3 lg:grid-cols-5">
          {looks.map((look) => (
            <button
              key={look.index}
              type="button"
              onClick={() => {
                onJumpToLook(look.index);
                onClose();
              }}
              className="group flex flex-col text-left"
            >
              <div className="flex aspect-[3/4] w-full items-end justify-center bg-gradient-to-b from-[#edf3f8] to-[#f7f9fc] px-3 pt-4 pb-2">
                <SpriteCrop
                  sprite={look.sprite}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                  label={`Look ${look.number} — ${look.title}`}
                />
              </div>
              <p className="wide mt-3 text-[10px] tracking-[0.16em] text-[#16191f]">
                Look {look.number}
              </p>
              <p className="mt-1 text-[12.5px] text-[#4f5661]">{look.title}</p>
              <p className="mt-0.5 text-[11.5px] text-[#737b86]">
                {look.origin} · {look.silhouette}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const renderShopOverlay = (department: Department) => {
    const items =
      department === 'All'
        ? RUNWAY_ITEMS
        : RUNWAY_ITEMS.filter((i) => i.category === department);
    return (
      <div className="mx-auto flex h-full w-full max-w-[1380px] flex-col px-6 py-8 md:px-12">
        <div className="flex items-center justify-between gap-4 border-b border-[#e6ebf0] pb-5">
          <h2 className="wide text-[16px] tracking-[0.16em] text-[#16191f]">
            {department === 'All' ? 'Complete Collection' : department}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shop"
            className="flex h-10 w-10 items-center justify-center text-[#16191f] hover:opacity-55"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 pb-2">
          {(['All', ...DEPARTMENTS] as Department[]).map((dep) => (
            <button
              key={dep}
              type="button"
              onClick={() => onOpen({ type: 'shop', department: dep })}
              className={`wide pb-1 text-[10px] tracking-[0.14em] transition-colors ${
                department === dep
                  ? 'border-b border-[#16191f] text-[#16191f]'
                  : 'text-[#a4adb8] hover:text-[#16191f]'
              }`}
            >
              {dep}
            </button>
          ))}
        </div>

        <div className="mt-5 grid flex-1 grid-cols-2 gap-5 overflow-y-auto pb-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => {
            const saved = savedIds.includes(item.id);
            return (
              <article key={item.id} className="flex flex-col bg-[#f3f6fa] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#737b86]">Look {item.lookNumber}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                    className="p-1 text-[#16191f]"
                  >
                    <Heart
                      className="h-4 w-4"
                      strokeWidth={1.4}
                      fill={saved ? '#d8a7a0' : 'none'}
                      stroke={saved ? '#b98179' : 'currentColor'}
                    />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpen({ type: 'item', itemId: item.id })}
                  className="my-4 flex aspect-square items-center justify-center"
                >
                  <SpriteCrop
                    sprite={item.sprite}
                    className="h-full w-full transition-transform duration-300 hover:scale-105"
                    label={item.name}
                  />
                </button>
                <div className="mt-auto flex items-end justify-between gap-3">
                  <div>
                    <h3 className="wide text-[9.5px] leading-snug tracking-[0.14em] text-[#16191f]">
                      {item.name}
                    </h3>
                    <p className="tabular mt-1.5 text-[12.5px] text-[#737b86]">
                      {formatNaira(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item, item.sizes[0])}
                    aria-label={`Add ${item.name} to bag`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center text-[#16191f] transition-transform hover:rotate-90"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMaisonOverlay = () => (
    <div className="mx-auto flex h-full w-full max-w-[1040px] flex-col justify-between overflow-y-auto px-6 py-10 md:px-12">
      <div className="flex items-center justify-between border-b border-[#e6ebf0] pb-5">
        <p className="wide text-[11px] tracking-[0.18em] text-[#737b86]">The House · Lagos</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close house notes"
          className="flex h-10 w-10 items-center justify-center text-[#16191f] hover:opacity-55"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="my-10 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="wide text-[24px] leading-snug tracking-[0.14em] text-[#16191f] md:text-[30px]">
            Heritage cut for motion.
          </h2>
          <p className="mt-6 text-[15px] leading-[1.75] text-[#4f5661]">
            9ja Runway presents ten sculptural male and female ensembles uniting five living centers of Nigerian textile mastery. Each Agbada, Iro and Buba, Adire silk Bubu, and Aso-Oke gown is paced along one continuous luminous line so embroidery, drape, and proportion step forward without distraction.
          </p>
          <button
            type="button"
            onClick={() => onOpen({ type: 'lookbook' })}
            className="wide mt-8 border-b border-[#16191f] pb-1.5 text-[10px] tracking-[0.16em] text-[#16191f] transition-opacity hover:opacity-60"
          >
            Inspect all 10 looks
          </button>
        </div>

        <dl className="divide-y divide-[#e6ebf0] border-t border-[#e6ebf0] md:col-span-5">
          {[
            ['Iseyin & Ijebu-Ode', 'Narrow-strip hand-loomed Aso-Oke woven with champagne and emerald metallic thread.'],
            ['Abeokuta', 'Small-batch resist-dyed aubergine mulberry silk Adire finished with glass beadwork.'],
            ['Kano & Lagos', 'Ceremonial grand Agbada tailoring with geometric gold and silver bullion embroidery.'],
            ['Benin City', 'Four-tier natural red Edo coral collars and hand-forged hammered bronze hardware.'],
          ].map(([place, desc]) => (
            <div key={place} className="py-4">
              <dt className="wide text-[10px] tracking-[0.16em] text-[#16191f]">{place}</dt>
              <dd className="mt-1.5 text-[13px] leading-relaxed text-[#737b86]">{desc}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="border-t border-[#e6ebf0] pt-5 text-xs text-[#737b86]">
        Victoria Island Atelier, Lagos · Drag, scroll, or use arrow keys to walk the runway line.
      </p>
    </div>
  );

  const renderSearchOverlay = () => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? RUNWAY_ITEMS.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.category.toLowerCase().includes(q) ||
            i.fabric.toLowerCase().includes(q) ||
            i.origin.toLowerCase().includes(q) ||
            `look ${i.lookNumber}`.includes(q),
        )
      : RUNWAY_ITEMS.slice(0, 8);

    return (
      <div className="mx-auto flex h-full w-full max-w-[1040px] flex-col px-6 py-8 md:px-12">
        <div className="flex items-center gap-4 border-b border-[#16191f] pb-4">
          <Search className="h-4 w-4 shrink-0 text-[#737b86]" strokeWidth={1.5} />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Agbada, Gele, Adire, Edo coral, Kano..."
            aria-label="Search collection"
            className="w-full bg-transparent text-[15px] text-[#16191f] outline-none placeholder:text-[#a4adb8]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center text-[#16191f] hover:opacity-55"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="wide mt-5 text-[9.5px] tracking-[0.16em] text-[#737b86]">
          {q ? `${matches.length} matching piece${matches.length === 1 ? '' : 's'}` : 'Featured runway pieces'}
        </p>

        <div className="mt-4 grid flex-1 grid-cols-1 gap-4 overflow-y-auto pb-8 sm:grid-cols-2">
          {matches.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpen({ type: 'item', itemId: item.id })}
              className="flex items-center gap-4 bg-[#f3f6fa] p-4 text-left transition-colors hover:bg-[#e9eff6]"
            >
              <div className="flex h-20 w-16 shrink-0 items-center justify-center">
                <SpriteCrop sprite={item.sprite} className="h-full w-full" label={item.name} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-[#737b86]">
                  Look {item.lookNumber} · {item.origin}
                </p>
                <p className="wide mt-1 truncate text-[10px] tracking-[0.14em] text-[#16191f]">
                  {item.name}
                </p>
                <p className="tabular mt-1 text-[12.5px] text-[#4f5661]">
                  {formatNaira(item.price)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  if (isDrawer) {
    return (
      <div
        className="nr-backdrop fixed inset-0 z-[200] flex justify-end bg-[#16191f]/25 backdrop-blur-[2px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
      >
        <div className="nr-drawer h-full w-full max-w-[440px] bg-white shadow-2xl">
          {overlay.type === 'look' && renderLookDrawer(RUNWAY_LOOKS[overlay.lookIndex])}
          {overlay.type === 'item' && (() => {
            const found = itemMap.get(overlay.itemId);
            return found ? renderItemDrawer(found) : null;
          })()}
          {overlay.type === 'cart' && renderCartDrawer()}
          {overlay.type === 'saved' && renderSavedDrawer()}
          {overlay.type === 'login' && renderLoginDrawer()}
        </div>
      </div>
    );
  }

  return (
    <div
      className="nr-backdrop fixed inset-0 z-[200] bg-white/98 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      {overlay.type === 'lookbook' && renderLookbookOverlay()}
      {overlay.type === 'shop' && renderShopOverlay(overlay.department)}
      {overlay.type === 'maison' && renderMaisonOverlay()}
      {overlay.type === 'search' && renderSearchOverlay()}
    </div>
  );
}
