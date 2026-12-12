'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  MoveHorizontal,
  ScanLine,
} from 'lucide-react';
import { CepParticipation } from './CepParticipation';

export interface LivePautaSpecimen {
  id: string;
  protocol: string;
  bairro: string;
  titulo: string;
  rawExcerpt: string;
  translatedImpact: string;
  sourceLabel: string;
}

const FALLBACK_SPECIMENS: LivePautaSpecimen[] = [
  {
    id: 'specimen-1',
    protocol: 'DO-SJC · ED. 3.142',
    bairro: 'Jardim Satélite · Zona Sul',
    titulo: 'Reordenamento de faixa exclusiva e pontos de embarque na Av. Andrômeda',
    rawExcerpt:
      'DECRETO Nº 19.742 — Dispõe sobre a alteração parcial do Anexo III da Lei Complementar nº 623/2019, autorizando o remanejamento viário de pontos de parada e conversão à esquerda nos trechos compreendidos entre as estacas 14+20 e 28+00, revogando disposições em contrário.',
    translatedImpact:
      '3 pontos de ônibus da Av. Andrômeda mudam de quarteirão e o retorno próximo à Praça do Sol será fechado nos horários de pico. Afeta o trajeto diário de quem sai do Satélite e Bosque.',
    sourceLabel: 'Diário Oficial de São José dos Campos',
  },
  {
    id: 'specimen-2',
    protocol: 'PL-SJC · 214/2026',
    bairro: 'Urbanova · Zona Oeste',
    titulo: 'Revisão do gabarito máximo para novas torres próximas à área de preservação',
    rawExcerpt:
      'PROJETO DE LEI COMPLEMENTAR — Altera o coeficiente de aproveitamento básico e o gabarito de altura na Macrozona de Ocupação Controlada II, conforme parâmetros urbanísticos descritos no Art. 41, § 2º do Plano Diretor vigente.',
    translatedImpact:
      'Permite prédios de até 12 andares em lotes que hoje limitam construções a 4 pavimentos, aumentando o fluxo de veículos na Av. Lineu de Moura sem previsão de nova alça viária.',
    sourceLabel: 'Câmara Municipal de São José dos Campos',
  },
];

const MARQUEE_ITEMS = [
  'Jardim Aquárius',
  'Urbanova',
  'Vila Ema',
  'Jardim Satélite',
  'Bosque dos Eucaliptos',
  'Centro Histórico',
  'Parque Industrial',
  'Santana',
  'Diário Oficial SJC',
  'Câmara Municipal',
  'Petição em PDF',
];

interface HeroSectionProps {
  cepInputRef: React.RefObject<HTMLInputElement | null>;
  onOpenPetition: () => void;
  liveSpecimens?: LivePautaSpecimen[];
  pautasCount?: number | null;
  peticoesCount?: number | null;
}

/**
 * Scanner interativo "Raio-X do Diário Oficial":
 * Arraste ou passe o cursor para revelar em tempo real a tradução da IA sobre o texto jurídico original.
 */
