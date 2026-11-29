import { useState, useEffect } from "react";
import { Link } from "react-router";
import { authStore } from "../../store/auth.store";
const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Analytics", href: "#analytics" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const isAuthenticated = authStore((s: any) => s.isAuthenticated);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <nav className={scrolled ? "navbar scrolled" : "navbar"}>
      {/* ── Main bar ── */}
      <div className="navbar-inner">
        {/* Logo */}
        <a href="#" className="navbar-brand" style={{ textDecoration: "none" }}>
          <div className="navbar-logo-icon">
            <img src="/images/logo.png" alt="" />
          </div>
          <span className="navbar-brand-name">MockMadeEasy</span>
        </a>

        {/* Center nav links — hidden on mobile via CSS media query */}
        <div className="navbar-links-center">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={label} href={href} className="nav-link-pill">
              {label}
            </a>
          ))}
        </div>

        {/* Right actions */}
        <div className="navbar-actions">
          {isAuthenticated ? <Link to="/dashboard"><button className="btn-nav-start">Go to Dashboard</button></Link> : <>
            <Link to="/auth"><button className="btn-nav-login">Login</button></Link>
            <Link to="/auth"><button className="btn-nav-start">Get Started</button></Link>
          </>}

          {/* Hamburger — visible on mobile via CSS media query */}
          <button
            className="navbar-hamburger"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown ── */}
      {mobileOpen && (
        <div className="navbar-mobile">
          <div className="navbar-mobile-links">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="navbar-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </a>
            ))}
          </div>
          <div className="navbar-mobile-ctas">
            {isAuthenticated ? <Link to="/dashboard"><button className="btn-nav-start">Go to Dashboard</button></Link> : <>
              <Link to="/auth"><button className="btn-nav-login">Login</button></Link>
              <Link to="/auth"><button className="btn-nav-start">Get Started</button></Link>
            </>}
          </div>
        </div>
      )}
    </nav>
  );
}
