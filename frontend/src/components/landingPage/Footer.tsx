const FOOTER_COLS = [
  {
    title: "Product",
    links: ["Features", "How it works", "Pricing", "Changelog", "Roadmap"],
  },
  {
    title: "Practice",
    links: ["Frontend", "Backend", "System Design", "DSA", "Behavioral"],
  },
  { title: "Company", links: ["About", "Blog", "Careers", "Press", "Contact"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookies", "Security"] },
];

export function Footer() {
  return (
    <footer className="section-sm">
      <div className="section-inner">
        <div className="grid-footer">
          <div>
            <div className="footer-logo-row">
              <div className="footer-logo-icon">
                <img src="/images/logo.png" alt="" />
              </div>
              <span className="footer-brand-name">MockMadeEasy</span>
            </div>
            <p className="footer-brand-desc">
              AI-powered technical interview practice for software engineers.
            </p>
          </div>
          {FOOTER_COLS.map(({ title, links }) => (
            <div key={title}>
              <p className="footer-col-title">{title}</p>
              <div className="footer-links">
                {links.map((l) => (
                  <button key={l} className="footer-link">
                    {l}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p className="footer-copy">
            © 2024 MockMadeEasy. All rights reserved.
          </p>
          <p className="footer-copy">Built for engineers who want the offer.</p>
        </div>
      </div>
    </footer>
  );
}