const GazetteXRayScanner: React.FC<{
  specimens: LivePautaSpecimen[];
}> = ({ specimens }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scanPct, setScanPct] = useState(64);
  const [isInteracting, setIsInteracting] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const active = specimens[selectedIndex] ?? specimens[0];

  // Demonstração cinemática suave na entrada antes da interação do usuário
  useEffect(() => {
    if (isInteracting) return;
    let frame = 0;
    let rafId = 0;
    const animate = () => {
      frame += 0.018;
      // Oscila gentilmente entre 38% e 76% para mostrar que o raio-X é vivo e arrastável
      const next = 57 + Math.sin(frame) * 19;
      setScanPct(next);
      rafId = requestAnimationFrame(animate);
    };
    const timeout = setTimeout(() => {
      rafId = requestAnimationFrame(animate);
    }, 600);
    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId);
    };
  }, [isInteracting]);

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setScanPct(Math.max(8, Math.min(92, raw)));
  };

  return (
    <div className="relative">
      {/* Frame principal do Scanner */}
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#111115] shadow-2xl shadow-black/50">
        {/* Topbar técnica */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#15151A] px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <ScanLine className="h-4 w-4 shrink-0 text-crimson-500" />
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] text-zinc-400">
                RAIO-X DO DIÁRIO OFICIAL · {active.protocol}
              </p>
              <p className="truncate text-xs font-medium text-white">
                {active.bairro}
              </p>
            </div>
          </div>

          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-300 sm:inline-flex">
            <MoveHorizontal className="h-3 w-3 text-crimson-400" />
            Arraste para escanear
          </span>
        </div>

        {/* Área interativa de comparação Raio-X */}
        <div
          ref={containerRef}
          onPointerDown={(e) => {
            setIsInteracting(true);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'mouse') {
              setIsInteracting(true);
              updateFromClientX(e.clientX);
            }
          }}
          onPointerLeave={() => setIsInteracting(false)}
          className="relative h-[340px] cursor-ew-resize select-none overflow-hidden sm:h-[360px]"
        >
          {/* CAMADA BASE (Direita): Documento Oficial Burocrático */}
          <div className="absolute inset-0 flex flex-col justify-between bg-[#1B1A18] p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Texto Jurídico Original
                </span>
                <span>PDF PÚBLICO</span>
              </div>

              <h3 className="mt-4 font-mono text-sm font-semibold uppercase leading-snug text-zinc-300">
                {active.titulo}
              </h3>

              <p className="mt-4 font-mono text-[12.5px] leading-[1.75] text-zinc-400">
                {active.rawExcerpt}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-zinc-500">
              <span>{active.sourceLabel}</span>
              <span>ARQUIVO BRUTO</span>
            </div>
          </div>

          {/* CAMADA DECODIFICADA (Esquerda, recortada pelo scanPct): Tradução Cívica */}
          <div
            style={{ clipPath: `inset(0 ${100 - scanPct}% 0 0)` }}
            className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-[#161116] via-[#121218] to-[#0D0D12] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-crimson-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-crimson-500" />
                  Traduzido para o seu bairro
                </span>
                <span>IMPACTO REAL</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className="mt-4 font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.015em] text-white sm:text-[28px]">
                    {active.titulo}
                  </h3>

                  <p className="mt-4 text-[14.5px] leading-[1.65] text-zinc-200">
                    {active.translatedImpact}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t border-crimson-500/20 pt-3">
              <span className="font-mono text-[11px] text-crimson-300">
                Leitura automática · 02:00 BRT
              </span>
              <Link
                href="/feed"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-crimson-400"
              >
                Votar no painel
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* FEIXE LASER CARMESIM DO SCANNER */}
          <div
            style={{ left: `${scanPct}%` }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-crimson-500 shadow-[0_0_24px_2px_rgba(225,29,72,0.85)]"
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-crimson-400/70 bg-[#09090B] text-crimson-400 shadow-lg">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Rodapé do Scanner: Seletor de pautas reais */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#15151A] px-5 py-3">
          <div className="flex items-center gap-1.5">
            {specimens.slice(0, 3).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors duration-200 ${
                  idx === selectedIndex
                    ? 'bg-crimson-600 text-white'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] text-zinc-400">
            {Math.round(scanPct)}% decodificado
          </span>
        </div>
      </div>
    </div>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  cepInputRef,
  onOpenPetition,
  liveSpecimens,
  pautasCount,
  peticoesCount,
}) => {
  const specimens =
    liveSpecimens && liveSpecimens.length > 0 ? liveSpecimens : FALLBACK_SPECIMENS;

  // Cursor spotlight suave no fundo do Hero
  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const spotlightBg = useMotionTemplate`radial-gradient(620px circle at ${mouseX}px ${mouseY}px, rgba(225, 29, 72, 0.13), transparent 70%)`;

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <section
      onMouseMove={handleHeroMouseMove}
      className="relative overflow-hidden bg-[#09090B] text-white"
    >
      {/* Architectural Blueprint Grid + Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_60%,transparent_100%)]"
      />
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:pb-24 lg:pt-16">
        {/* Status strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[11px] text-zinc-400"
        >
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-crimson-500" />
            </span>
            <span>PILOTO SÃO JOSÉ DOS CAMPOS · MONITORAMENTO CONTÍNUO</span>
          </div>
          <div className="flex items-center gap-4 tabular-nums text-zinc-400">
            {typeof pautasCount === 'number' && pautasCount > 0 ? (
              <span>{pautasCount} pautas oficiais no ar</span>
            ) : (
              <span>Diário Oficial + Câmara Municipal</span>
            )}
            {typeof peticoesCount === 'number' && peticoesCount > 0 && (
              <>
                <span className="text-white/15">/</span>
                <span>{peticoesCount} petições abertas</span>
              </>
            )}
          </div>
        </motion.div>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Coluna Esquerda: Tipografia Cinética + CEP */}
          <div className="lg:col-span-7">
            <h1 className="text-[2.7rem] font-semibold leading-[1.03] tracking-[-0.035em] text-white sm:text-[3.85rem] lg:text-[4.45rem]">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  O que a prefeitura decide
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="block font-serif font-normal italic text-crimson-500"
                >
                  chega na sua rua
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.72, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  antes de virar fato.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-[16.5px] leading-[1.65] text-zinc-400 sm:text-lg"
            >
              Lemos o Diário Oficial todas as madrugadas, traduzimos decretos e projetos de lei para o impacto real no seu CEP e transformamos apoio de vizinhos em abaixo-assinado pronto para protocolo.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8"
            >
              <CepParticipation inputRef={cepInputRef} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm"
            >
              <button
                type="button"
                onClick={onOpenPetition}
                className="inline-flex items-center gap-1.5 font-medium text-white underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-crimson-400 hover:decoration-crimson-500"
              >
                Iniciar abaixo-assinado do bairro
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/feed"
                className="inline-flex items-center gap-1.5 font-medium text-zinc-400 transition-colors duration-200 hover:text-white"
              >
                Explorar painel completo
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          </div>

          {/* Coluna Direita: Scanner Interativo Raio-X */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <GazetteXRayScanner specimens={specimens} />
          </motion.div>
        </div>
      </div>

      {/* Infinite Marquee de Bairros & Cobertura Real */}
      <div className="relative z-10 overflow-hidden border-t border-white/10 bg-[#0D0D11] py-3.5">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-8 font-mono text-xs uppercase tracking-widest text-zinc-400"
            >
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-crimson-600" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
