'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Loader2,
  MapPin,
  Search,
  Share2,
} from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { CITY_GOALS, buildWhatsAppUrl, normalizeCity } from './shared';
import { MagneticButton } from './MotionPrimitives';

interface CepParticipationProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
}

const ACTIVE_CITIES = new Set(['sao jose dos campos']);

const QUICK_CEPS = [
  { label: 'Jardim Satélite', cep: '12230000' },
  { label: 'Jardim Aquárius', cep: '12246021' },
  { label: 'Jacareí (Fila)', cep: '12308000' },
];

export const CepParticipation: React.FC<CepParticipationProps> = ({ inputRef }) => {
  const { buscarCEP, loading } = useGeolocation();
  const [cep, setCep] = useState('');
  const [result, setResult] = useState<{
    cep: string;
    logradouro: string;
    bairro: string;
    cidade: string;
    uf: string;
  } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [votedCities, setVotedCities] = useState<Record<string, boolean>>({});

  const formatCepInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
  };

  const runSearch = async (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    setLocalError(null);
    if (digits.length !== 8) {
      setLocalError('Informe os 8 dígitos do seu CEP.');
      return;
    }
    const found = await buscarCEP(digits);
    if (found) {
      setResult({
        cep: `${digits.slice(0, 5)}-${digits.slice(5)}`,
        logradouro: found.logradouro || '',
        bairro: found.bairro || 'Centro',
        cidade: found.localidade || '',
        uf: found.uf || '',
      });
    } else {
      setResult(null);
      setLocalError('CEP não encontrado. Confira os dígitos e tente novamente.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(cep);
  };

  const cityKey = result ? normalizeCity(result.cidade) : '';
  const isUnlocked = Boolean(result && ACTIVE_CITIES.has(cityKey));
  const existingCity = result
    ? CITY_GOALS.find((c) => normalizeCity(c.name) === cityKey)
    : undefined;
  const hasVoted = Boolean(cityKey && votedCities[cityKey]);
  const baseCount = existingCity ? existingCity.current : 42;
  const currentVotes = baseCount + (hasVoted ? 1 : 0);
  const goalVotes = existingCity ? existingCity.goal : 300;
  const progress = Math.min(100, Math.round((currentVotes / goalVotes) * 100));

  return (
    <div id="verificar-cep" className="w-full max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/[0.04] p-2 backdrop-blur-md transition-colors duration-200 focus-within:border-crimson-500/70 focus-within:bg-white/[0.06] sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-3 px-3.5 py-2">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            value={cep}
            onChange={(e) => {
              setCep(formatCepInput(e.target.value));
              setLocalError(null);
            }}
            placeholder="Digite seu CEP (ex: 12246-021)"
            aria-label="Digite seu CEP"
            className="w-full bg-transparent font-mono text-[15px] text-white placeholder:font-sans placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
        <MagneticButton
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-600 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-crimson-500 disabled:opacity-60 sm:shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando
            </>
          ) : (
            <>
              Ver meu bairro
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </MagneticButton>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
        <span className="font-mono text-[11px] text-zinc-500">Testar agora:</span>
        {QUICK_CEPS.map((item) => (
          <button
            key={item.cep}
            type="button"
            onClick={() => {
              const formatted = formatCepInput(item.cep);
              setCep(formatted);
              runSearch(item.cep);
            }}
            className="text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-crimson-500"
          >
            {item.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {localError && (
          <motion.p
            key="cep-error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="mt-3 text-sm text-crimson-400"
          >
            {localError}
          </motion.p>
        )}

        {result && isUnlocked && (
          <motion.div
            key={`unlocked-${result.cep}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 rounded-2xl border border-crimson-500/35 bg-white/[0.05] p-5 backdrop-blur-md"
          >
            <p className="font-mono text-[11px] uppercase tracking-wider text-crimson-400">
              Cobertura ativa · {result.cep}
            </p>
            <p className="mt-1 text-base font-semibold text-white">
              {result.bairro}, {result.cidade} — {result.uf}
            </p>
            {result.logradouro && (
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-crimson-400" />
                {result.logradouro}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              O Diário Oficial de {result.cidade} já é monitorado todas as madrugadas. Acompanhe pautas do seu bairro e assine petições agora.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/feed"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors duration-200 hover:bg-crimson-500 hover:text-white"
              >
                Abrir painel de SJC
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/cadastro"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-white/35 hover:text-white"
              >
                Criar conta verificada
              </Link>
            </div>
          </motion.div>
        )}

        {result && !isUnlocked && (
          <motion.div
            key={`locked-${result.cep}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 rounded-2xl border border-white/15 bg-white/[0.04] p-5 backdrop-blur-md"
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Fila de expansão · {result.cep}
                </p>
                <p className="mt-1 text-base font-semibold text-white">
                  {result.cidade} — {result.uf}
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-zinc-300">
                {currentVotes}/{goalVotes} pedidos
              </span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-crimson-500"
              />
            </div>

            <p className="mt-3 text-sm text-zinc-300">
              Faltam{' '}
              <strong className="font-semibold text-white tabular-nums">
                {Math.max(0, goalVotes - currentVotes)}
              </strong>{' '}
              moradores para ativarmos a leitura automática do Diário Oficial de {result.cidade}.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={hasVoted}
                onClick={() => setVotedCities((prev) => ({ ...prev, [cityKey]: true }))}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${
                  hasVoted
                    ? 'border border-white/15 bg-white/5 text-zinc-400'
                    : 'bg-white text-zinc-950 hover:bg-crimson-500 hover:text-white'
                }`}
              >
                {hasVoted ? (
                  <>
                    <Check className="h-4 w-4 text-crimson-400" />
                    Apoio registrado
                  </>
                ) : (
                  'Pedir ativação na minha cidade'
                )}
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Quero ativar o ConectaBr em ${result.cidade} para acompanhar o Diário Oficial e mobilizar o bairro. Apoie também: https://connectabrasil.vercel.app`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-white/35"
              >
                <Share2 className="h-3.5 w-3.5" />
                Compartilhar
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
