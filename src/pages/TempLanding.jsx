import { useEffect, useRef, useState } from "react";
import { markPageReady } from "../components/layout/RouteCurtain";

/**
 * Temporary landing page — "The Luxury Bedroom Suite"
 * Parallax, premium-theme style layout in a warm palette (no blue).
 * Main focus: one luxury bedroom suite that brings together every Home Living Decor segment:
 * Luxury Bedding · Window Curtains · Decor, Sculpture & Wall Art · Lighting · Furnishings · Rugs
 *
 * All text and photos come from WP Admin → Home Page → "Temporary Landing Page"
 * (REST: /wp-json/sleepstore/v1/home → landing). Only real photos are used: an empty photo slot
 * shows a plain warm colour block, never an illustration.
 */

// Your WordPress address — same as in App.jsx
const WP_URL = (import.meta.env.VITE_WP_URL || "https://sleepbonanza.com").replace(/\/$/, "");

/* Warm palette */
const C = {
  bg: "#F2ECE4",
  paper: "#FAF6F0",
  sand: "#E6DACB",
  ink: "#2E2520",
  muted: "#74675C",
  blush: "#E8C9B6",
  terra: "#A65F3E",
  cocoa: "#3B2A21",
  cream: "#F2ECE4",
  dim: "#C2B2A3",
};
const FONT = "'Urbanist', 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif";
const PAD = "clamp(20px,5.55vw,80px)";

const DEFAULTS = {
  heroEyebrow: "Home Living Decor",
  heroTitle: "The luxury bedroom suite.",
  heroText: "Bedding, curtains, art, lighting, furnishings and rugs, layered into one warm and restful room.",
  heroCtaLabel: "Explore the suite",
  introText: "Soft linen, golden light and natural textures. Six collections come together in one luxury bedroom suite, and every piece is chosen to feel like it belongs.",
  parallaxEyebrow: "Home Living Decor",
  parallaxTitle: "Warmth, layered room by room",
  parallaxText: "Earthy tones, rich textures and quiet details, gathered for slower evenings.",
  bannerTitle: "A warmer home starts in one room.",
  signupTitle: "Join the private list",
  signupText: "New arrivals and members-only offers from every corner of the suite, straight to your inbox.",
  signupButton: "Sign up",
  footerText: `© ${new Date().getFullYear()} Sleep Bonanza. All rights reserved.`,
};

const SLIDE_CAPTIONS = [
  ["The bedroom suite", "Bedding · Lighting · Decor"],
  ["Layered bedding", "Luxury Bedding"],
  ["The quiet corner", "Furnishings & Lighting"],
];

const SEGMENTS = [
  { id: "bedding", nav: "Bedding", title: "Luxury Bedding", text: "Linens, duvets, pillows" },
  { id: "curtains", nav: "Curtains", title: "Window Curtains", text: "Drapes and soft sheers" },
  { id: "decor", nav: "Decor & Art", title: "Decor, Sculpture & Wall Art", text: "Art, sculpture, objects" },
  { id: "lighting", nav: "Lighting", title: "Lighting", text: "Table and floor lamps" },
  { id: "furnishings", nav: "Furnishings", title: "Furnishings", text: "Bedside tables, benches, chairs" },
  { id: "rugs", nav: "Rugs", title: "Rugs", text: "Warm tones, rich textures" },
];

const has = (img) => !!img?.src;

export function TempLanding({ content }) {
  const c = content || {};
  const t = (k) => (typeof c[k] === "string" && c[k].trim()) || DEFAULTS[k];

  const segments = SEGMENTS.map((d, i) => {
    const s = (c.segments || [])[i] || {};
    return {
      ...d,
      n: String(i + 1).padStart(2, "0"),
      title: (s.title || "").trim() || d.title,
      text: (s.text || "").trim() || d.text,
      image: has(s.image) ? s.image : null,
      pin: Array.isArray(s.pin) ? s.pin : null,
    };
  });

  const captions = String(c.slideCaptions || "")
    .split(/\r?\n/)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p[0]);
  const slides = [c.heroImage, c.heroImage2, c.heroImage3]
    .map((img, i) => (has(img) ? { image: img, pins: i === 0, caption: captions[i] || SLIDE_CAPTIONS[i] } : null))
    .filter(Boolean);

  const lookbook = (c.lookbook || []).filter(has);
  const gallery = lookbook.length ? lookbook : segments.map((s) => s.image).filter(Boolean);

  useEffect(() => {
    markPageReady(); // let the preloader finish
    if (!document.getElementById("ss-landing-fonts")) {
      const l = document.createElement("link");
      l.id = "ss-landing-fonts";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700&display=swap";
      document.head.appendChild(l);
    }
  }, []);

  return (
    <div className="ss-landing" style={{ position: "relative", fontFamily: FONT, color: C.ink, background: C.bg, WebkitFontSmoothing: "antialiased", overflowX: "clip" }}>
      <style>{CSS}</style>

      <Header email={c.contactEmail} segments={segments} feature={segments[3]} />

      <HeroTitle title={t("heroTitle")} text={t("heroText")} />
      <Slideshow slides={slides} segments={segments} />

      <main>
        <Intro text={t("introText")} cta={t("heroCtaLabel")} />
        <Suite segments={segments} email={c.contactEmail} />
        <Duo
          signupTitle={t("signupTitle")}
          signupText={t("signupText")}
          eyebrow={t("parallaxEyebrow")}
          title={t("parallaxTitle")}
          text={t("parallaxText")}
          image={has(c.parallaxImage) ? c.parallaxImage : segments[3].image}
        />
        <Marquee words={segments.map((s) => s.nav)} />
        <Banner image={has(c.bannerImage) ? c.bannerImage : slides[0]?.image} title={t("bannerTitle")} />
        <LookBook images={gallery} />
      </main>

      <Footer
        images={gallery}
        email={c.contactEmail}
        phone={c.contactPhone}
        line={t("footerText")}
        segments={segments}
        signupTitle={t("signupTitle")}
        signupText={t("signupText")}
        button={t("signupButton")}
      />
    </div>
  );
}

