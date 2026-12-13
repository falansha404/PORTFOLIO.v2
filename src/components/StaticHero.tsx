import { profile } from "@/lib/data";

/**
 * Server-rendered hero.
 *
 * This is the same markup and the same CSS classes as the real hero inside the
 * workspace, rendered into the HTML at build time so the largest text on the page
 * (name, role, bio) paints with the first paint instead of waiting for hydration.
 *
 * On phones it stands in for the boot splash: the workspace mounts over it and
 * `html.app-mounted` hides it in the same frame the real hero appears. On wider
 * screens it is hidden by CSS and the splash is used, because the desktop artboard
 * is inset by the toolbars and cannot be reproduced here without a layout jump.
 */
export function StaticHero() {
  return (
    <div id="ssr-hero" aria-hidden="true">
      <div className="ssr-artboard">
        <div className="ps-artboard-content">
          <section className="ps-hero">
            <div className="ps-hero-glow g1" />
            <div className="ps-hero-glow g2" />
            <div className="ps-hero-tag">
              <span>Graphic Designer · 4+ years</span>
            </div>
            <h1 className="ps-hero-name">
              <span>Abdullah </span>
              <span className="accent">Emad</span>
            </h1>
            <div className="ps-hero-role">
              Graphic Designer from Egypt · Social Media · Packaging · T-Shirts
            </div>
            <p className="ps-hero-bio">{profile.bio}</p>
            <div className="ps-hero-meta">
              <span className="ps-meta-chip">{profile.location}</span>
              {profile.specialties.map((s) => (
                <span key={s} className="ps-meta-chip">
                  {s}
                </span>
              ))}
            </div>
            <div className="ps-hero-cta">
              <a
                className="ps-cta-btn ps-cta-primary"
                href="/Abdullah-Emad-CV.pdf"
                download="Abdullah-Emad-CV.pdf"
              >
                <span>Download CV</span>
                <span className="ps-cta-badge">PDF</span>
              </a>
              <a className="ps-cta-btn ps-cta-ghost" href="#contact">
                <span>Get in touch</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
