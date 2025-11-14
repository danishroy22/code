'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/assets/MauGuard.png'; // <-- your logo

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/incidents', label: 'Incidents', icon: '🚨' },
    { href: '/reports', label: 'Reports', icon: '📋' },
    { href: '/routing', label: 'Routing', icon: '🗺️' },
  ];

  return (
    <aside className="w-64 bg-[#1B2333] border-r border-white/10 min-h-screen flex flex-col">
      {/* Logo + Title */}
      <div className="p-6 flex items-center gap-3">
        <Image
          src={Logo}
          alt="MauGuard Logo"
          width={40}
          height={40}
          className="rounded-md"
        />
        <div>
          <h1 className="text-xl font-bold text-white">MauGuard</h1>
          <p className="text-slate-500 text-xs">Infrastructure Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-3 py-6 flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:bg-[#2B3150] hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
