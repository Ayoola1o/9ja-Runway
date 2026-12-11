import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALL_SHEETS,
  DEPARTMENTS,
  KB,
  KF,
  KH,
  KO,
  KX,
  RUNWAY_ITEMS,
  RUNWAY_LOOKS,
  clamp,
  formatNaira,
  wrap,
  type RunwayItem,
} from './data/runway';
import { SpriteCrop } from './components/SpriteCrop';
import {
  RunwayOverlays,
  type CartEntry,
  type OverlayState,
} from './components/RunwayOverlays';

const LOOK_COUNT = RUNWAY_LOOKS.length;
const ITEM_COUNT = RUNWAY_ITEMS.length;
const STORAGE_CART = '9ja-runway-cart-v1';
const STORAGE_SAVED = '9ja-runway-saved-v1';
const STORAGE_MEMBER = '9ja-runway-member-v1';

const MODEL_RATIOS = RUNWAY_LOOKS.map(
  ({ sprite }) => (sprite.x1 - sprite.x0) / (sprite.y1 - sprite.y0),
);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const stageRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const rollRef = useRef<HTMLSpanElement | null>(null);
  const modelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const targetRef = useRef(0);
  const posRef = useRef(0);
  const dirtyRef = useRef(true);
  const activeLookRef = useRef(0);
  const overlayOpenRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [activeLook, setActiveLook] = useState(0);
  const [overlay, setOverlay] = useState<OverlayState>(null);
  const [cart, setCart] = useState<CartEntry[]>(() => readStorage(STORAGE_CART, []));
  const [savedIds, setSavedIds] = useState<string[]>(() => readStorage(STORAGE_SAVED, []));
  const [memberEmail, setMemberEmail] = useState<string | null>(() =>
    readStorage(STORAGE_MEMBER, null),
  );

  overlayOpenRef.current = overlay !== null;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // ignore storage quota failures
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota failures
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MEMBER, JSON.stringify(memberEmail));
    } catch {
      // ignore storage quota failures
    }
  }, [memberEmail]);

  const handleAddToCart = useCallback((item: RunwayItem, size?: string) => {
    const chosen = size ?? item.sizes[0];
    setCart((prev) => {
      const idx = prev.findIndex((e) => e.itemId === item.id && e.size === chosen);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { itemId: item.id, size: chosen, qty: 1 }];
    });
  }, []);

  const handleUpdateQty = useCallback((itemId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.itemId === itemId && e.size === size ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0),
    );
  }, []);

  const handleRemoveFromCart = useCallback((itemId: string, size: string) => {
    setCart((prev) => prev.filter((e) => !(e.itemId === itemId && e.size === size)));
  }, []);

  const handleToggleSave = useCallback((itemId: string) => {
    setSavedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  }, []);

  const jumpToLook = useCallback((lookIndex: number) => {
    const current = Math.round(targetRef.current);
    const currMod = wrap(current, LOOK_COUNT);
    let delta = lookIndex - currMod;
    if (delta > LOOK_COUNT / 2) delta -= LOOK_COUNT;
    if (delta < -LOOK_COUNT / 2) delta += LOOK_COUNT;
    targetRef.current = current + delta;
    dirtyRef.current = true;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const rail = railRef.current;
    const ring = ringRef.current;
    const roll = rollRef.current;
    if (!stage || !rail || !ring || !roll) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cache = RUNWAY_LOOKS.map(() => ({ f: '', o: '', v: '', z: '' }));

    let W = 0;
    let H = 0;
    let base = 0;
    let cardS = 0;
    let side = false;
    let last = 0;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let down = false;
    let sx = 0;
    let st = 0;
    let moved = 0;
    let wheelTimer = 0;
    let rafId = 0;

    const size = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      base = H * 1.2;
      side = window.innerWidth <= 820;

      for (let i = 0; i < LOOK_COUNT; i++) {
        const el = modelRefs.current[i];
        if (!el) continue;
        el.style.width = `${base * MODEL_RATIOS[i]}px`;
        el.style.height = `${base}px`;
      }

      cardS = side ? 160 : rail.clientHeight / 3;
      for (let i = 0; i < ITEM_COUNT; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        card.style.height = side ? '100%' : `${cardS}px`;
      }

      const firstRow = roll.firstElementChild as HTMLElement | null;
      if (firstRow) {
        roll.style.setProperty('--h', String(firstRow.getBoundingClientRect().height));
      }
      dirtyRef.current = true;
    };

    const paint = () => {
      const p = posRef.current;
      const portrait = W < H;
      for (let i = 0; i < LOOK_COUNT; i++) {
        const el = modelRefs.current[i];
        if (!el) continue;

        let d = wrap(i - p, LOOK_COUNT);
        if (d > LOOK_COUNT - 1) d -= LOOK_COUNT;

        const visible = d > -1 && d < 5;
        const visStr = visible ? 'visible' : 'hidden';
        if (visStr !== cache[i].v) {
          cache[i].v = visStr;
          el.style.visibility = visStr;
          el.style.pointerEvents = visible ? 'auto' : 'none';
        }
        if (!visible) {
          if (cache[i].o !== '0') {
            cache[i].o = '0';
            el.style.opacity = '0';
          }
          if (cache[i].f !== 'none') {
            cache[i].f = 'none';
            el.style.filter = 'none';
          }
          if (cache[i].z !== '0') {
            cache[i].z = '0';
            el.style.zIndex = '0';
          }
          continue;
        }

        const k = clamp(d + 1, 0, 6);
        const a = Math.floor(k);
        const b = Math.min(6, a + 1);
        const t = k - a;
        const mix = (arr: readonly number[]) => arr[a] + (arr[b] - arr[a]) * t;

        const kxA = a === 0 && portrait ? 1.42 : KX[a];
        const kxB = b === 0 && portrait ? 1.42 : KX[b];
        const centerX = kxA + (kxB - kxA) * t;

        const h = mix(KH) * H;
        const s = h / base;
        const w = h * MODEL_RATIOS[i];
        const x = centerX * W - w / 2;
        const y = mix(KF) * H - h;

        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;

        const blurPx = s > 0 ? mix(KB) / s : 0;
        const fs = blurPx < 0.2 ? 'none' : `blur(${blurPx.toFixed(1)}px)`;
        const op = mix(KO).toFixed(3);
        const zStr = String(1000 - Math.round(d * 100));

        if (fs !== cache[i].f) {
          cache[i].f = fs;
          el.style.filter = fs;
        }
        if (op !== cache[i].o) {
          cache[i].o = op;
          el.style.opacity = op;
        }
        if (zStr !== cache[i].z) {
          cache[i].z = zStr;
          el.style.zIndex = zStr;
        }
      }

      const track = cardS * ITEM_COUNT;
      for (let i = 0; i < ITEM_COUNT; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        let offset = wrap(i * cardS - p * 2 * cardS, track);
        if (offset > track - cardS) offset -= track;
        card.style.transform = side
          ? `translate3d(${offset.toFixed(1)}px,0,0)`
          : `translate3d(0,${offset.toFixed(1)}px,0)`;
      }

      const firstRow = roll.firstElementChild as HTMLElement | null;
      const rowH = firstRow ? firstRow.getBoundingClientRect().height : 38;
      roll.style.transform = `translate3d(0,${(-wrap(p, LOOK_COUNT) * rowH).toFixed(2)}px,0)`;

      const snapped = wrap(Math.round(p), LOOK_COUNT);
      if (snapped !== activeLookRef.current) {
        activeLookRef.current = snapped;
        setActiveLook(snapped);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - last) || 16;
      last = now;
      const prev = posRef.current;
      const target = targetRef.current;

      if (calm) {
        posRef.current = target;
      } else {
        posRef.current += (target - prev) * (1 - Math.exp(-dt * 0.0072));
      }
      if (Math.abs(target - posRef.current) < 0.0004) {
        posRef.current = target;
      }
      if (posRef.current !== prev || dirtyRef.current) {
        dirtyRef.current = false;
        paint();
      }

      cx += (mx - cx) * 0.32;
      cy += (my - cy) * 0.32;
      ring.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const pullSpan = () => Math.max(150, W * 0.2);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        const r = stage.getBoundingClientRect();
        mx = cx = e.clientX - r.left;
        my = cy = e.clientY - r.top;
        ring.classList.add('show');
      }
    };

    const onLeave = () => {
      ring.classList.remove('show');
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (e.pointerType === 'mouse' && !down) {
        const overAction = Boolean((e.target as HTMLElement | null)?.closest('button, a'));
        ring.classList.toggle('show', !overAction);
      }
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      targetRef.current = st + dx / pullSpan();
    };

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      down = true;
      sx = e.clientX;
      st = targetRef.current;
      moved = 0;
      stage.setPointerCapture(e.pointerId);
      ring.classList.add('drag');
    };

    const onRelease = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      ring.classList.remove('drag');
      if (moved < 6) {
        const hit = document
          .elementsFromPoint(e.clientX, e.clientY)
          .find((el) => el instanceof HTMLElement && el.classList.contains('m')) as
          | HTMLElement
          | undefined;
        if (hit?.dataset.i !== undefined) {
          let d = wrap(Number(hit.dataset.i) - targetRef.current, LOOK_COUNT);
          d = Math.round(d);
          if (d > 0 && d < 6) {
            targetRef.current = Math.round(targetRef.current) + d;
          }
        }
      } else {
        targetRef.current = Math.round(targetRef.current);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (overlayOpenRef.current) return;
      e.preventDefault();
      targetRef.current += clamp(e.deltaY + e.deltaX, -120, 120) / 420;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
      }, 150);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (overlayOpenRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current) + 1;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current) - 1;
      }
    };

    window.addEventListener('resize', size);
    window.addEventListener('keydown', onKeyDown);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointerup', onRelease);
    stage.addEventListener('pointercancel', onRelease);
    stage.addEventListener('wheel', onWheel, { passive: false });
    rail.addEventListener('wheel', onWheel, { passive: false });

    size();
    paint();
    rafId = window.requestAnimationFrame(tick);

    let cancelled = false;
    const finishLoad = () => {
      if (cancelled) return;
      size();
      paint();
      setReady(true);
    };
    const safetyTimer = window.setTimeout(finishLoad, 2500);
    Promise.all(
      ALL_SHEETS.map((src) => {
        const img = new Image();
        img.src = src;
        return img.decode().catch(() => undefined);
      }),
    )
      .then(() => document.fonts.ready)
      .then(finishLoad);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      window.clearTimeout(wheelTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', size);
      window.removeEventListener('keydown', onKeyDown);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerup', onRelease);
      stage.removeEventListener('pointercancel', onRelease);
      stage.removeEventListener('wheel', onWheel);
      rail.removeEventListener('wheel', onWheel);
    };
  }, []);

  const cartCount = cart.reduce((sum, entry) => sum + entry.qty, 0);
  const currentLook = RUNWAY_LOOKS[activeLook];

  return (
    <div className="page">
      <header className="nr-header">
        <div className="r1">
          <button
            type="button"
            className="brand wide"
            aria-label="9ja Runway home"
            onClick={() => {
              setOverlay(null);
              jumpToLook(0);
            }}
          >
            9ja Runway
          </button>

          <nav className="tabs wide" aria-label="Sections">
            <button
              type="button"
              className={overlay === null ? 'on' : undefined}
              aria-current={overlay === null ? 'page' : undefined}
              onClick={() => setOverlay(null)}
            >
              Runway
            </button>
            <button
              type="button"
              className={overlay?.type === 'maison' ? 'on' : undefined}
              onClick={() => setOverlay({ type: 'maison' })}
            >
              The Maison
            </button>
            <button
              type="button"
              className={overlay?.type === 'lookbook' ? 'on' : undefined}
              onClick={() => setOverlay({ type: 'lookbook' })}
            >
              Lookbook
            </button>
            <button
              type="button"
              className={overlay?.type === 'shop' ? 'on' : undefined}
              onClick={() => setOverlay({ type: 'shop', department: 'All' })}
            >
              Shop
            </button>
          </nav>

          <div className="acct wide">
            <button type="button" onClick={() => setOverlay({ type: 'login' })}>
              {memberEmail ? memberEmail.split('@')[0] : 'Login'}
            </button>
            <button
              type="button"
              aria-label="Search collection"
              onClick={() => setOverlay({ type: 'search' })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m15.5 15.5 5 5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={`Saved pieces (${savedIds.length})`}
              onClick={() => setOverlay({ type: 'saved' })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" />
              </svg>
            </button>
            <button
              type="button"
              aria-label={`Shopping bag (${cartCount})`}
              onClick={() => setOverlay({ type: 'cart' })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 8h14l1 13H4Z" />
                <path d="M9 10V6a3 3 0 0 1 6 0v4" />
              </svg>
            </button>
            <button
              type="button"
              className="tabular"
              onClick={() => setOverlay({ type: 'cart' })}
            >
              Cart ({cartCount})
            </button>
          </div>
        </div>

        <nav className="r2 wide" aria-label="Departments">
          {DEPARTMENTS.map((dep) => (
            <button
              key={dep}
              type="button"
              onClick={() => setOverlay({ type: 'shop', department: dep })}
            >
              {dep}
            </button>
          ))}
        </nav>
      </header>

      <main className="nr-main">
        <section
          ref={stageRef}
          className="stage"
          aria-label="9ja Runway looks. Drag, scroll, or use the arrow keys to change look."
          tabIndex={0}
        >
          <div className="line">
            {RUNWAY_LOOKS.map((look, i) => (
              <div
                key={look.number}
                ref={(el) => {
                  modelRefs.current[i] = el;
                }}
                className="m"
                data-i={i}
              >
                <SpriteCrop sprite={look.sprite} />
              </div>
            ))}
          </div>

          <div className="intro">
            <h2 className="wide">Lagos Couture 2027</h2>
            <p>
              A study in heritage and poise. Ten bespoke Agbada and Nigerian native silhouettes
              woven in Aso-Oke, silk Adire, and fine lace, crafted for the modern runway.
            </p>
          </div>

          <div className="tag">
            <div className="look wide tabular" aria-live="polite">
              <span>Look</span>
              <span className="win">
                <span ref={rollRef} className="roll">
                  {RUNWAY_LOOKS.map((l) => (
                    <b key={l.number}>{l.number}</b>
                  ))}
                  <b>{RUNWAY_LOOKS[0].number}</b>
                </span>
              </span>
            </div>
            <p className="look-title">
              {currentLook.title} · {currentLook.origin}
            </p>
            <button
              type="button"
              className="shop wide"
              onClick={() => setOverlay({ type: 'look', lookIndex: activeLook })}
            >
              Shop the look
            </button>
          </div>

          <div ref={ringRef} className="ring" aria-hidden="true" />
        </section>

        <aside ref={railRef} className="rail" aria-label="Pieces in this look">
          {RUNWAY_ITEMS.map((item, i) => {
            const saved = savedIds.includes(item.id);
            return (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={i % 2 === 1 ? 'card alt' : 'card'}
              >
                <button
                  type="button"
                  className="fav"
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                  onClick={() => handleToggleSave(item.id)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="shot"
                  aria-label={`Inspect ${item.name}`}
                  onClick={() => setOverlay({ type: 'item', itemId: item.id })}
                >
                  <SpriteCrop sprite={item.sprite} />
                </button>

                <div className="meta">
                  <h3 className="wide">{item.name}</h3>
                  <span className="tabular">{formatNaira(item.price)}</span>
                  <button
                    type="button"
                    className="add"
                    aria-label={`Add ${item.name} to cart`}
                    onClick={() => handleAddToCart(item)}
                  />
                </div>
              </article>
            );
          })}
        </aside>
      </main>

      <div className={ready ? 'wait gone' : 'wait'} aria-hidden="true" />

      <RunwayOverlays
        overlay={overlay}
        onClose={() => setOverlay(null)}
        onOpen={setOverlay}
        onJumpToLook={jumpToLook}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={() => setCart([])}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        memberEmail={memberEmail}
        onSignIn={setMemberEmail}
        onSignOut={() => setMemberEmail(null)}
      />
    </div>
  );
}
