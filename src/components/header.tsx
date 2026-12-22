'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const links = [
  ['Home', '/'], ['Projects', '/projects'], ['Journal', '/journal'],
  ['Studio', '/#studio'], ['Contact', '/#contact'],
];

export function Wordmark() {
  return (
    <Link href="/" className="wordmark">
      <span>FORMA</span><small>Architecture &amp; Interiors</small>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        document.getElementById('menu-toggle')?.focus();
      }
    }}>
      <div className="frame header-inner">
        <Wordmark />
        <button type="button" className="menu-toggle" id="menu-toggle" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'} <span aria-hidden="true">{open ? '×' : '☰'}</span>
        </button>
        <nav id="primary-navigation" aria-label="Main navigation" className={open ? 'site-nav is-open' : 'site-nav'}>
          {links.map(([label, href]) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href + '/'));
            return <Link key={href} href={href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>;
          })}
        </nav>
      </div>
    </header>
  );
}