/* ================================================================ */
/* Helpers                                                           */
/* ================================================================ */

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });

/** Moves an element relative to its parent while scrolling. speed > 0 = slower than the page */
function useParallax(speed) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion()) return;
    const box = el.parentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const d = -(r.top + r.height / 2 - window.innerHeight / 2) * speed;
      el.style.transform = `translate3d(0,${d.toFixed(1)}px,0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed]);
  return ref;
}

/** Fade-up when scrolled into view */
function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion() || !("IntersectionObserver" in window)) return el.classList.add("is-in");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`ss-rv ${className}`} style={{ ...style, transitionDelay: `${delay}ms`, "--d": `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

/** A real photo that fills its box. No photo = plain warm block. image.focus = [x%, y%] from WP Admin */
function Photo({ image, sizes = "100vw", position = "50% 50%", eager = false, className = "", fit = "cover" }) {
  if (!has(image)) return <span className="ss-empty" aria-hidden="true" />;
  // "Image position" chosen in WP Admin (the part that must stay visible) wins over the default.
  // With object-position x% y%, the image's x%/y% point sits exactly at the box's x%/y% point,
  // so zooming around that same spot keeps the chosen point in place.
  const focus = Array.isArray(image.focus) && image.focus.length === 2 ? image.focus : null;
  if (focus) position = `${focus[0]}% ${focus[1]}%`;
  const zoom = image.zoom > 1 ? Math.min(3, image.zoom) : 1;
  const img = (
    <img
      src={image.src}
      srcSet={image.srcset || undefined}
      sizes={sizes}
      alt={image.alt || ""}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: fit, objectPosition: position }}
    />
  );
  if (zoom === 1) return img;
  return (
    <span className="absolute inset-0 block" style={{ transform: `scale(${zoom})`, transformOrigin: position }}>
      {img}
    </span>
  );
}

/** Photo inside a box, drifting slower than the page.
    A photo with a chosen point (or zoom) stays still, so that point is always inside the box. */
function ParallaxPhoto({ image, speed = 0.12, sizes, position }) {
  const pinned = has(image) && (Array.isArray(image.focus) || image.zoom > 1);
  const ref = useParallax(pinned ? 0 : speed);
  return (
    <div ref={ref} style={pinned ? { position: "absolute", inset: 0 } : { position: "absolute", left: 0, right: 0, top: "-12%", height: "124%" }}>
      <Photo image={image} sizes={sizes} position={position} />
    </div>
  );
}

const Icon = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  menu: <path d="M4 9h16M4 15h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
};
function Svg({ d, size = 22 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {d}
    </svg>
  );
}

function Pill({ children, onClick, href, dark = true, light }) {
  const style = {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    padding: "0 26px",
    borderRadius: 26,
    background: light ? C.cream : dark ? C.ink : "transparent",
    color: light ? C.ink : dark ? C.cream : C.ink,
    border: dark || light ? 0 : `1px solid ${C.ink}`,
    fontSize: 17,
    fontWeight: 600,
    whiteSpace: "nowrap",
  };
  const inner = (
    <>
      {children}
      <Svg d={Icon.arrow} />
    </>
  );
  return href ? (
    <a href={href} className="ss-pill" style={style}>{inner}</a>
  ) : (
    <button type="button" onClick={onClick} className="ss-pill" style={style}>{inner}</button>
  );
}

function SectionHead({ title, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 pb-11">
      <Reveal as="h2" className="m-0 text-[clamp(38px,4.6vw,66px)] font-semibold leading-[1.02] tracking-[-0.025em]">
        {title}
      </Reveal>
      {children}
    </div>
  );
}

function TextLink({ children, onClick, href }) {
  const cls = "ss-textlink inline-flex min-h-[44px] items-center gap-2.5 text-[17px] font-semibold";
  return href ? (
    <a href={href} className={cls}>{children}<Svg d={Icon.arrow} /></a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>{children}<Svg d={Icon.arrow} /></button>
  );
}

/* ================================================================ */
/* Header + menu                                                     */
/* ================================================================ */

