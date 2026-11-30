import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Monitor, SlidersHorizontal, Ticket, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useQueue } from '../hooks/useQueue';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { visitorDetails } = useQueue();
  const activeVisitorToken =
    visitorDetails &&
    (visitorDetails.token.status === 'waiting' ||
      visitorDetails.token.status === 'serving')
      ? visitorDetails.token
      : null;

  const navItems = [
    { to: '/token', label: 'Get Token', icon: Ticket },
    {
      to: '/queue',
      label: activeVisitorToken ? `My Token (${activeVisitorToken.number})` : 'Live Queue',
      icon: null,
      highlight: Boolean(activeVisitorToken),
    },
    { to: '/operator', label: 'Operator', icon: SlidersHorizontal },
    { to: '/board', label: 'TV Board', icon: Monitor },
  ];

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="rounded-lg focus-visible:outline-blue-600">
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                {item.highlight && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  {item.highlight && (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
