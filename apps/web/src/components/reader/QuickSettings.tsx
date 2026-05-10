import clsx from "clsx";
import { useSettingsStore } from "../../stores/settings";
import type { PerComicSettings } from "../../lib/api";

interface Props {
  open: boolean;
  onClose: () => void;
  comicId?: string;
  perComicSettings?: PerComicSettings | null;
  onPerComicUpdate?: (patch: Partial<Omit<PerComicSettings, "lastZoom">>) => Promise<void>;
  onResetPerComic?: () => Promise<void>;
}

type ReadingMode = "scroll-v" | "paged-h" | "paged-v" | "webtoon" | "paged-h-2";
type FitMode = "fit-width" | "fit-height" | "original";
type Direction = "ltr" | "rtl";

const modes: { id: ReadingMode; label: string }[] = [
  { id: "scroll-v", label: "Scroll vertical" },
  { id: "paged-h", label: "Paginado horizontal" },
  { id: "paged-h-2", label: "Doble página" },
  { id: "paged-v", label: "Paginado vertical" },
  { id: "webtoon", label: "Webtoon" },
];

const fits: { id: FitMode; label: string }[] = [
  { id: "fit-width", label: "Ajustar ancho" },
  { id: "fit-height", label: "Ajustar alto" },
  { id: "original", label: "Tamaño original" },
];

const dirs: { id: Direction; label: string }[] = [
  { id: "ltr", label: "Izquierda → derecha" },
  { id: "rtl", label: "Derecha → izquierda (manga)" },
];

