import Link from 'next/link';
import { ThemeSelector } from './ThemeSelector';

const nav = [
  ['Blog', '/blog'],
  ['About', '/about'],
  ['Books', '/books'],
  ['Projects', '/projects'],
  ['Photography', '/photography'],
];

export function Header() {
  return <header className="site-header">
    <Link href="/" className="logo">Naren Yellavula</Link>
    <div className="header-controls"><nav className="nav" aria-label="Main">
      {nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
    </nav><ThemeSelector /></div>
  </header>;
}
