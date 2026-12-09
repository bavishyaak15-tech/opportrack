import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="page-shell">
      <Navbar onMenuClick={() => setMenuOpen(true)} />
      <div className="mx-auto flex max-w-[1440px]">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 lg:px-9 lg:py-9"><Outlet /></main>
      </div>
    </div>
  );
}