export function QuickSettings({ open, onClose, comicId, perComicSettings, onPerComicUpdate, onResetPerComic }: Props) {
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);

  const hasPerComicOverride = perComicSettings?.readingMode !== null || perComicSettings?.fitMode !== null || perComicSettings?.direction !== null;

  const effectiveMode: ReadingMode = (perComicSettings?.readingMode ?? settings?.readingMode ?? "paged-h") as ReadingMode;
  const effectiveFit: FitMode = (perComicSettings?.fitMode ?? settings?.fitMode ?? "fit-width") as FitMode;
  const effectiveDir: Direction = (perComicSettings?.direction ?? settings?.direction ?? "ltr") as Direction;

  if (!settings) return null;

  const handleModeChange = (mode: ReadingMode) => {
    if (onPerComicUpdate && comicId) {
      void onPerComicUpdate({ readingMode: mode });
    } else {
      void update({ readingMode: mode });
    }
  };

  const handleFitChange = (fit: FitMode) => {
    if (onPerComicUpdate && comicId) {
      void onPerComicUpdate({ fitMode: fit });
    } else {
      void update({ fitMode: fit });
    }
  };

  const handleDirChange = (dir: Direction) => {
    if (onPerComicUpdate && comicId) {
      void onPerComicUpdate({ direction: dir });
    } else {
      void update({ direction: dir });
    }
  };

  return (
    <div
      className={clsx(
        "absolute right-6 top-16 z-50 w-80 rounded-3xl bg-[#0f111a]/95 p-6 shadow-2xl border border-white/10 backdrop-blur-2xl transition-all duration-300",
        open ? "opacity-100 translate-y-0 scale-100" : "pointer-events-none opacity-0 -translate-y-4 scale-95",
      )}
    >
      <div className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-blue-500"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ajustes Rápidos</span>
          {hasPerComicOverride && (
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-400 border border-amber-500/30">Personalizado</span>
          )}
        </div>
        <button onClick={onClose} className="rounded-full p-1 hover:bg-white/5 text-slate-500 hover:text-white transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
        <Section title="Visualización">
          <div className="flex flex-col gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Modo</span>
                {hasPerComicOverride && perComicSettings?.readingMode && (
                  <button
                    onClick={() => { if (onPerComicUpdate) void onPerComicUpdate({ readingMode: null }); }}
                    className="text-[9px] text-blue-400 hover:text-blue-300"
                  >
                    Restaurar global
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {modes.map((m) => (
                  <Pill key={m.id} active={effectiveMode === m.id} onClick={() => handleModeChange(m.id)}>
                    {m.label}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Ajuste</span>
                {hasPerComicOverride && perComicSettings?.fitMode && (
                  <button
                    onClick={() => { if (onPerComicUpdate) void onPerComicUpdate({ fitMode: null }); }}
                    className="text-[9px] text-blue-400 hover:text-blue-300"
                  >
                    Restaurar global
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fits.map((f) => (
                  <Pill key={f.id} active={effectiveFit === f.id} onClick={() => handleFitChange(f.id)}>
                    {f.label}
                  </Pill>
                ))}
              </div>
            </div>
          </div>
        </Section>

        <Section title="Experiencia">
          <div className="grid grid-cols-2 gap-3">
            <Toggle label="Recorte" active={settings.autoCropMargins} onClick={() => update({ autoCropMargins: !settings.autoCropMargins })} />
            <Toggle label="Miniaturas" active={settings.showThumbStrip} onClick={() => update({ showThumbStrip: !settings.showThumbStrip })} />
            <Toggle label="Siguiente" active={settings.autoAdvanceToNext} onClick={() => update({ autoAdvanceToNext: !settings.autoAdvanceToNext })} />
            <Toggle label="Progreso" active={settings.showTopProgress} onClick={() => update({ showTopProgress: !settings.showTopProgress })} />
          </div>
        </Section>

        <Section title="Filtros de imagen">
          <div className="flex flex-wrap gap-1.5">
            {(["none", "sepia", "night", "high-contrast"] as const).map((f) => (
              <Pill
                key={f}
                active={settings.imageFilter === f}
                onClick={() => update({ imageFilter: f })}
              >
                {f === "none" ? "Original" : f === "sepia" ? "Sepia" : f === "night" ? "Noche" : "Contraste"}
              </Pill>
            ))}
          </div>
        </Section>

        <Section title="Lectura">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Dirección</span>
              {hasPerComicOverride && perComicSettings?.direction && (
                <button
                  onClick={() => { if (onPerComicUpdate) void onPerComicUpdate({ direction: null }); }}
                  className="text-[9px] text-blue-400 hover:text-blue-300"
                >
                  Restaurar global
                </button>
              )}
            </div>
            <div className="flex gap-1.5">
              {dirs.map((d) => (
                <Pill key={d.id} active={effectiveDir === d.id} onClick={() => handleDirChange(d.id)}>
                  {d.id === "ltr" ? "Normal" : "Manga (RTL)"}
                </Pill>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Velocidad Scroll">
          <div className="flex items-center gap-4 bg-white/[0.03] p-3 rounded-2xl border border-white/5">
            <input
              type="range"
              min={20}
              max={300}
              step={10}
              value={settings.autoScrollSpeed}
              onChange={(e) => update({ autoScrollSpeed: parseInt(e.target.value, 10) })}
              className="flex-1 accent-blue-500"
            />
            <span className="text-[10px] font-black text-blue-500 w-12 text-right">{settings.autoScrollSpeed}</span>
          </div>
        </Section>

        {hasPerComicOverride && onResetPerComic && (
          <Section title="Este cómic">
            <button
              onClick={() => { void onResetPerComic(); }}
              className="w-full rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-all"
            >
              Restaurar ajustes por defecto
            </button>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">{title}</div>
      {children}
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all border",
        active 
          ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/20" 
          : "bg-white/5 border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10",
      )}
    >
      {children}
    </button>
  );
}

function Toggle({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center justify-between rounded-2xl p-3 border transition-all",
        active 
          ? "bg-blue-600/10 border-blue-500/30 text-blue-400" 
          : "bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/10"
      )}
    >
      <span className="text-[10px] font-bold uppercase tracking-tight">{label}</span>
      <div className={clsx(
        "h-1.5 w-1.5 rounded-full",
        active ? "bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,1)]" : "bg-slate-700"
      )} />
    </button>
  );
}
