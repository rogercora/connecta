import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { ConectaBrLogo } from './LandingNavbar';

const COLUMNS = [
  {
    title: 'Plataforma',
    links: [
      { label: 'Pautas ao vivo', href: '#processos' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Expansão municipal', href: '#cidades' },
      { label: 'Painel de SJC', href: '/feed' },
    ],
  },
  {
    title: 'Transparência',
    links: [
      { label: 'Querido Diário (OKBR)', href: 'https://queridodiario.ok.org.br/', external: true },
      { label: 'Privacidade e LGPD', href: '/cadastro' },
      { label: 'Acesso do cidadão', href: '/login' },
    ],
  },
  {
    title: 'Participação',
    links: [
      { label: 'Criar conta verificada', href: '/cadastro' },
      { label: 'Entrar no painel', href: '/login' },
      { label: 'Petições abertas', href: '/acoes' },
    ],
  },
];

export const LandingFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#09090B] text-zinc-400">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <ConectaBrLogo inverted />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Infraestrutura de inteligência cívica por CEP. Traduzimos atos oficiais do município em informação clara e ferramentas de mobilização comunitária.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {'external' in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-zinc-400 transition-colors duration-200 hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                      </a>
                    ) : link.href.startsWith('#') ? (
                      <a
                        href={link.href}
                        className="text-zinc-400 transition-colors duration-200 hover:text-white"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-zinc-400 transition-colors duration-200 hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ConectaBr · São José dos Campos, SP.</p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-crimson-500" />
            Dados protegidos em conformidade com a LGPD.
          </p>
        </div>
      </div>
    </footer>
  );
};
