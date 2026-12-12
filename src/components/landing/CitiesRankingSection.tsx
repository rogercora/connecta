'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CITY_GOALS, formatNumber } from './shared';
import { MagneticButton } from './MotionPrimitives';

interface CitiesRankingSectionProps {
  onFocusCep: () => void;
}

const RADAR_NODES: Record<
  string,
  { x: number; y: number; arc: string; labelOffset: [number, number] }
> = {
  'São José dos Campos': { x: 210, y: 170, arc: '', labelOffset: [0, 26] },
  Jacareí: {
    x: 132,
    y: 212,
    arc: 'M 210 170 Q 168 178 132 212',
    labelOffset: [-6, 22],
  },
  Taubaté: {
    x: 318,
    y: 126,
    arc: 'M 210 170 Q 266 132 318 126',
    labelOffset: [4, -14],
  },
  'São Paulo': {
    x: 78,
    y: 120,
    arc: 'M 210 170 Q 145 122 78 120',
    labelOffset: [0, -14],
  },
};

export const CitiesRankingSection: React.FC<CitiesRankingSectionProps> = ({ onFocusCep }) => {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  return (
    <section id="cidades" className="relative overflow-hidden bg-[#09090B] py-20 text-white lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Esquerda: Copy + Radar SVG Interativo */}
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-crimson-500">
              Radar de expansão municipal
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[2.75rem]">
              Epicentro em São José dos Campos.{' '}
              <span className="font-serif font-normal italic text-crimson-500">
                Sua cidade é a próxima.
              </span>
            </h2>
            <p className="mt-4 max-w-lg text-[15.5px] leading-[1.65] text-zinc-400">
              Conectamos novos municípios conforme a demanda de moradores por CEP. Passe o mouse sobre uma cidade para visualizar o sinal de expansão.
            </p>

            {/* Mapa Radar SVG Animado */}
            <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#111115] p-4">
              <svg
                viewBox="0 0 420 280"
                className="h-auto w-full"
                role="img"
                aria-label="Radar de expansão do ConectaBr a partir de São José dos Campos"
              >
                {/* Anéis concêntricos centrados em SJC (210, 170) */}
                {[48, 96, 148, 200].map((r) => (
                  <circle
                    key={r}
                    cx="210"
                    cy="170"
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 5"
                  />
                ))}

                {/* Arcos de conexão animados */}
                {CITY_GOALS.filter((c) => !c.active).map((city, idx) => {
                  const node = RADAR_NODES[city.name];
                  if (!node) return null;
                  const isHighlighted = hoveredCity === city.name;
                  return (
                    <motion.path
                      key={city.name}
                      d={node.arc}
                      fill="none"
                      stroke={isHighlighted ? '#F43F5E' : 'rgba(225,29,72,0.45)'}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 1.1,
                        delay: 0.2 + idx * 0.18,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                  );
                })}

                {/* Nós das cidades */}
                {CITY_GOALS.map((city) => {
                  const node = RADAR_NODES[city.name];
                  if (!node) return null;
                  const isHighlighted = hoveredCity === city.name;
                  return (
                    <g key={city.name}>
                      {city.active && (
                        <motion.circle
                          cx={node.x}
                          cy={node.y}
                          r={16}
                          fill="rgba(225,29,72,0.18)"
                          animate={{ scale: [1, 1.45, 1], opacity: [0.6, 0.15, 0.6] }}
                          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                        />
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={city.active ? 6.5 : isHighlighted ? 6 : 4.5}
                        fill={city.active || isHighlighted ? '#E11D48' : '#FAFAFA'}
                        stroke="#09090B"
                        strokeWidth="2"
                      />
                      <text
                        x={node.x + node.labelOffset[0]}
                        y={node.y + node.labelOffset[1]}
                        textAnchor="middle"
                        className={`font-mono text-[10px] ${
                          city.active || isHighlighted ? 'fill-white font-semibold' : 'fill-zinc-400'
                        }`}
                      >
                        {city.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Direita: Lista interativa de cidades */}
          <div className="lg:col-span-6">
            <div className="space-y-3">
              {CITY_GOALS.map((city) => {
                const pct = city.active
                  ? 100
                  : Math.min(100, Math.round((city.current / city.goal) * 100));
                const isHovered = hoveredCity === city.name;

                return (
                  <div
                    key={city.name}
                    onMouseEnter={() => setHoveredCity(city.name)}
                    onMouseLeave={() => setHoveredCity(null)}
                    className={`rounded-2xl border p-5 transition-colors duration-200 ${
                      city.active
                        ? 'border-crimson-500/40 bg-crimson-950/20'
                        : isHovered
                          ? 'border-white/25 bg-white/[0.06]'
                          : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <h3 className="text-lg font-semibold text-white">{city.name}</h3>
                        <span className="font-mono text-xs text-zinc-500">{city.uf}</span>
                      </div>

                      {city.active ? (
                        <span className="font-mono text-[11px] uppercase tracking-wider text-crimson-400">
                          Piloto em operação
                        </span>
                      ) : (
                        <span className="font-mono text-xs tabular-nums text-zinc-300">
                          {formatNumber(city.current)} / {formatNumber(city.goal)} ({pct}%)
                        </span>
                      )}
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${
                          city.active ? 'bg-crimson-500' : 'bg-white/80'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <MagneticButton
                type="button"
                onClick={onFocusCep}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-200 hover:bg-crimson-500 hover:text-white"
              >
                Indicar minha cidade pelo CEP
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
