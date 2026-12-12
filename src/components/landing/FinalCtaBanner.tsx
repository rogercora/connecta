'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MagneticButton, SpotlightCard } from './MotionPrimitives';

interface FinalCtaBannerProps {
  onFocusCep: () => void;
  onOpenPetition: () => void;
}

export const FinalCtaBanner: React.FC<FinalCtaBannerProps> = ({
  onFocusCep,
  onOpenPetition,
}) => {
  return (
    <section className="bg-[#FAFAFA] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SpotlightCard
          spotlightColor="rgba(225, 29, 72, 0.18)"
          className="rounded-[2rem] border border-zinc-800 bg-[#09090B] px-6 py-16 text-center text-white sm:px-12 lg:py-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl"
          >
            <p className="font-mono text-[11px] uppercase tracking-widest text-crimson-400">
              Independência editorial · Dados abertos
            </p>

            <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              Democracia local não deveria exigir advogado para{' '}
              <span className="font-serif font-normal italic text-crimson-500">entender</span>{' '}
              ou{' '}
              <span className="font-serif font-normal italic text-crimson-500">participar</span>.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
              Sem vínculo partidário, sem anúncios políticos e com acesso gratuito ao histórico de pautas da sua região.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <MagneticButton
                type="button"
                onClick={onFocusCep}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-crimson-500 sm:w-auto"
              >
                Consultar meu CEP
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <button
                type="button"
                onClick={onOpenPetition}
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:border-white/30 hover:bg-white/10 sm:w-auto"
              >
                Criar abaixo-assinado
              </button>
            </div>
          </motion.div>
        </SpotlightCard>
      </div>
    </section>
  );
};
