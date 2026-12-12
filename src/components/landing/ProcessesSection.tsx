'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import {
  CATEGORY_LABEL,
  ProcessCategory,
  ProcessItem,
  buildWhatsAppUrl,
  formatNumber,
} from './shared';
import { SpotlightCard } from './MotionPrimitives';

const FALLBACK_PROCESSES: ProcessItem[] = [
  {
    id: 'p1',
    category: 'peticao',
    location: 'Jardim Satélite · SJC',
    title: 'Reabertura da UBS aos sábados para atendimento preventivo',
    summary:
      'Moradores solicitam plantão aos fins de semana para trabalhadores em horário comercial que não conseguem consulta de rotina.',
    supporters: 620,
    goal: 1000,
  },
  {
    id: 'l1',
    category: 'lei',
    location: 'Câmara de SJC',
    title: 'Novo limite de altura para prédios residenciais no Urbanova',
    summary:
      'Na prática: libera torres de até 12 andares em áreas hoje restritas a casas, alterando o trânsito na Av. Lineu de Moura.',
    supporters: 312,
    against: 88,
  },
  {
    id: 'z1',
    category: 'zeladoria',
    location: 'Vila Ema · SJC',
    title: 'Reparo estrutural no asfalto da Rua Paulo Setúbal',
    summary:
      'Cratera aberta há três semanas sem sinalização adequada. Vizinhos organizam protocolo conjunto junto à Secretaria de Manutenção.',
    supporters: 147,
  },
  {
    id: 'l2',
    category: 'lei',
    location: 'Câmara de SJC',
    title: 'Cobrança da taxa de coleta de resíduos acoplada ao IPTU',
    summary:
      'Resumo do texto: imóveis de até 100 m² terão acréscimo estimado de R$ 18 mensais no carnê do próximo exercício fiscal.',
    supporters: 129,
    against: 401,
  },
];

const TABS: { id: 'todos' | ProcessCategory; label: string }[] = [
  { id: 'todos', label: 'Todas' },
  { id: 'peticao', label: 'Petições' },
  { id: 'lei', label: 'Câmara e Diário' },
  { id: 'zeladoria', label: 'Zeladoria' },
];

interface ProcessesSectionProps {
  userProcesses: ProcessItem[];
  liveProcesses?: ProcessItem[];
  isLive?: boolean;
}

