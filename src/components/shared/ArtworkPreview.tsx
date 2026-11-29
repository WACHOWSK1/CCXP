import { useEffect, useState } from 'react';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';
import type { ArtworkImage } from '../../types/ccxp';

interface ArtworkPreviewProps {
  artwork: ArtworkImage | null | undefined;
  subjectName: string;
  compact?: boolean;
}

export function ArtworkPreview({ artwork, subjectName, compact = false }: ArtworkPreviewProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [artwork?.url]);

  if (!artwork?.url) return null;

  if (compact) {
    if (failed) return null;
    return (
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-500/25 bg-slate-900/40">
        <img
          src={artwork.url}
          alt={artwork.legenda ? `${subjectName} — ${artwork.legenda}` : `Trabalho de ${subjectName}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <figure className="surface-subtle overflow-hidden rounded-2xl border">
      {!failed ? (
        <div className="relative flex max-h-64 w-full items-center justify-center overflow-hidden bg-slate-950/60">
          <img
            src={artwork.url}
            alt={artwork.legenda ? `${subjectName} — ${artwork.legenda}` : `Trabalho de ${subjectName}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="max-h-64 w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 px-3.5 py-3 text-xs text-muted">
          <ImageIcon className="h-4 w-4 shrink-0 text-sky-400" />
          <span>Prévia da arte indisponível offline (carrega automaticamente com internet).</span>
        </div>
      )}

      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-500/15 px-3.5 py-2 text-[11px] leading-snug text-muted">
        <span>{artwork.legenda || 'Referência visual oficial da CCXP26'}</span>
        {artwork.fonte_url && (
          <a
            href={artwork.fonte_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-bold text-sky-400 hover:underline"
          >
            Fonte <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </figcaption>
    </figure>
  );
}
