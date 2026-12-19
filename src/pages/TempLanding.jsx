import { useEffect, useRef, useState } from "react";
import { markPageReady } from "../components/layout/RouteCurtain";

/**
 * Temporary landing page (no Coming Soon, no countdown).
 * Content = WP Admin → Home Page → "Temporary Landing Page"  (REST: /wp-json/sleepstore/v1/home → landing)
 * Sections: Hero · Parallax "Home Living Decor" · Email sign-up · Footer with contact details
 */

// Your WordPress address — use the SAME base URL that useHomeData uses.
const WP_URL = (import.meta.env.VITE_WP_URL || "https://sleepbonanza.com").replace(/\/$/, "");

const DEFAULTS = {
  heroEyebrow: "Sleep Bonanza",
  heroTitle: "Rest beautifully, live beautifully",
  heroText: "Bedding, lighting and home decor chosen for calmer evenings and better nights.",
  heroCtaLabel: "Join our list",
  parallaxEyebrow: "Home Living Decor",
  parallaxTitle: "Pieces that make a house feel like home",
  parallaxText: "Soft textures, warm light and quiet colours, curated for bedrooms and living spaces you love coming back to.",
  signupTitle: "Get our newest decor first",
  signupText: "Leave your email and we'll send you new arrivals and exclusive offers.",
  signupButton: "Sign up",
  footerText: `© ${new Date().getFullYear()} Sleep Bonanza`,
};

