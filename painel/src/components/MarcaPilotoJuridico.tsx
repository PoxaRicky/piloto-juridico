// Monograma provisório do Piloto Jurídico, by Adv Henrique Campos. Pode ser trocado pelo logotipo final
// sem mexer no restante do painel; o código-base e os créditos seguem em LICENSE/CREDITOS.md.
import { useEffect, useId, useRef } from 'react';
import { NOME_COMPLETO_SISTEMA } from '../lib/marca';

const PULSO: Keyframe[] = [
  { transform: 'scale(1)' },
  { transform: 'scale(0.96)', offset: 0.45, easing: 'cubic-bezier(.45,0,.25,1)' },
  { transform: 'scale(1)' },
];

export function MarcaPilotoJuridico({ bater, className }: { bater: unknown; className?: string }) {
  const id = useId().replace(/:/g, '');
  const caixa = useRef<SVGSVGElement>(null);
  const primeira = useRef(true);

  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animacao = caixa.current?.animate(PULSO, { duration: 450 });
    return () => animacao?.cancel();
  }, [bater]);

  return (
    <svg ref={caixa} viewBox="0 0 64 64" className={className} role="img" aria-label={NOME_COMPLETO_SISTEMA} style={{ transformOrigin: '50% 50%' }}>
      <defs>
        <linearGradient id={`piloto-juridico-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#12315e" />
          <stop offset="100%" stopColor="#07182f" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#piloto-juridico-${id})`} />
      <path d="M17 47V17h13c7 0 12 4 12 10s-5 10-12 10h-6v10zM24 24v6h6c3 0 5-1 5-3s-2-3-5-3z" fill="#f4f1e8" />
      <path d="M45 17h7v23c0 7-4 10-10 10-5 0-8-2-10-6l6-3c1 2 2 3 4 3 2 0 3-1 3-4z" fill="#d4af37" />
    </svg>
  );
}