export const ProcessesSection: React.FC<ProcessesSectionProps> = ({
  userProcesses,
  liveProcesses,
  isLive = false,
}) => {
  const [activeTab, setActiveTab] = useState<'todos' | ProcessCategory>('todos');
  const [participation, setParticipation] = useState<
    Record<string, true | 'favor' | 'contra'>
  >({});

  const baseList =
    liveProcesses && liveProcesses.length > 0 ? liveProcesses : FALLBACK_PROCESSES;

  const allItems = useMemo(
    () => [...userProcesses, ...baseList],
    [userProcesses, baseList]
  );

  const items = useMemo(
    () =>
      activeTab === 'todos'
        ? allItems
        : allItems.filter((item) => item.category === activeTab),
    [activeTab, allItems]
  );

  const counts = useMemo(
    () => ({
      todos: allItems.length,
      peticao: allItems.filter((i) => i.category === 'peticao').length,
      lei: allItems.filter((i) => i.category === 'lei').length,
      zeladoria: allItems.filter((i) => i.category === 'zeladoria').length,
    }),
    [allItems]
  );

  const handleSupport = (id: string) => {
    setParticipation((prev) => ({ ...prev, [id]: true }));
  };

  const handleVote = (id: string, vote: 'favor' | 'contra') => {
    setParticipation((prev) => ({ ...prev, [id]: vote }));
  };

  return (
    <section id="processos" className="border-b border-zinc-200 bg-[#FAFAFA] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="font-mono text-[11px] uppercase tracking-widest text-crimson-600">
              {isLive
                ? 'Dados ao vivo · Piloto São José dos Campos'
                : 'Radar de pautas · Piloto São José dos Campos'}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[2.75rem] sm:leading-[1.08]">
              O que está em discussão{' '}
              <span className="font-serif font-normal italic text-crimson-600">agora</span>
            </h2>
          </motion.div>

          {/* Animated sliding pill tabs */}
          <div
            role="tablist"
            aria-label="Filtrar pautas por tipo"
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-zinc-200 bg-white p-1.5"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    active ? 'text-white' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-process-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-zinc-950"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 font-mono text-[11px] tabular-nums ${
                      active ? 'text-zinc-300' : 'text-zinc-400'
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid com Spotlight reativo ao cursor */}
        <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const state = participation[item.id];
              const isLaw = item.category === 'lei';
              const favorCount =
                item.supporters + (state === 'favor' || state === true ? 1 : 0);
              const againstCount = (item.against ?? 0) + (state === 'contra' ? 1 : 0);
              const totalVotes = Math.max(1, favorCount + againstCount);
              const favorPct = Math.round((favorCount / totalVotes) * 100);
              const goalPct = item.goal
                ? Math.min(100, Math.round((favorCount / item.goal) * 100))
                : null;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.05, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <SpotlightCard className="h-full rounded-3xl border border-zinc-200/90 bg-white transition-colors duration-200 hover:border-crimson-300/80">
                    <article className="flex h-full flex-col justify-between p-6 sm:p-7">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                          <span className="uppercase tracking-wider text-crimson-600">
                            {item.isUserCreated ? 'Sua petição' : CATEGORY_LABEL[item.category]}
                          </span>
                          <span className="text-zinc-500">{item.location}</span>
                        </div>

                        <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-zinc-950 sm:text-[22px]">
                          {item.title}
                        </h3>

                        <p className="mt-3 text-[14.5px] leading-[1.65] text-zinc-600">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-zinc-100 pt-5">
                        {isLaw ? (
                          <div>
                            <div className="flex items-center justify-between font-mono text-xs tabular-nums text-zinc-600">
                              <span>
                                A favor: {formatNumber(favorCount)} ({favorPct}%)
                              </span>
                              <span>Contra: {formatNumber(againstCount)}</span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                              <motion.div
                                initial={{ width: 0 }}
                                whileInView={{ width: `${favorPct}%` }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                className="h-full rounded-full bg-zinc-950"
                              />
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleVote(item.id, 'favor')}
                                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                                    state === 'favor'
                                      ? 'border-zinc-950 bg-zinc-950 text-white'
                                      : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
                                  }`}
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  A favor
                                </motion.button>
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleVote(item.id, 'contra')}
                                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${
                                    state === 'contra'
                                      ? 'border-crimson-600 bg-crimson-600 text-white'
                                      : 'border-zinc-200 bg-white text-zinc-800 hover:border-crimson-400'
                                  }`}
                                >
                                  <ThumbsDown className="h-3.5 w-3.5" />
                                  Contra
                                </motion.button>
                              </div>

                              <Link
                                href="/feed"
                                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors duration-200 hover:text-zinc-950"
                              >
                                Ver detalhes
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-baseline justify-between font-mono text-xs tabular-nums text-zinc-600">
                              <span>
                                <strong className="font-semibold text-zinc-950">
                                  {formatNumber(favorCount)}
                                </strong>{' '}
                                {item.goal
                                  ? `de ${formatNumber(item.goal)} assinaturas`
                                  : 'vizinhos apoiando'}
                              </span>
                              {goalPct !== null && (
                                <span className="text-crimson-600">{goalPct}%</span>
                              )}
                            </div>

                            {goalPct !== null && (
                              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                                <motion.div
                                  initial={{ width: 0 }}
                                  whileInView={{ width: `${goalPct}%` }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                                  className="h-full rounded-full bg-crimson-600"
                                />
                              </div>
                            )}

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleSupport(item.id)}
                                disabled={state === true}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors duration-200 ${
                                  state === true
                                    ? 'border border-zinc-200 bg-zinc-50 text-zinc-500'
                                    : 'bg-crimson-600 text-white hover:bg-crimson-700'
                                }`}
                              >
                                {state === true ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-crimson-600" />
                                    Apoio registrado
                                  </>
                                ) : (
                                  'Apoiar esta pauta'
                                )}
                              </motion.button>

                              <a
                                href={buildWhatsAppUrl(
                                  `${item.title} (${item.location}). Veja e apoie no ConectaBr: https://connectabrasil.vercel.app`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors duration-200 hover:text-zinc-950"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                                Compartilhar
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6 text-sm text-zinc-500">
          <p>
            Todas as matérias oficiais preservam o vínculo com a publicação original do município.
          </p>
          <Link
            href="/feed"
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-950 transition-colors duration-200 hover:text-crimson-600"
          >
            Abrir feed completo de SJC
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