export function TempLanding({ content }) {
  const c = content || {};
  const t = (k) => (typeof c[k] === "string" && c[k].trim()) || DEFAULTS[k];

  useEffect(() => {
    markPageReady(); // let the preloader finish
  }, []);

  const goToSignup = () =>
    document.getElementById("signup")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="min-h-screen bg-[#F6F1EA] text-[#1D2A4D] overflow-x-clip">
      <Header logo={c.logo} email={c.contactEmail} onDark={!!c.heroImage?.src} />

      <Hero
        image={c.heroImage}
        eyebrow={t("heroEyebrow")}
        title={t("heroTitle")}
        text={t("heroText")}
        cta={t("heroCtaLabel")}
        onCta={goToSignup}
      />

      <DecorParallax
        image={c.parallaxImage}
        photos={(c.parallaxPhotos || []).slice(0, 3)}
        eyebrow={t("parallaxEyebrow")}
        title={t("parallaxTitle")}
        text={t("parallaxText")}
      />

      <Signup title={t("signupTitle")} text={t("signupText")} button={t("signupButton")} />

      <Footer logo={c.logo} email={c.contactEmail} phone={c.contactPhone} line={t("footerText")} />
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Parallax helper: moves a layer at a different speed than scroll   */
/* speed > 0 = slower than the page (background), < 0 = faster       */
/* ---------------------------------------------------------------- */
function useParallax(speed) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.parentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const fromCenter = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-fromCenter * speed).toFixed(1)}px, 0)`;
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

function Img({ image, className = "", sizes = "100vw", eager = false }) {
  if (!image?.src) return null;
  return (
    <img
      src={image.src}
      srcSet={image.srcset || undefined}
      sizes={sizes}
      alt={image.alt || ""}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/* ---------------------------------------------------------------- */

function Header({ logo, email, onDark }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-5 flex items-center justify-between gap-4">
        {logo?.src ? (
          <Img image={logo} sizes="160px" eager className="h-11 md:h-14 w-auto object-contain rounded-md" />
        ) : (
          <span className={`text-lg font-semibold tracking-wide ${onDark ? "text-white" : ""}`}>Sleep Bonanza</span>
        )}
        {email && (
          <a
            href={`mailto:${email}`}
            className={`text-sm font-medium underline-offset-4 hover:underline ${onDark ? "text-white/90" : "text-[#1D2A4D]"}`}
          >
            {email}
          </a>
        )}
      </div>
    </header>
  );
}

function Hero({ image, eyebrow, title, text, cta, onCta }) {
  const layer = useParallax(0.2);
  const hasImage = !!image?.src;

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {hasImage ? (
        <>
          <div ref={layer} className="absolute inset-x-0 -top-[20%] -bottom-[20%] will-change-transform">
            <Img image={image} eager className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D2A4D]/75 via-[#1D2A4D]/40 to-[#1D2A4D]/5" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#EADFCF] via-[#F6F1EA] to-[#DDE4EF]" />
      )}

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 md:px-10 pt-32 pb-24">
        <div className={`max-w-xl ${hasImage ? "text-white" : ""}`}>
          <p className={`text-xs md:text-sm uppercase tracking-[0.25em] mb-5 ${hasImage ? "text-white/80" : "text-[#5B6478]"}`}>
            {eyebrow}
          </p>
          <h1 className="text-4xl md:text-6xl leading-[1.05] font-light">{title}</h1>
          <p className={`mt-6 text-base md:text-lg leading-relaxed ${hasImage ? "text-white/85" : "text-[#5B6478]"}`}>
            {text}
          </p>
          <button
            type="button"
            onClick={onCta}
            className={`mt-9 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition
              ${hasImage ? "bg-white text-[#1D2A4D] hover:bg-[#F6F1EA]" : "bg-[#1D2A4D] text-white hover:bg-[#2A3A63]"}`}
          >
            {cta}
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function DecorParallax({ image, photos, eyebrow, title, text }) {
  const bg = useParallax(0.25);
  const hasImage = !!image?.src;

  // floating photo spots (desktop): position + parallax speed
  const spots = [
    { cls: "left-[5%] top-[12%] w-[17vw] max-w-[260px] aspect-[4/5]", speed: -0.12 },
    { cls: "right-[6%] top-[18%] w-[14vw] max-w-[220px] aspect-square", speed: 0.1 },
    { cls: "right-[14%] bottom-[8%] w-[15vw] max-w-[240px] aspect-[4/5]", speed: -0.2 },
  ];

  return (
    <section className="relative h-[88vh] min-h-[560px] overflow-hidden flex items-center justify-center">
      {hasImage ? (
        <>
          <div ref={bg} className="absolute inset-x-0 -top-[25%] -bottom-[25%] will-change-transform">
            <Img image={image} className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-[#1D2A4D]/45" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#1D2A4D] to-[#2E3E68]" />
      )}

      {photos.map((p, i) => (
        <FloatingPhoto key={p.src || i} image={p} {...spots[i]} />
      ))}

      <div className="relative z-10 mx-6 max-w-2xl text-center text-white">
        <p className="text-xs md:text-sm uppercase tracking-[0.3em] text-white/80 mb-5">{eyebrow}</p>
        <h2 className="text-3xl md:text-5xl font-light leading-tight">{title}</h2>
        <p className="mt-6 text-base md:text-lg leading-relaxed text-white/85">{text}</p>
      </div>
    </section>
  );
}

function FloatingPhoto({ image, cls, speed }) {
  const ref = useParallax(speed);
  return (
    <div ref={ref} className={`hidden md:block absolute z-[5] ${cls} will-change-transform`}>
      <Img image={image} sizes="260px" className="w-full h-full object-cover rounded-2xl shadow-2xl ring-1 ring-white/20" />
    </div>
  );
}

function Signup({ title, text, button }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot (bots fill it)
  const [state, setState] = useState({ status: "idle", message: "" });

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
      setState({
        status: "error",
        message: err instanceof TypeError ? "We couldn't connect. Please try again." : err.message,
      });
    }
  }

  const busy = state.status === "loading";

  return (
    <section id="signup" className="px-6 py-24 md:py-32 scroll-mt-6">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-light">{title}</h2>
        <p className="mt-4 text-[#5B6478] leading-relaxed">{text}</p>

        {state.status === "success" ? (
          <p role="status" className="mt-10 rounded-2xl bg-white px-6 py-5 text-[#1D2A4D] font-medium shadow-sm">
            {state.message}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-10 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <label htmlFor="landing-email" className="sr-only">Email address</label>
            <input
              id="landing-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-full border border-[#1D2A4D]/15 bg-white px-6 py-3.5 text-[#1D2A4D] placeholder:text-[#5B6478]/70 outline-none focus:border-[#1D2A4D]/50 focus:ring-2 focus:ring-[#1D2A4D]/10"
            />
            {/* honeypot: hidden from people */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#1D2A4D] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#2A3A63] disabled:opacity-60"
            >
              {busy ? "Sending…" : button}
            </button>
          </form>
        )}

        {state.status === "error" && (
          <p role="alert" className="mt-4 text-sm text-[#B4232C]">{state.message}</p>
        )}
      </div>
    </section>
  );
}

function Footer({ logo, email, phone, line }) {
  const tel = (phone || "").replace(/[^\d+]/g, "");
  return (
    <footer className="bg-[#1D2A4D] text-white">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-14 grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          {logo?.src ? (
            <Img image={logo} sizes="160px" className="h-12 w-auto object-contain rounded-md" />
          ) : (
            <span className="text-lg font-semibold tracking-wide">Sleep Bonanza</span>
          )}
        </div>

        {(email || phone) && (
          <div className="md:text-right">
            <p className="text-xs uppercase tracking-[0.25em] text-white/60 mb-3">Contact us</p>
            {email && (
              <a href={`mailto:${email}`} className="block text-lg font-medium hover:underline underline-offset-4">
                {email}
              </a>
            )}
            {phone && (
              <a href={`tel:${tel}`} className="mt-1 block text-white/85 hover:underline underline-offset-4">
                {phone}
              </a>
            )}
          </div>
        )}
      </div>
      <div className="border-t border-white/10">
        <p className="max-w-[1280px] mx-auto px-6 md:px-10 py-5 text-sm text-white/60">{line}</p>
      </div>
    </footer>
  );
}