'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { MagneticButton } from './MotionPrimitives';

/** Logo original oficial ConectaBr (preservado integralmente) */
export const ConectaBrLogo: React.FC<{ className?: string; inverted?: boolean }> = ({
  className = '',
  inverted = false,
}) => (
  <span className={`inline-flex items-center gap-3 ${className}`}>
    <span
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-xs transition-transform duration-200 hover:scale-105 ${
        inverted
          ? 'border border-zinc-800 bg-zinc-900'
          : 'border border-zinc-200 bg-white shadow-xs'
      }`}
    >
      <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Corpo do Megafone Cívico */}
        <path
          d="M 12 16 L 22 12 L 22 28 L 12 24 Z"
          fill="#E11D48"
          stroke="#BE123C"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="8" y="17" width="5" height="6" rx="1.5" fill={inverted ? '#FFFFFF' : '#18181B'} />
        <path
          d="M 14 24 L 16 30 L 19 30 L 17 24"
          stroke={inverted ? '#FFFFFF' : '#18181B'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Ondas sonoras de pressão popular */}
        <path d="M 26 14 A 9 9 0 0 1 26 26" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 30 11 A 14 14 0 0 1 30 29" stroke="#FB7185" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </span>
    <span className="flex flex-col">
      <span
        className={`font-display text-xl font-extrabold leading-none tracking-tight ${
          inverted ? 'text-white' : 'text-zinc-950'
        }`}
      >
        Conecta<span className="text-crimson-600">Br</span>
      </span>
      <span
        className={`mt-1 text-[9.5px] font-bold uppercase leading-tight tracking-wider ${
          inverted ? 'text-zinc-400' : 'text-zinc-500'
        }`}
      >
        Democracia Direta
      </span>
    </span>
  </span>
);

const LandingAuthLink: React.FC<{ mobile?: boolean; onClick?: () => void }> = ({
  mobile = false,
  onClick,
}) => {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoggedIn = Boolean(isAuthenticated && user);
  const href = isLoggedIn ? '/feed' : '/login';
  const label = isLoggedIn ? 'Abrir painel' : 'Entrar';

  if (mobile) {
    return (
      <Link
        href={href}
        onClick={onClick}
        className="flex items-center justify-between border-b border-white/10 py-3.5 text-base font-medium text-white"
      >
        <span>{label}</span>
        <ArrowUpRight className="h-4 w-4 text-zinc-400" />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:text-white"
    >
      {label}
      {isLoggedIn && <ArrowUpRight className="h-3.5 w-3.5 text-crimson-500" />}
    </Link>
  );
};

interface LandingNavbarProps {
  onFocusCep: () => void;
  onOpenPetition: () => void;
}

const NAV_LINKS = [
  { href: '#processos', label: 'Pautas ao vivo' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#cidades', label: 'Expansão' },
];

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onFocusCep,
  onOpenPetition,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-white/10 bg-[#09090B]/88 backdrop-blur-xl'
          : 'border-white/5 bg-[#09090B]'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-5">
          <Link href="/" aria-label="ConectaBr — Página inicial">
            <ConectaBrLogo inverted />
          </Link>
          <span className="hidden h-5 w-px bg-white/10 lg:inline-block" aria-hidden="true" />
          <span className="hidden items-center gap-2 font-mono text-[11px] text-zinc-400 lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-crimson-500" />
            SJC · PILOTO ATIVO
          </span>
        </div>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative text-sm font-medium text-zinc-400 transition-colors duration-200 hover:text-white"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-[1.5px] w-0 bg-crimson-500 transition-[width] duration-300 ease-editorial group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LandingAuthLink />
          <button
            type="button"
            onClick={onOpenPetition}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors duration-200 hover:border-white/30 hover:bg-white/10"
          >
            Criar petição
          </button>
          <MagneticButton
            type="button"
            onClick={onFocusCep}
            className="rounded-xl bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-crimson-500"
          >
            Consultar CEP
          </MagneticButton>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#0D0D11] px-5 md:hidden"
          >
            <div className="pb-6 pt-2">
              <nav className="flex flex-col" aria-label="Navegação móvel">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-white/10 py-3.5 text-base font-medium text-zinc-200"
                  >
                    {link.label}
                  </a>
                ))}
                <LandingAuthLink mobile onClick={() => setMenuOpen(false)} />
              </nav>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenPetition();
                  }}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white"
                >
                  Criar petição
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onFocusCep();
                  }}
                  className="rounded-xl bg-crimson-600 px-4 py-3 text-sm font-semibold text-white"
                >
                  Consultar CEP
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
