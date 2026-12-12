'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Share2, X } from 'lucide-react';
import { ProcessItem, buildWhatsAppUrl } from './shared';

interface PetitionModalProps {
  onClose: () => void;
  onCreate: (item: ProcessItem) => void;
  onViewList: () => void;
}

const TARGETS = [
  'Prefeitura Municipal',
  'Câmara de Vereadores',
  'Secretaria de Mobilidade',
  'Secretaria de Manutenção / Zeladoria',
  'Secretaria de Saúde',
];

const GOALS = [100, 300, 500, 1000];

export const PetitionModal: React.FC<PetitionModalProps> = ({
  onClose,
  onCreate,
  onViewList,
}) => {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [target, setTarget] = useState(TARGETS[0]);
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState(300);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<ProcessItem | null>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (title.trim().length < 10) {
      next.title = 'Escreva um título com pelo menos 10 caracteres.';
    }
    if (location.trim().length < 3) {
      next.location = 'Informe o bairro e a cidade.';
    }
    if (description.trim().length < 30) {
      next.description = 'Descreva a demanda com pelo menos 30 caracteres.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const item: ProcessItem = {
      id: `user-${Date.now()}`,
      category: 'peticao',
      location: location.trim(),
      title: title.trim(),
      summary: `${description.trim()} (Destinatário: ${target})`,
      supporters: 1,
      goal,
      isUserCreated: true,
    };
    onCreate(item);
    setCreated(item);
  };

  const fieldClass = (hasError: boolean) =>
    `mt-1.5 w-full rounded-lg border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:bg-white focus:outline-none transition-colors duration-200 ease-editorial ${
      hasError
        ? 'border-crimson-700'
        : 'border-paper-border focus:border-ink'
    }`;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-dark/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="petition-modal-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-paper-border bg-paper-elevated sm:max-w-xl sm:rounded-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-paper-border bg-paper-elevated px-6 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-crimson-700">
              {created ? 'Rascunho publicado' : 'Nova iniciativa comunitária'}
            </p>
            <h2
              id="petition-modal-title"
              className="mt-0.5 font-serif text-2xl font-normal text-ink"
            >
              {created ? 'Abaixo-assinado criado' : 'Propor abaixo-assinado do bairro'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-paper-border text-ink-muted transition-colors duration-200 ease-editorial hover:border-ink/30 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {created ? (
            <div className="animate-editorial-reveal">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-crimson-50 text-crimson-700">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-2xl text-ink">{created.title}</h3>
              <p className="mt-1 font-mono text-xs text-ink-subtle">{created.location}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{created.summary}</p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildWhatsAppUrl(
                    `Acabei de criar um abaixo-assinado no ConectaBr: "${created.title}" (${created.location}). Apoie também: https://connectabrasil.vercel.app`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-crimson-700 px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 ease-editorial hover:bg-crimson-800"
                >
                  <Share2 className="h-4 w-4" />
                  Compartilhar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewList();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-paper-border px-4 py-3 text-sm font-medium text-ink transition-colors duration-200 ease-editorial hover:border-ink/30"
                >
                  Ver na lista
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="petition-title" className="block text-xs font-medium text-ink">
                  Título da demanda
                </label>
                <input
                  ref={firstFieldRef}
                  id="petition-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Iluminação LED na ciclovia do Jardim Aquárius"
                  className={fieldClass(Boolean(errors.title))}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-crimson-700">{errors.title}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="petition-location" className="block text-xs font-medium text-ink">
                    Bairro e cidade
                  </label>
                  <input
                    id="petition-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: Vila Ema · SJC"
                    className={fieldClass(Boolean(errors.location))}
                  />
                  {errors.location && (
                    <p className="mt-1 text-xs text-crimson-700">{errors.location}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="petition-target" className="block text-xs font-medium text-ink">
                    Órgão destinatário
                  </label>
                  <select
                    id="petition-target"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className={fieldClass(false)}
                  >
                    {TARGETS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="petition-description" className="block text-xs font-medium text-ink">
                  O que precisa mudar e por quê
                </label>
                <textarea
                  id="petition-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explique o impacto no dia a dia dos moradores e o que deve ser feito pelo poder público."
                  className={fieldClass(Boolean(errors.description))}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-crimson-700">{errors.description}</p>
                )}
              </div>

              <div>
                <span className="block text-xs font-medium text-ink">
                  Meta inicial de assinaturas
                </span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`rounded-lg border py-2 font-mono text-xs transition-colors duration-200 ease-editorial ${
                        goal === g
                          ? 'border-ink bg-ink text-paper'
                          : 'border-paper-border bg-paper text-ink-muted hover:border-ink/30'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-paper-border pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors duration-200 ease-editorial hover:text-ink"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-crimson-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-editorial hover:bg-crimson-800"
                >
                  Publicar abaixo-assinado
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