function Header({ email, segments, feature }) {
  const [open, setOpen] = useState(false);
  const go = (id) => {
    setOpen(false);
    scrollToId(id);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="relative z-20 flex h-[88px] items-center justify-between gap-6" style={{ paddingInline: PAD }}>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="whitespace-nowrap text-[25px] font-bold tracking-[-0.03em]">
          Sleep Bonanza
        </button>
        <nav aria-label="The suite" className="hidden items-center gap-8 text-[17px] font-medium xl:flex">
          {segments.map((s) => (
            <button key={s.id} type="button" onClick={() => go(`seg-${s.id}`)} className="ss-textlink">
              {s.nav}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {email && (
            <a href={`mailto:${email}`} aria-label="Email us" className="ss-textlink hidden h-11 items-center gap-2 px-2 text-[16px] font-semibold sm:flex">
              <Svg d={Icon.mail} />
              Contact
            </a>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-12 w-12 place-items-center rounded-full"
            style={{ background: C.sand }}
          >
            <Svg d={open ? Icon.close : Icon.menu} />
          </button>
        </div>
      </header>

      {open && (
        <div className="ss-drop absolute inset-x-0 top-[88px] z-30" style={{ background: C.paper, paddingInline: PAD, paddingBlock: "52px 60px", boxShadow: "0 40px 60px -40px rgba(46,37,32,.45)" }}>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="text-[15px] font-semibold" style={{ color: C.muted }}>The suite</div>
              <div className="mt-4 flex flex-col">
                {segments.map((s) => (
                  <button key={s.id} type="button" onClick={() => go(`seg-${s.id}`)} className="ss-textlink py-1.5 text-left text-[26px] leading-[1.3]">
                    {s.title}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3">
              <div className="text-[15px] font-semibold" style={{ color: C.muted }}>Stay in touch</div>
              <div className="mt-4 flex flex-col gap-2 text-[18px]">
                <button type="button" onClick={() => go("signup")} className="ss-textlink py-1.5 text-left">Join the private list</button>
                {email && <a href={`mailto:${email}`} className="ss-textlink py-1.5">{email}</a>}
              </div>
            </div>
            {has(feature.image) && (
              <button type="button" onClick={() => go(`seg-${feature.id}`)} className="ss-zoom flex flex-col gap-3.5 text-left lg:col-span-4">
                <span className="relative block h-[300px] overflow-hidden">
                  <Photo image={feature.image} sizes="33vw" />
                </span>
                <span className="text-[22px] font-semibold">{feature.title}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ================================================================ */
/* Hero: big title + slideshow of the bedroom suite (with segment points) */
/* ================================================================ */

function HeroTitle({ title, text }) {
  const words = title.trim().split(/\s+/);
  const cut = Math.max(1, Math.floor(words.length / 2));
  return (
    <section aria-label="Intro" className="relative" style={{ paddingInline: PAD }}>
      <div className="relative z-[2] pt-6">
        <h1 className="m-0 text-[clamp(54px,11.1vw,160px)] font-semibold leading-[0.9] tracking-[-0.045em]">
          <span className="ss-rise block">{words.slice(0, cut).join(" ")}</span>
          <span className="ss-rise ss-l2 block whitespace-nowrap pb-8 lg:pb-10">
            {words.slice(cut).join(" ")}
          </span>
        </h1>
      </div>
      <p className="m-0 mt-6 max-w-[300px] text-[19px] leading-[1.4] lg:absolute lg:top-11 lg:mt-0 lg:w-[290px]" style={{ right: PAD }}>
        {text}
      </p>
    </section>
  );
}

function Slideshow({ slides, segments }) {
  const [st, setSt] = useState({ i: 0, prev: null, dir: 1 });
  const [hold, setHold] = useState(false);
  const [pin, setPin] = useState(null);
  const n = slides.length;
  const { i, prev } = st;
  const auto = n > 1 && !reduceMotion();

  const go = (d) => setSt((x) => ({ i: (x.i + d + n) % n, prev: x.i, dir: d }));
  const cur = slides[i];

  // The slider takes the shape of the first (bedroom suite) photo, so that photo is never cropped.
  const ratioOf = (img) => (img?.width && img?.height ? img.width / img.height : 16 / 9);
  const ratio = Math.min(2.6, Math.max(1.2, ratioOf(slides[0]?.image)));

  return (
    <div className="relative" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: String(ratio), background: C.cocoa }}>
        {slides.map((s, k) => {
          // a photo with a different shape is shown whole, over a soft blurred copy of itself
          const whole = Math.abs(ratioOf(s.image) - ratio) / ratio > 0.06;
          const on = k === i;
          const out = k === prev && !on;
          return (
            <div
              key={k}
              className={`absolute inset-0 overflow-hidden ${on && prev !== null ? "ss-in" : ""}`}
              style={{ zIndex: on ? 2 : out ? 1 : 0, visibility: on || out ? "visible" : "hidden" }}
              aria-hidden={!on}
            >
              <div className={`ss-inner absolute inset-0 ${on || out ? "ss-zooming" : ""}`}>
                {whole && (
                  <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
                    <img src={s.image.src} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover", filter: "blur(28px) saturate(1.1)", transform: "scale(1.15)", opacity: 0.8 }} />
                  </div>
                )}
                <Photo image={s.image} eager={k === 0} fit={whole ? "contain" : "cover"} />
                {s.pins && <Pins image={s.image} segments={segments} active={pin} setActive={setPin} visible={on} />}
              </div>
            </div>
          );
        })}

        {cur && (
          <button
            type="button"
            onClick={() => scrollToId("suite")}
            className="absolute bottom-8 z-10 hidden w-[260px] flex-col gap-1 overflow-hidden px-[22px] py-5 text-left md:flex"
            style={{ right: PAD, background: C.paper }}
          >
            <span key={`t${i}`} className="ss-cap text-[19px] font-semibold leading-[1.2]">{cur.caption[0]}</span>
            <span key={`s${i}`} className="ss-cap ss-cap2 text-[16px]" style={{ color: C.muted }}>{cur.caption[1] || ""}</span>
          </button>
        )}
      </div>

      {n > 1 && (
        <div className="z-10 flex items-center gap-3.5 py-4 pr-7 md:absolute md:bottom-[-1px] md:left-0 md:py-[18px]" style={{ background: C.bg, paddingLeft: PAD }}>
          <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className="ss-circle grid h-[52px] w-[52px] place-items-center rounded-full border" style={{ borderColor: C.ink }}>
            <Svg d={Icon.back} />
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(1)} className="ss-circle grid h-[52px] w-[52px] place-items-center rounded-full border" style={{ borderColor: C.ink }}>
            <Svg d={Icon.arrow} />
          </button>
          <span className="whitespace-nowrap pl-2 text-[17px] font-semibold tabular-nums">
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          {auto && (
            // progress line: when it fills, the next slide comes in (pauses while the mouse is on the slider)
            <span className="relative ml-2 block h-[2px] w-16 overflow-hidden md:w-24" style={{ background: "rgba(46,37,32,.15)" }} aria-hidden="true">
              <span
                key={i}
                className="ss-bar absolute inset-0"
                style={{ background: C.ink, animationPlayState: hold ? "paused" : "running" }}
                onAnimationEnd={() => go(1)}
              />
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/** Numbered points on the suite photo: each one is a store segment */
function Pins({ image, segments, active, setActive, visible }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const iw = image.width || 1600;
  const ih = image.height || 1000;
  const s = size.w ? Math.max(size.w / iw, size.h / ih) : 0;

  return (
    <div ref={ref} className="absolute inset-0">
      {s > 0 &&
        segments.map((seg) => {
          if (!seg.pin) return null;
          const left = (size.w - iw * s) / 2 + (seg.pin[0] / 100) * iw * s;
          const top = (size.h - ih * s) / 2 + (seg.pin[1] / 100) * ih * s;
          const on = active === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => scrollToId(`seg-${seg.id}`)}
              onMouseEnter={() => setActive(seg.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(seg.id)}
              onBlur={() => setActive(null)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left, top }}
              aria-label={seg.title}
            >
              <span className="ss-ring" />
              <span className="relative grid h-7 w-7 place-items-center rounded-full text-[11px] font-semibold sm:h-9 sm:w-9 sm:text-[13px]" style={{ background: C.paper, color: C.ink, boxShadow: "0 8px 24px -8px rgba(46,37,32,.6)" }}>
                {seg.n}
              </span>
              <span
                className="pointer-events-none absolute left-1/2 top-full mt-3 whitespace-nowrap px-3.5 py-2 text-[14px] font-semibold transition-all duration-300"
                style={{ background: C.ink, color: C.cream, opacity: on ? 1 : 0, transform: `translate(-50%, ${on ? 0 : -6}px)` }}
              >
                {seg.title}
              </span>
            </button>
          );
        })}
    </div>
  );
}

/* ================================================================ */
/* Intro sentence                                                    */
/* ================================================================ */

function Intro({ text, cta }) {
  return (
    <section className="grid gap-x-6 gap-y-8 lg:grid-cols-12" style={{ paddingInline: PAD, paddingBlock: "115px 105px" }}>
      <Reveal as="p" className="m-0 text-[clamp(28px,3.35vw,48px)] font-medium leading-[1.16] tracking-[-0.02em] lg:col-span-9" style={{ textWrap: "pretty" }}>
        {text}
      </Reveal>
      <div className="flex items-end lg:col-span-3 lg:justify-end">
        <TextLink onClick={() => scrollToId("suite")}>{cta}</TextLink>
      </div>
    </section>
  );
}

/* ================================================================ */
/* Inside the suite — the 6 segments                                 */
/* ================================================================ */

const SUITE_LAYOUT = [
  { span: "lg:col-span-8", h: "lg:h-[600px]", pos: "50% 70%" },
  { span: "lg:col-span-4", h: "lg:h-[600px]", pos: "40% 50%" },
  { span: "lg:col-span-4", h: "lg:h-[440px]", pos: "50% 50%" },
  { span: "lg:col-span-4", h: "lg:h-[440px]", pos: "50% 55%" },
  { span: "lg:col-span-4", h: "lg:h-[440px]", pos: "50% 60%" },
  { span: "lg:col-span-8", h: "lg:h-[500px]", pos: "50% 70%" },
];

function Suite({ segments, email }) {
  return (
    <section id="suite" className="scroll-mt-6" style={{ paddingInline: PAD }}>
      <SectionHead title="Inside the suite">
        <TextLink onClick={() => scrollToId("signup")}>Join the private list</TextLink>
      </SectionHead>
      <div className="grid gap-x-6 gap-y-14 lg:grid-cols-12">
        {segments.map((s, i) => (
          <Reveal key={s.id} delay={(i % 3) * 140} className={`ss-cardwrap ${SUITE_LAYOUT[i].span}`}>
            <CategoryCard seg={s} layout={SUITE_LAYOUT[i]} wide={i === 0 || i === 5} email={email} />
          </Reveal>
        ))}

        {/* list card, like a departments block */}
        <Reveal delay={180} className="ss-lt flex flex-col justify-between gap-8 px-8 pb-8 pt-9 lg:col-span-4 lg:h-[500px]" style={{ background: C.cocoa, color: C.cream }}>
          <div className="text-[27px] font-semibold tracking-[-0.01em]">The suite</div>
          <div className="flex flex-col">
            {segments.map((s) => (
              <button key={s.id} type="button" onClick={() => scrollToId(`seg-${s.id}`)} className="ss-textlink py-1.5 text-left text-[19px] leading-[1.3]">
                <span className="mr-3 text-[14px]" style={{ color: C.dim }}>{s.n}</span>
                {s.title}
              </button>
            ))}
          </div>
          {email && (
            <a href={`mailto:${email}`} className="ss-textlink inline-flex items-center gap-2 text-[17px] font-semibold">
              Enquire <Svg d={Icon.arrow} />
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Category card: the photo unveils on scroll, then tilts in 3D toward the mouse with a moving light */
function CategoryCard({ seg, layout, wide, email }) {
  const box = useRef(null);
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches && !reduceMotion();
  const move = (e) => {
    const el = box.current;
    if (!el || !fine) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${((x - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 8).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const el = box.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <a
      id={`seg-${seg.id}`}
      href={email ? `mailto:${email}?subject=${encodeURIComponent(seg.title)}` : "#signup"}
      onClick={email ? undefined : (e) => (e.preventDefault(), scrollToId("signup"))}
      onMouseMove={move}
      onMouseLeave={leave}
      className="ss-card flex scroll-mt-6 flex-col gap-4"
    >
      <span ref={box} className={`ss-tilt relative block h-[420px] ${layout.h}`}>
        <span className="ss-unveil absolute inset-0 overflow-hidden" style={{ background: C.sand }}>
          <span className="ss-unveil-img absolute inset-0">
            <ParallaxPhoto image={seg.image} speed={0.08} position={layout.pos} sizes={wide ? "(min-width:1024px) 66vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} />
          </span>
          <span className="ss-dim" aria-hidden="true" />
          <span className="ss-shine" aria-hidden="true" />
          <span className="ss-cta absolute bottom-5 left-5 inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-[15px] font-semibold" style={{ background: C.paper, color: C.ink }}>
            {email ? "Enquire" : "Get updates"} <Svg d={Icon.arrow} size={18} />
          </span>
        </span>
        <span className="ss-badge absolute left-4 top-4 z-[2] px-2.5 py-1 text-[13px] font-semibold" style={{ background: C.paper }}>{seg.n}</span>
      </span>
      <span className="flex items-baseline justify-between gap-4 overflow-hidden">
        <span className="ss-title text-[27px] font-semibold tracking-[-0.01em]">{seg.title}</span>
        <span className="ss-sub text-right text-[16px]" style={{ color: C.muted }}>{seg.text}</span>
      </span>
    </a>
  );
}

/* ================================================================ */
/* Two banners                                                       */
/* ================================================================ */

function Duo({ signupTitle, signupText, eyebrow, title, text, image }) {
  return (
    <section className="mt-[120px] grid lg:grid-cols-12">
      <div className="ss-lt flex min-h-[560px] flex-col justify-between gap-10 py-16 lg:col-span-5" style={{ background: C.cocoa, color: C.cream, paddingInline: PAD }}>
        <Reveal as="h2" className="m-0 text-[clamp(38px,4.6vw,66px)] font-semibold leading-[1.02] tracking-[-0.025em]">{signupTitle}</Reveal>
        <div className="flex flex-col gap-7">
          <p className="m-0 max-w-[380px] text-[20px] leading-[1.45]">{signupText}</p>
          <div>
            <Pill light onClick={() => scrollToId("signup")}>Join now</Pill>
          </div>
        </div>
      </div>
      <div className="flex min-h-[560px] flex-wrap lg:col-span-7" style={{ background: C.blush }}>
        <div className="flex flex-[1_1_300px] flex-col justify-between gap-10 px-[clamp(20px,3.5vw,48px)] py-16">
          <div>
            <div className="text-[15px] font-semibold" style={{ color: C.muted }}>{eyebrow}</div>
            <Reveal as="h2" className="m-0 mt-3 text-[clamp(38px,4.6vw,66px)] font-semibold leading-[1.02] tracking-[-0.025em]">{title}</Reveal>
          </div>
          <div className="flex flex-col gap-7">
            <p className="m-0 text-[20px] leading-[1.45]">{text}</p>
            <div>
              <Pill onClick={() => scrollToId("suite")}>Explore the suite</Pill>
            </div>
          </div>
        </div>
        <div className="relative min-h-[400px] flex-[1_1_340px] overflow-hidden" style={{ background: C.sand }}>
          <ParallaxPhoto image={image} speed={0.14} position="40% 70%" sizes="(min-width:1024px) 30vw, 100vw" />
        </div>
      </div>
    </section>
  );
}

/* ================================================================ */
/* Big moving words                                                  */
/* ================================================================ */

function Marquee({ words }) {
  const all = [...words, ...words, ...words, ...words];
  return (
    <div aria-hidden="true" className="overflow-hidden pb-14 pt-16">
      <div className="ss-mq flex w-max text-[clamp(64px,9vw,130px)] font-semibold leading-none tracking-[-0.04em]">
        {all.map((w, k) => (
          <span key={k} className="flex items-center pr-14">
            {w}
            <span className="pl-14 text-[0.4em]" style={{ color: C.terra }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================ */
/* Full-width parallax banner                                        */
/* ================================================================ */

function Banner({ image, title }) {
  return (
    <section className="relative h-[740px] overflow-hidden" style={{ background: C.cocoa }}>
      <ParallaxPhoto image={image} speed={0.22} position="50% 60%" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(46,37,32,.75), rgba(46,37,32,0) 62%)" }} />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-8 pb-16" style={{ paddingInline: PAD }}>
        <Reveal as="h2" className="m-0 max-w-[900px] text-[clamp(46px,7.2vw,104px)] font-semibold leading-[0.95] tracking-[-0.04em]" style={{ color: C.paper }}>
          {title}
        </Reveal>
        <button type="button" onClick={() => scrollToId("suite")} className="ss-big flex items-center gap-[18px] text-[19px] font-semibold" style={{ color: C.paper }}>
          <span className="grid h-[92px] w-[92px] place-items-center rounded-full" style={{ background: C.paper, color: C.ink }}>
            <Svg d={Icon.arrow} size={28} />
          </span>
          Explore the suite
        </button>
      </div>
    </section>
  );
}

/* ================================================================ */
/* Look book — 4 columns, two of them drifting                       */
/* ================================================================ */

function LookBook({ images }) {
  // each photo once (no repeats), at most 8
  const seen = new Set();
  const pics = images.filter((img) => img?.src && !seen.has(img.src) && seen.add(img.src)).slice(0, 8);
  if (!pics.length) return null;
  // 8 photos → 4 columns, 6 → 3, 4 → 2 … so every column gets two photos and the bottoms line up
  const n = pics.length >= 8 ? 4 : pics.length >= 6 ? 3 : pics.length >= 4 ? 2 : pics.length;
  const cols = Array.from({ length: n }, (_, k) => pics.filter((_, j) => j % n === k).slice(0, 2));
  return (
    <section style={{ paddingInline: PAD, paddingBlock: "120px 110px" }}>
      <SectionHead title="The look book">
        <TextLink onClick={() => scrollToId("signup")}>Get new arrivals first</TextLink>
      </SectionHead>
      <div className="flex flex-wrap items-start gap-6">
        {cols.map((col, k) => (
          <LookCol key={k} col={col} drift={k % 2 === 1} tallFirst={k % 2 === 0} />
        ))}
      </div>
    </section>
  );
}

function LookCol({ col, drift, tallFirst }) {
  const ref = useParallax(drift ? -0.12 : 0);
  return (
    <div className="flex flex-[1_1_240px] flex-col gap-6" style={{ paddingTop: drift ? 70 : 0 }}>
      <div ref={ref} className="flex flex-col gap-6">
        {col.map((img, j) => (
          <div key={j} className="ss-zoom relative overflow-hidden" style={{ height: (j === 0) === tallFirst ? 420 : 300, background: C.sand }}>
            <Photo image={img} sizes="(min-width:1024px) 25vw, 50vw" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================ */
/* Footer with the email sign-up                                     */
/* ================================================================ */

function Footer({ images, email, phone, line, segments, signupTitle, signupText, button }) {
  const tel = (phone || "").replace(/[^\d+]/g, "");
  const strip = images.length ? Array.from({ length: Math.max(8, images.length) }, (_, k) => images[k % images.length]) : [];
  const widths = [300, 220, 180, 320, 220, 320, 200, 380];

  return (
    <footer className="ss-lt overflow-hidden" style={{ background: C.cocoa, color: C.cream }}>
      {strip.length > 0 && (
        <div aria-hidden="true" className="pb-[88px] pt-[72px]">
          <div className="ss-mq flex w-max">
            {[...strip, ...strip].map((img, k) => (
              <span key={k} className="relative mr-4 h-[220px] flex-none overflow-hidden" style={{ width: widths[k % widths.length] }}>
                <Photo image={img} sizes="320px" />
              </span>
            ))}
          </div>
        </div>
      )}

      <div id="signup" className={`grid scroll-mt-6 gap-x-6 gap-y-14 lg:grid-cols-12 ${strip.length ? "" : "pt-24"}`} style={{ paddingInline: PAD }}>
        <div className="flex flex-col gap-5 lg:col-span-5">
          <h2 className="m-0 text-[46px] font-semibold leading-[1.04] tracking-[-0.025em]">{signupTitle}</h2>
          <label htmlFor="ss-email" className="text-[17px]" style={{ color: C.dim }}>{signupText}</label>
          <EmailForm id="ss-email" button={button} />
        </div>
        <div className="flex flex-col gap-3.5 lg:col-span-3 lg:col-start-7">
          <div className="text-[15px] font-semibold" style={{ color: C.dim }}>The suite</div>
          <div className="flex flex-col">
            {segments.map((s) => (
              <button key={s.id} type="button" onClick={() => scrollToId(`seg-${s.id}`)} className="ss-textlink py-1.5 text-left text-[18px] leading-[1.3]">
                {s.title}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3.5 lg:col-span-3">
          <div className="text-[15px] font-semibold" style={{ color: C.dim }}>Contact</div>
          {email && <a href={`mailto:${email}`} className="ss-textlink break-all py-1.5 text-[20px] font-semibold">{email}</a>}
          {phone && <a href={`tel:${tel}`} className="ss-textlink py-1.5 text-[18px]">{phone}</a>}
        </div>
      </div>

      <div aria-hidden="true" className="whitespace-nowrap pt-24 text-[14.2vw] font-semibold leading-[0.9] tracking-[-0.055em]" style={{ paddingInline: PAD, color: C.blush }}>
        Sleep Bonanza
      </div>
      <div className="flex flex-wrap justify-between gap-4 pb-9 pt-11 text-[16px]" style={{ paddingInline: PAD, color: C.dim }}>
        <span>{line}</span>
        <span>Home Living Decor</span>
      </div>
    </footer>
  );
}

function EmailForm({ id, button }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot (bots fill it)
  const [state, setState] = useState({ status: "idle", message: "" });
  const busy = state.status === "loading";

  async function submit(e) {
    e.preventDefault();
    setState({ status: "loading", message: "" });
    try {
      const res = await fetch(`${WP_URL}/wp-json/sleepstore/v1/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
      setState({ status: "success", message: data.message || "Thank you!" });
      setEmail("");
    } catch (err) {
      setState({ status: "error", message: err instanceof TypeError ? "We couldn't connect. Please try again." : err.message });
    }
  }

  if (state.status === "success") {
    return (
      <p role="status" className="m-0 flex items-center gap-3 border-b pb-4 text-[19px] font-semibold" style={{ borderColor: "#8C7A6C" }}>
        <span className="grid h-8 w-8 place-items-center rounded-full text-[15px]" style={{ background: C.blush, color: C.ink }}>✓</span>
        {state.message}
      </p>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="flex items-center border-b" style={{ borderColor: "#8C7A6C" }}>
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="ss-input h-14 min-w-0 flex-1 border-0 bg-transparent text-[19px] outline-none"
          style={{ color: C.cream }}
        />
        <button type="submit" disabled={busy} className="ss-textlink flex h-12 items-center gap-2 text-[18px] font-semibold disabled:opacity-60">
          {busy ? "Sending…" : button}
          <Svg d={Icon.arrow} />
        </button>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {state.status === "error" && <p role="alert" className="m-0 mt-3 text-[15px]" style={{ color: "#F2B8A6" }}>{state.message}</p>}
    </form>
  );
}

const CSS = `
:where(.ss-landing) button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
:where(.ss-landing) a{color:inherit;text-decoration:none}
.ss-landing a:focus-visible,.ss-landing button:focus-visible,.ss-landing input:focus-visible{outline:2px solid ${C.terra};outline-offset:3px}
.ss-landing ::selection{background:${C.blush};color:${C.ink}}
.ss-textlink{transition:color .25s}
.ss-textlink:hover{color:${C.terra}}
.ss-lt .ss-textlink:hover{color:${C.blush}}
.ss-input::placeholder{color:#A8978A;opacity:1}
.ss-pill{transition:transform .3s cubic-bezier(.2,.7,.2,1),opacity .3s}
.ss-pill:hover{transform:translateY(-2px)}
.ss-pill svg,.ss-textlink svg{transition:transform .3s cubic-bezier(.2,.7,.2,1)}
.ss-pill:hover svg,.ss-textlink:hover svg{transform:translateX(4px)}
.ss-circle{transition:background .25s,color .25s}
.ss-circle:hover{background:${C.ink};color:${C.cream}}
.ss-big span{transition:transform .4s cubic-bezier(.2,.7,.2,1)}
.ss-big:hover span{transform:scale(1.06)}
.ss-zoom img{transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.ss-zoom:hover img{transform:scale(1.06)}
.ss-empty{position:absolute;inset:0;background:linear-gradient(135deg,${C.sand},#DCCBB8)}
.ss-rv{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.ss-rv.is-in{opacity:1;transform:none}
/* slide change — like before: the new photo fades in over the old one with a slow zoom.
   The zoom goes OUT (from slightly larger to normal), so once it stops the whole photo is visible. */
@keyframes ss-fadein{from{opacity:0}to{opacity:1}}
@keyframes ss-zoomout{from{transform:scale(1.1)}to{transform:none}}
.ss-in{animation:ss-fadein 1.4s ease both}
.ss-zooming{animation:ss-zoomout 7s cubic-bezier(.25,.1,.25,1) both}
@keyframes ss-cap{from{opacity:0;transform:translateY(110%)}to{opacity:1;transform:none}}
.ss-cap{animation:ss-cap .9s cubic-bezier(.2,.7,.2,1) .35s both}
.ss-cap2{animation-delay:.48s}
@keyframes ss-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.ss-bar{transform-origin:left;animation:ss-bar 6.5s linear both}
/* category cards: strong unveil on scroll + 3D tilt / light / zoom on hover */
.ss-cardwrap.ss-rv{opacity:1;transform:none}
.ss-unveil{clip-path:inset(100% 0 0 0);transition:clip-path 1.25s cubic-bezier(.77,0,.18,1) var(--d,0ms)}
.ss-unveil-img{transform:scale(1.4) translateY(8%);transition:transform 1.9s cubic-bezier(.2,.7,.2,1) var(--d,0ms)}
.is-in .ss-unveil{clip-path:inset(0 0 0 0)}
.is-in .ss-unveil-img{transform:none}
.ss-badge{opacity:0;transform:translateY(-10px);transition:opacity .6s ease calc(var(--d,0ms) + .9s),transform .6s cubic-bezier(.2,.7,.2,1) calc(var(--d,0ms) + .9s),background .3s,color .3s}
.is-in .ss-badge{opacity:1;transform:none}
.ss-title,.ss-sub{display:inline-block;transform:translateY(110%);transition:transform 1s cubic-bezier(.2,.7,.2,1) calc(var(--d,0ms) + .55s)}
.ss-sub{transition-delay:calc(var(--d,0ms) + .7s)}
.is-in .ss-title,.is-in .ss-sub{transform:none}
.ss-tilt{transform:perspective(1100px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .7s cubic-bezier(.2,.7,.2,1);will-change:transform}
.ss-card:hover .ss-tilt{transition:transform .15s linear}
.ss-card img{transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}
.ss-card:hover img{transform:scale(1.12)}
.ss-dim{position:absolute;inset:0;background:linear-gradient(to top,rgba(46,37,32,.6),rgba(46,37,32,0) 55%);opacity:0;transition:opacity .5s}
.ss-shine{position:absolute;inset:0;background:radial-gradient(520px circle at var(--mx,50%) var(--my,50%),rgba(255,236,214,.35),transparent 45%);opacity:0;transition:opacity .5s;pointer-events:none}
.ss-cta{transform:translateY(calc(100% + 28px));transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.ss-card:hover .ss-dim,.ss-card:hover .ss-shine,.ss-card:focus-visible .ss-dim{opacity:1}
.ss-card:hover .ss-cta,.ss-card:focus-visible .ss-cta{transform:none}
.ss-card:hover .ss-badge{background:${C.ink}!important;color:${C.cream}}
.ss-card:hover .ss-title{color:${C.terra}}
@media(hover:none){.ss-cta{transform:none}.ss-dim{opacity:1}}
@keyframes ss-ken{from{transform:scale(1)}to{transform:scale(1.08)}}
.ss-ken{animation:ss-ken 14s ease-in-out infinite alternate}
@keyframes ss-mq{to{transform:translateX(-50%)}}
.ss-mq{animation:ss-mq 48s linear infinite}
@keyframes ss-rise{from{transform:translateY(70px);opacity:0}}
.ss-rise{animation:ss-rise 1.1s cubic-bezier(.2,.7,.2,1) both}
.ss-rise+.ss-rise{animation-delay:.12s}
@keyframes ss-fade{from{opacity:0;transform:translateY(6px)}}
.ss-fade{animation:ss-fade .6s ease both}
@keyframes ss-drop{from{opacity:0;transform:translateY(-10px)}}
.ss-drop{animation:ss-drop .35s ease both}
.ss-ring{position:absolute;inset:-6px;border-radius:999px;border:1.5px solid ${C.paper};animation:ss-ping 2.2s cubic-bezier(.2,.7,.2,1) infinite}
@keyframes ss-ping{0%{transform:scale(.7);opacity:1}100%{transform:scale(1.6);opacity:0}}
@media(min-width:1024px){.ss-l2{margin-left:27.5%}}
@media(prefers-reduced-motion:reduce){
  .ss-rv{opacity:1;transform:none;transition:none}
  .ss-unveil{clip-path:none;transition:none}
  .ss-unveil-img,.ss-title,.ss-sub,.ss-badge{transform:none;opacity:1;transition:none}
  .ss-tilt,.ss-card img{transform:none!important;transition:none}
  .ss-ken,.ss-mq,.ss-rise,.ss-fade,.ss-drop,.ss-ring,.ss-in,.ss-zooming,.ss-cap{animation:none}
  .ss-zoom img,.ss-pill,.ss-pill svg,.ss-textlink svg{transition:none}
}
`;