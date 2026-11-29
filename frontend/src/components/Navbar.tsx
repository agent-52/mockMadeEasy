import { Bell, Moon, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router";
import "../componentStyles/navbar.css";

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Practice", href: "/interview/setup" },
  { label: "Reviews", href: "/past-sessions" },
  { label: "Analytics", href: "/dashboard" },
];

export function Navbar() {
  const location = useLocation();
  return (
    <header className="app-navbar">
      <Link to="/dashboard" className="app-navbar__brand"><span className="app-navbar__logo"><img src="/images/logo.png" alt="" /></span><span>MockMadeEasy</span></Link>
      <nav aria-label="Main navigation" className="app-navbar__links">
        {navItems.map((item) => {
          const active = item.href === "/dashboard" ? location.pathname === "/dashboard" : item.href === "/past-sessions" ? location.pathname === "/past-sessions" || location.pathname.includes("/review") : location.pathname === item.href;
          return <Link key={item.label} to={item.href} className={active ? "is-active" : ""}>{item.label}</Link>;
        })}
      </nav>
      <div className="app-navbar__tools"><span aria-hidden="true"><Moon size={18} /></span><span aria-hidden="true"><Bell size={18} /></span><Link to="/account-settings" aria-label="Account settings" className="app-navbar__avatar"><UserRound size={17} /></Link></div>
    </header>
  );
}
