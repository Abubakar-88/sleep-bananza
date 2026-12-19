import { useEffect, useRef, useState } from "react";
import { markPageReady } from "../components/layout/RouteCurtain";

/**
 * Temporary landing page — editorial / luxury style (no Coming Soon, no countdown).
 * Content = WP Admin → Home Page → "Temporary Landing Page"  (REST: /wp-json/sleepstore/v1/home → landing)
 * Sections: Hero (with email form) · Marquee · Parallax "Home Living Decor" · Email sign-up · Footer
 */

// Your WordPress address — same as in App.jsx
const WP_URL = (import.meta.env.VITE_WP_URL || "https://sleepbonanza.com").replace(/\/$/, "");

const INK = "#14182B";
const CREAM = "#F4EEE6";
const GOLD = "#C8A97E";
const SERIF = "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
const SANS = "'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif";

const DEFAULTS = {
  heroEyebrow: "Sleep Bonanza",
  heroTitle: "Rest beautifully, live beautifully",
  heroText: "Bedding, lighting and home decor chosen for calmer evenings and better nights.",
  heroCtaLabel: "Explore the collection",
  parallaxEyebrow: "Home Living Decor",
  parallaxTitle: "Pieces that make a house feel like home",
  parallaxText: "Soft textures, warm light and quiet colours, curated for bedrooms and living spaces you love coming back to.",
  signupTitle: "Join the private list",
  signupText: "New arrivals, early access and members-only offers, straight to your inbox.",
  signupButton: "Join",
  footerText: `© ${new Date().getFullYear()} Sleep Bonanza. All rights reserved.`,
};

const MARQUEE = ["Home Living Decor", "Bedroom", "Lighting", "Soft Textures", "Living Room", "Calm Evenings"];

export function TempLanding({ content }) {
  const c = content || {};
  const t = (k) => (typeof c[k] === "string" && c[k].trim()) || DEFAULTS[k];
  const brand = t("heroEyebrow");

  useEffect(() => {
    markPageReady(); // let the preloader finish
    if (!document.getElementById("ss-landing-fonts")) {
      const l = document.createElement("link");
      l.id = "ss-landing-fonts";
      l.rel = "stylesheet";
      l.href =
        "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@400;500;600&display=swap";
      document.head.appendChild(l);
    }
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="ss-landing min-h-screen" style={{ background: CREAM, color: INK, fontFamily: SANS, overflowX: "clip" }}>
      <style>{CSS}</style>

      <Header logo={c.logo} brand={brand} email={c.contactEmail} />

      <Hero
        image={c.heroImage}
        eyebrow={brand}
        title={t("heroTitle")}
        text={t("heroText")}
        cta={t("heroCtaLabel")}
        onCta={() => scrollTo("decor")}
        signupTitle={t("signupTitle")}
        signupButton={t("signupButton")}
      />

      <Marquee />

      <Decor
        image={c.parallaxImage}
        photos={c.parallaxPhotos || []}
        eyebrow={t("parallaxEyebrow")}
        title={t("parallaxTitle")}
        text={t("parallaxText")}
        brand={brand}
        onCta={() => scrollTo("signup")}
      />

      <Signup title={t("signupTitle")} text={t("signupText")} button={t("signupButton")} />

      <Footer logo={c.logo} brand={brand} text={t("heroText")} email={c.contactEmail} phone={c.contactPhone} line={t("footerText")} />
    </div>
  );
}

/* ================================================================ */
/* Helpers                                                           */
/* ================================================================ */

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves an element relative to its parent while scrolling. speed > 0 = slower than page, < 0 = faster */
function useParallax(speed, axis = "y") {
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
      el.style.transform = axis === "x" ? `translate3d(${d.toFixed(1)}px,0,0)` : `translate3d(0,${d.toFixed(1)}px,0)`;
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
  }, [speed, axis]);
  return ref;
}

