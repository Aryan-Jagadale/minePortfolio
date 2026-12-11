import { useEffect, useRef, useState } from 'react';

interface NavItem { href: string; label: string; short?: string }
interface Props {
  nav: readonly NavItem[];
  resume: string;
  email: string;
  initials: string;
  name: string;
}

// Floating navigation. The full markup is server-rendered (so it works without JavaScript);
// this island adds the scroll-spy highlight, the progress line and the rectangle -> pill morph.
export default function Dock({ nav, resume, email, initials, name }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const items = useRef(new Map<string, HTMLLIElement>());

  // Scroll-spy + progress + "scrolled" state.
  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const inView = new Set<string>();
    const atBottom = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 6;

    const recompute = () => {
      if (atBottom()) { setActive('#' + ids[ids.length - 1]); return; } // a short last section never reaches the trigger band
      const cur = ids.find((id) => inView.has(id));
      setActive(cur ? '#' + cur : null);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id);
        recompute();
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        navRef.current?.style.setProperty('--p', String(h > 0 ? Math.min(1, scrollY / h) : 0));
        setScrolled((prev) => (scrollY > 40 ? true : scrollY < 10 ? false : prev)); // hysteresis avoids flicker
        recompute();
        ticking = false;
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); };
  }, [nav]);

  // Slide the highlight pill under the active link.
  useEffect(() => {
    const movePill = () => {
      const pill = pillRef.current;
      if (!pill) return;
      const li = active ? items.current.get(active) : undefined;
      if (!li) { pill.style.opacity = '0'; return; }
      pill.style.opacity = '1';
      pill.style.width = li.offsetWidth + 'px';
      pill.style.transform = `translateX(${li.offsetLeft}px)`;
    };
    movePill();
    document.fonts?.ready.then(movePill); // widths change once the web font loads
    addEventListener('resize', movePill);
    return () => removeEventListener('resize', movePill);
  }, [active]);

  return (
    <nav ref={navRef} className={scrolled ? 'dock scrolled' : 'dock'} aria-label="Main">
      <a className="mark" href="#top" aria-label={`${initials}, ${name}, back to top`}>
        {initials}
      </a>
      <div className="links">
        <span ref={pillRef} className="pill" aria-hidden="true" />
        <ul>
          {nav.map((n) => (
            <li
              key={n.href}
              ref={(el) => {
                if (el) items.current.set(n.href, el);
                else items.current.delete(n.href);
              }}
            >
              <a href={n.href} aria-current={active === n.href ? 'true' : undefined}>
                {n.short ? (
                  <>
                    <span className="full">{n.label}</span>
                    <span className="short" aria-hidden="true">{n.short}</span>
                  </>
                ) : (
                  n.label
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <span className="sep" aria-hidden="true" />
      <a className="act ghost" href={resume} target="_blank" rel="noreferrer">
        Resume<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a className="act solid" href={`mailto:${email}`}>Email</a>
    </nav>
  );
}
