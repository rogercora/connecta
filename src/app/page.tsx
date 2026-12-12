'use client';

import React, { useEffect, useRef, useState } from 'react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection, LivePautaSpecimen } from '@/components/landing/HeroSection';
import { ProcessesSection } from '@/components/landing/ProcessesSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { CitiesRankingSection } from '@/components/landing/CitiesRankingSection';
import { FinalCtaBanner } from '@/components/landing/FinalCtaBanner';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { PetitionModal } from '@/components/landing/PetitionModal';
import { ScrollProgressBar } from '@/components/landing/MotionPrimitives';
import { ProcessItem } from '@/components/landing/shared';

interface RawPauta {
  id: string;
  titulo?: string;
  resumo_ia?: string;
  impacto_bairro?: string;
  bairro_alvo?: string;
  cidade_alvo?: string;
  fonte_diario?: string;
  votos_favor?: number;
  votos_contra?: number;
}

interface RawPeticao {
  id: string;
  titulo?: string;
  resumo?: string;
  bairro?: string;
  cidade?: string;
  assinaturas_count?: number;
  meta_assinaturas?: number;
}

export default function LandingPage() {
  const cepInputRef = useRef<HTMLInputElement>(null);
  const [petitionModalOpen, setPetitionModalOpen] = useState(false);
  const [userProcesses, setUserProcesses] = useState<ProcessItem[]>([]);
  const [liveSpecimens, setLiveSpecimens] = useState<LivePautaSpecimen[]>([]);
  const [liveProcesses, setLiveProcesses] = useState<ProcessItem[]>([]);
  const [pautasCount, setPautasCount] = useState<number | null>(null);
  const [peticoesCount, setPeticoesCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLivePilotData() {
      try {
        const [pautasRes, peticoesRes] = await Promise.all([
          fetch('/api/pautas?status=ativa'),
          fetch('/api/peticoes'),
        ]);

        const pautasJson = pautasRes.ok ? await pautasRes.json() : null;
        const peticoesJson = peticoesRes.ok ? await peticoesRes.json() : null;

        if (cancelled) return;

        const pautas: RawPauta[] = Array.isArray(pautasJson?.pautas) ? pautasJson.pautas : [];
        const peticoes: RawPeticao[] = Array.isArray(peticoesJson?.peticoes)
          ? peticoesJson.peticoes
          : [];

        setPautasCount(pautas.length);
        setPeticoesCount(peticoes.length);

        if (pautas.length > 0) {
          setLiveSpecimens(
            pautas.slice(0, 3).map((p, idx) => ({
              id: p.id,
              protocol: `DO-SJC · PAUTA 0${idx + 1}`,
              bairro: `${p.bairro_alvo || 'São José dos Campos'} · ${p.cidade_alvo || 'SJC'}`,
              titulo: p.titulo || 'Pauta oficial monitorada',
              rawExcerpt:
                p.resumo_ia ||
                'Matéria extraída diretamente da edição oficial do Diário Oficial de São José dos Campos.',
              translatedImpact:
                p.impacto_bairro ||
                p.resumo_ia ||
                'Impacto local mapeado pela equipe de inteligência cívica do ConectaBr.',
              sourceLabel: p.fonte_diario || 'Diário Oficial de São José dos Campos',
            }))
          );
        }

        const merged: ProcessItem[] = [
          ...peticoes.slice(0, 2).map((pet) => ({
            id: `pet-${pet.id}`,
            category: 'peticao' as const,
            location: `${pet.bairro || 'Bairro'} · ${pet.cidade || 'SJC'}`,
            title: pet.titulo || 'Abaixo-assinado em aberto',
            summary: pet.resumo || 'Mobilização ativa de moradores para protocolo oficial.',
            supporters: Number(pet.assinaturas_count ?? 1),
            goal: Number(pet.meta_assinaturas ?? 300),
          })),
          ...pautas.slice(0, 4).map((p) => ({
            id: `pauta-${p.id}`,
            category: 'lei' as const,
            location: `${p.bairro_alvo || 'Município'} · ${p.cidade_alvo || 'SJC'}`,
            title: p.titulo || 'Pauta em discussão',
            summary: p.impacto_bairro || p.resumo_ia || 'Acompanhe os detalhes no painel oficial.',
            supporters: Number(p.votos_favor ?? 0),
            against: Number(p.votos_contra ?? 0),
          })),
        ];

        if (merged.length > 0) {
          setLiveProcesses(merged);
        }
      } catch {
        // Fallback editorial SJC examples remain displayed seamlessly
      }
    }

    loadLivePilotData();
    return () => {
      cancelled = true;
    };
  }, []);

  const focusCep = () => {
    const el = document.getElementById('verificar-cep');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => cepInputRef.current?.focus({ preventScroll: true }), 350);
  };

  const scrollToProcesses = () => {
    document.getElementById('processos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-950 antialiased selection:bg-crimson-500/20 selection:text-crimson-600">
      <ScrollProgressBar />
      <LandingNavbar
        onFocusCep={focusCep}
        onOpenPetition={() => setPetitionModalOpen(true)}
      />

      <main>
        <HeroSection
          cepInputRef={cepInputRef}
          onOpenPetition={() => setPetitionModalOpen(true)}
          liveSpecimens={liveSpecimens}
          pautasCount={pautasCount}
          peticoesCount={peticoesCount}
        />

        <ProcessesSection
          userProcesses={userProcesses}
          liveProcesses={liveProcesses}
          isLive={liveProcesses.length > 0}
        />

        <HowItWorksSection />

        <CitiesRankingSection onFocusCep={focusCep} />

        <FinalCtaBanner
          onFocusCep={focusCep}
          onOpenPetition={() => setPetitionModalOpen(true)}
        />
      </main>

      <LandingFooter />

      {petitionModalOpen && (
        <PetitionModal
          onClose={() => setPetitionModalOpen(false)}
          onCreate={(item) => setUserProcesses((prev) => [item, ...prev])}
          onViewList={scrollToProcesses}
        />
      )}
    </div>
  );
}