/** Fade-up when the element scrolls into view */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function Reveal({ as: Tag = "div", delay = 0, className = "", style, children, ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`ss-rv ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

/** Image that always fills its box (ignores global img CSS) */
function Fill({ image, sizes = "100vw", eager = false, className = "" }) {
  if (!image?.src) return null;
  return (
    <img
      src={image.src}
      srcSet={image.srcset || undefined}
      sizes={sizes}
      alt={image.alt || ""}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }}
    />
  );
}

/** "Rest beautifully, live beautifully" → last word in gold italic */
function Headline({ text, accent = GOLD }) {
  const words = text.trim().split(/\s+/);
  const last = words.pop();
  return (
    <>
      {words.join(" ")}{" "}
      <em style={{ color: accent, fontStyle: "italic", fontWeight: 300 }}>{last}</em>
    </>
  );
}

function Logo({ logo, brand, light = true, size = 40 }) {
  return (
    <span className="flex items-center gap-3 min-w-0">
      <span
        className="relative shrink-0 overflow-hidden rounded-full bg-white"
        style={{ width: size, height: size, boxShadow: "0 0 0 1px rgba(20,24,43,.08)" }}
      >
        {logo?.src ? (
          <img
            src={logo.src}
            alt={logo.alt || brand}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }}
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-lg" style={{ fontFamily: SERIF, color: INK }}>
            {brand.charAt(0)}
          </span>
        )}
      </span>
      <span
        className="truncate text-[13px] font-semibold uppercase tracking-[0.28em]"
        style={{ color: light ? "#fff" : INK }}
      >
        {brand}
      </span>
    </span>
  );
}

/* ================================================================ */
/* Sections                                                          */
/* ================================================================ */

function Header({ logo, brand, email }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.75);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 md:px-8 pt-4 md:pt-5">
      <div
        className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 rounded-full border py-2 pl-2 pr-2 transition-all duration-500"
        style={{
          background: solid ? "rgba(20,24,43,.88)" : "rgba(255,255,255,.08)",
          borderColor: "rgba(255,255,255,.16)",
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
        }}
      >
        <Logo logo={logo} brand={brand} />
        <div className="flex items-center gap-5">
          {email && (
            <a href={`mailto:${email}`} className="hidden md:inline text-[13px] text-white/75 hover:text-white transition">
              {email}
            </a>
          )}
          {email && (
            <a
              href={`mailto:${email}`}
              className="rounded-full px-5 py-2.5 text-[13px] font-semibold transition hover:opacity-90"
              style={{ background: GOLD, color: INK }}
            >
              Contact
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

function Hero({ image, eyebrow, title, text, cta, onCta, signupTitle, signupButton }) {
  const layer = useParallax(0.18);
  return (
    <section className="relative flex min-h-[640px] items-end overflow-hidden" style={{ height: "100svh", background: INK }}>
      <div ref={layer} className="absolute inset-x-0 will-change-transform" style={{ top: "-12%", height: "124%" }}>
        <div className="ss-kenburns absolute inset-0">
          {image?.src ? (
            <Fill image={image} eager />
          ) : (
            <div className="absolute inset-0" style={{ background: "radial-gradient(120% 90% at 70% 20%, #3A4466 0%, #14182B 60%)" }} />
          )}
        </div>
      </div>
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(14,18,32,.55) 0%, rgba(14,18,32,.15) 35%, rgba(14,18,32,.55) 65%, rgba(14,18,32,.95) 100%)" }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] gap-10 px-5 pb-12 md:px-8 md:pb-16 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7 text-white">
          <Reveal className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.35em] text-white/70">
            <span className="h-px w-10" style={{ background: GOLD }} />
            {eyebrow}
          </Reveal>
          <Reveal
            as="h1"
            delay={120}
            className="mt-6 text-[52px] leading-[0.95] sm:text-[72px] lg:text-[104px]"
            style={{ fontFamily: SERIF, fontWeight: 300, letterSpacing: "-0.01em" }}
          >
            <Headline text={title} />
          </Reveal>
          <Reveal delay={240} className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
            <p className="max-w-md text-[15px] leading-relaxed text-white/75">{text}</p>
            <button
              type="button"
              onClick={onCta}
              className="group inline-flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.2em] text-white"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full border border-white/30 transition group-hover:border-transparent group-hover:bg-white group-hover:text-[#14182B]">
                ↓
              </span>
              {cta}
            </button>
          </Reveal>
        </div>

        <Reveal delay={360} className="lg:col-span-5 lg:justify-self-end w-full max-w-[460px]">
          <div
            className="rounded-[28px] border p-6 md:p-7 text-white"
            style={{
              background: "rgba(255,255,255,.08)",
              borderColor: "rgba(255,255,255,.16)",
              backdropFilter: "blur(22px) saturate(140%)",
              WebkitBackdropFilter: "blur(22px) saturate(140%)",
            }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
              Members first
            </p>
            <p className="mt-2 text-[28px] leading-tight" style={{ fontFamily: SERIF, fontWeight: 400 }}>
              {signupTitle}
            </p>
            <EmailForm variant="glass" button={signupButton} id="hero-email" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Marquee() {
  const row = (
    <div className="flex shrink-0 items-center">
      {MARQUEE.map((m) => (
        <span key={m} className="flex items-center">
          <span className="px-8 text-[28px] md:text-[40px] italic" style={{ fontFamily: SERIF, fontWeight: 300 }}>
            {m}
          </span>
          <span style={{ color: GOLD }}>✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden border-y py-5 md:py-6" style={{ background: INK, color: CREAM, borderColor: "rgba(255,255,255,.08)" }} aria-hidden="true">
      <div className="ss-marquee flex w-max">
        {row}
        {row}
      </div>
    </div>
  );
}

function Decor({ image, photos, eyebrow, title, text, brand, onCta }) {
  const bigWord = useParallax(0.35, "x");
  const archImg = useParallax(0.12);
  const [p1, p2] = photos;

  return (
    <section id="decor" className="relative overflow-hidden py-24 md:py-36">
      {/* giant outline word that slides sideways on scroll */}
      <div className="pointer-events-none absolute inset-x-0 top-10 md:top-16 flex justify-center" aria-hidden="true">
        <div
          ref={bigWord}
          className="whitespace-nowrap leading-none will-change-transform"
          style={{ fontFamily: SERIF, fontSize: "19vw", fontWeight: 400, color: "transparent", WebkitTextStroke: "1px rgba(20,24,43,.10)" }}
        >
          {eyebrow} · {eyebrow}
        </div>
      </div>

      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-5 md:px-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5 lg:pr-6">
          <Reveal className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.35em] text-[#14182B]/60">
            <span style={{ color: GOLD }}>01</span>
            <span className="h-px w-10 bg-[#14182B]/20" />
            {eyebrow}
          </Reveal>
          <Reveal
            as="h2"
            delay={100}
            className="mt-6 text-[44px] leading-[1] md:text-[64px]"
            style={{ fontFamily: SERIF, fontWeight: 300 }}
          >
            <Headline text={title} accent="#A9875A" />
          </Reveal>
          <Reveal delay={200} as="p" className="mt-7 max-w-md text-[15px] leading-relaxed text-[#14182B]/70">
            {text}
          </Reveal>
          <Reveal delay={300}>
            <button
              type="button"
              onClick={onCta}
              className="group mt-10 inline-flex items-center gap-4 text-[13px] font-semibold uppercase tracking-[0.2em]"
            >
              Join the list
              <span className="h-px w-12 bg-[#14182B] transition-all duration-300 group-hover:w-20" />
            </button>
          </Reveal>
        </div>

        <div className="relative lg:col-span-7 h-[520px] sm:h-[620px] md:h-[720px]">
          {/* main arch image */}
          <Reveal className="absolute right-0 top-0 h-[90%] w-[78%] md:w-[70%]">
            <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: "999px 999px 28px 28px", background: "#E3D8C8" }}>
              <div ref={archImg} className="absolute inset-x-0 will-change-transform" style={{ top: "-12%", height: "124%" }}>
                {image?.src ? <Fill image={image} sizes="(min-width:1024px) 45vw, 80vw" /> : <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#E9DDCB,#CDBBA3)" }} />}
              </div>
            </div>
          </Reveal>

          {/* rotating badge */}
          <div className="absolute z-20 hidden sm:block" style={{ right: "62%", top: "8%", width: 132, height: 132 }}>
            <div className="relative h-full w-full rounded-full" style={{ background: CREAM, boxShadow: "0 20px 50px -20px rgba(20,24,43,.35)" }}>
              <svg viewBox="0 0 200 200" className="ss-spin absolute inset-0 h-full w-full">
                <defs>
                  <path id="ss-circle" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
                </defs>
                <text fill={INK} style={{ fontFamily: SANS, fontSize: 14, fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase" }}>
                  <textPath href="#ss-circle">{`${eyebrow} ✦ ${brand} ✦ `}</textPath>
                </text>
              </svg>
              <span className="absolute inset-0 grid place-items-center text-2xl" style={{ color: GOLD }}>✦</span>
            </div>
          </div>

          {p1 && <FloatPhoto image={p1} speed={-0.14} className="left-0 bottom-0 w-[44%] md:w-[40%] aspect-[4/5] rounded-[24px]" />}
          {p2 && <FloatPhoto image={p2} speed={0.1} className="right-[4%] -bottom-6 w-[24%] aspect-square rounded-full hidden md:block" />}
        </div>
      </div>
    </section>
  );
}

function FloatPhoto({ image, speed, className }) {
  const ref = useParallax(speed);
  return (
    <div ref={ref} className={`absolute z-10 will-change-transform ${className}`}>
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ borderRadius: "inherit", border: `8px solid ${CREAM}`, boxShadow: "0 30px 60px -25px rgba(20,24,43,.45)" }}
      >
        <Fill image={image} sizes="320px" />
      </div>
    </div>
  );
}

function Signup({ title, text, button }) {
  return (
    <section id="signup" className="px-3 pb-3 md:px-5 md:pb-5 scroll-mt-4">
      <div className="relative overflow-hidden rounded-[32px] md:rounded-[44px] px-6 py-24 md:py-32 text-center" style={{ background: INK, color: CREAM }}>
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: `radial-gradient(closest-side, ${GOLD}40, transparent)` }}
        />
        <div className="relative mx-auto max-w-3xl">
          <Reveal className="text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color: GOLD }}>
            Newsletter
          </Reveal>
          <Reveal as="h2" delay={100} className="mt-6 text-[48px] leading-[1] md:text-[84px]" style={{ fontFamily: SERIF, fontWeight: 300 }}>
            <Headline text={title} />
          </Reveal>
          <Reveal delay={200} as="p" className="mx-auto mt-6 max-w-lg text-[15px] leading-relaxed text-white/65">
            {text}
          </Reveal>
          <Reveal delay={300}>
            <EmailForm variant="line" button={button} id="signup-email" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Footer({ logo, brand, text, email, phone, line }) {
  const tel = (phone || "").replace(/[^\d+]/g, "");
  return (
    <footer className="overflow-hidden" style={{ background: CREAM, color: INK }}>
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 pt-20 md:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo logo={logo} brand={brand} light={false} size={48} />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[#14182B]/65">{text}</p>
        </div>

        <div className="md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#14182B]/50">Contact</p>
          {email && (
            <a
              href={`mailto:${email}`}
              className="mt-4 block break-all text-[28px] md:text-[36px] leading-tight transition hover:text-[#A9875A]"
              style={{ fontFamily: SERIF, fontWeight: 400 }}
            >
              {email}
            </a>
          )}
          {phone && (
            <a href={`tel:${tel}`} className="mt-3 inline-block text-[15px] text-[#14182B]/70 hover:text-[#14182B] transition">
              {phone}
            </a>
          )}
        </div>

        <div className="md:col-span-2 md:text-right">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.2em]"
          >
            Back to top
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#14182B]/20">↑</span>
          </button>
        </div>
      </div>

      <div
        className="mt-16 select-none whitespace-nowrap text-center leading-[0.8]"
        style={{ fontFamily: SERIF, fontWeight: 300, fontSize: "15.5vw", color: "rgba(20,24,43,.07)" }}
        aria-hidden="true"
      >
        {brand}
      </div>

      <div className="border-t border-[#14182B]/10">
        <p className="mx-auto max-w-[1400px] px-5 py-6 text-[13px] text-[#14182B]/55 md:px-8">{line}</p>
      </div>
    </footer>
  );
}

/* ================================================================ */
/* Email form (dynamic → POST /wp-json/sleepstore/v1/subscribe)      */
/* ================================================================ */

function EmailForm({ variant, button, id }) {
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
      <p role="status" className={`flex items-center gap-3 ${variant === "line" ? "mx-auto mt-12 justify-center text-lg" : "mt-5 text-[15px]"}`}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm" style={{ background: GOLD, color: INK }}>✓</span>
        {state.message}
      </p>
    );
  }

  const honeypot = (
    <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
    </div>
  );

  const error = state.status === "error" && (
    <p role="alert" className="mt-3 text-[13px] text-[#F0A3A3]">{state.message}</p>
  );

  if (variant === "line") {
    return (
      <form onSubmit={submit} className="relative mx-auto mt-12 max-w-xl text-left">
        <label htmlFor={id} className="sr-only">Email address</label>
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border-0 border-b bg-transparent py-5 pr-36 text-[20px] md:text-[24px] text-white outline-none transition placeholder:text-white/35 focus:border-[#C8A97E]"
          style={{ borderColor: "rgba(255,255,255,.25)", fontFamily: SERIF, borderRadius: 0 }}
        />
        {honeypot}
        <button
          type="submit"
          disabled={busy}
          className="absolute bottom-3 right-0 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.15em] transition hover:opacity-90 disabled:opacity-60"
          style={{ background: GOLD, color: INK }}
        >
          {busy ? "…" : button} <span aria-hidden="true">→</span>
        </button>
        {error}
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="relative mt-5">
      <label htmlFor={id} className="sr-only">Email address</label>
      <div className="flex items-center gap-2 rounded-full border p-1.5" style={{ borderColor: "rgba(255,255,255,.22)", background: "rgba(255,255,255,.06)" }}>
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-[14px] text-white outline-none placeholder:text-white/45"
        />
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 rounded-full px-5 py-2.5 text-[13px] font-semibold transition hover:opacity-90 disabled:opacity-60"
          style={{ background: GOLD, color: INK }}
        >
          {busy ? "…" : button}
        </button>
      </div>
      {honeypot}
      {error}
    </form>
  );
}

const CSS = `
.ss-landing ::selection{background:${GOLD};color:${INK}}
.ss-rv{opacity:0;transform:translateY(28px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.ss-rv.is-in{opacity:1;transform:none}
@keyframes ss-kb{from{transform:scale(1.14)}to{transform:scale(1)}}
.ss-kenburns{animation:ss-kb 2.6s cubic-bezier(.2,.7,.2,1) both}
@keyframes ss-mq{to{transform:translateX(-50%)}}
.ss-marquee{animation:ss-mq 38s linear infinite}
@keyframes ss-sp{to{transform:rotate(360deg)}}
.ss-spin{animation:ss-sp 22s linear infinite}
@media (prefers-reduced-motion: reduce){
  .ss-rv{opacity:1;transform:none;transition:none}
  .ss-kenburns,.ss-marquee,.ss-spin{animation:none}
}
`;