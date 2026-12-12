'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const STEPS = [
  {
    number: '01',
    title: 'Coleta noturna do Diário Oficial',
    body: 'Todas as madrugadas, varremos a edição oficial do município e filtramos burocracia interna de RH para destacar apenas decretos, obras e projetos de lei que alteram a rotina da cidade.',
    meta: 'Cron 02:00 BRT · Fontes públicas',
  },
  {
    number: '02',
    title: 'Raio-X em português claro por CEP',
    body: 'Traduzimos o juridiquês para impacto prático na sua rua — apontando exatamente o bairro, a mudança prevista e mantendo o acesso direto ao PDF oficial.',
    meta: 'IA Cívica · Geolocalização por bairro',
  },
  {
    number: '03',
    title: 'Termômetro real da vizinhança',
    body: 'Moradores verificados votam a favor ou contra e registram argumentos. Ao atingir o quórum definido para a cidade, a pauta vira mobilização formal.',
    meta: 'Quórum configurável por município',
  },
  {
    number: '04',
    title: 'Abaixo-assinado em PDF pronto para protocolo',
    body: 'Batida a meta de assinaturas, geramos automaticamente o dossiê em PDF com protocolo, lista de apoiadores e fundamentação para entrega direta à Câmara ou Prefeitura.',
    meta: 'PDF oficial · Entrega rastreável',
  },
];

export const HowItWorksSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 72%', 'end 65%'],
  });
  const beamScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="como-funciona"
      ref={containerRef}
      className="border-b border-zinc-200 bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Coluna Sticky */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-crimson-600">
                Arquitetura de pressão cívica
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-zinc-950 sm:text-[2.85rem]">
                Do Diário Oficial ao protocolo em{' '}
                <span className="font-serif font-normal italic text-crimson-600">
                  quatro etapas
                </span>
              </h2>
              <p className="mt-5 text-[16px] leading-[1.65] text-zinc-600">
                Decisões municipais costumam passar despercebidas em PDFs extensos. Criamos um fluxo contínuo que transforma publicação oficial em voz organizada do bairro.
              </p>
            </motion.div>
          </div>

          {/* Timeline com feixe Carmesim guiado por scroll */}
          <div className="relative lg:col-span-7">
            {/* Trilho de fundo */}
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-[19px] top-6 w-[2px] bg-zinc-100"
            />
            {/* Feixe Carmesim animado pelo scroll */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: beamScaleY }}
              className="absolute bottom-6 left-[19px] top-6 w-[2px] origin-top bg-crimson-600"
            />

            <ol className="space-y-8">
              {STEPS.map((step, idx) => (
                <motion.li
                  key={step.number}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative pl-14"
                >
                  {/* Nó numerado na linha do tempo */}
                  <span className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-200 bg-white font-mono text-xs font-semibold text-crimson-600 shadow-xs">
                    {step.number}
                  </span>

                  <div className="rounded-3xl border border-zinc-200/80 bg-[#FAFAFA] p-6 transition-colors duration-200 hover:border-crimson-200 hover:bg-white sm:p-7">
                    <h3 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-[1.65] text-zinc-600">
                      {step.body}
                    </p>
                    <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      {step.meta}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};
