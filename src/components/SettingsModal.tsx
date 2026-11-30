import React from 'react';
import {
  Check,
  Cpu,
  Gauge,
  Settings,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  DeviceHardwareInfo,
  GRAPHICS_PROFILES,
} from '../game/graphicsSettings';
import { GraphicsQualityMode, ResolvedGraphicsTier } from '../game/types';

interface SettingsModalProps {
  graphicsQuality: GraphicsQualityMode;
  resolvedGraphicsTier: ResolvedGraphicsTier;
  hardwareInfo: DeviceHardwareInfo;
  autoDowngraded: boolean;
  soundEnabled: boolean;
  onChangeGraphicsQuality: (mode: GraphicsQualityMode) => void;
  onToggleSound: () => void;
  onOpenPrivacyOptions?: () => void;
  onClose: () => void;
}

const QUALITY_OPTIONS: Array<{
  mode: GraphicsQualityMode;
  title: string;
  badge?: string;
  subtitle: string;
  icon: 'auto' | 'low' | 'medium' | 'high';
}> = [
  {
    mode: 'auto',
    title: 'Otomatik',
    badge: 'ÖNERİLEN',
    subtitle: 'Cihaz donanımına göre en iyi kaliteyi seçer; FPS düşerse otomatik korur.',
    icon: 'auto',
  },
  {
    mode: 'low',
    title: 'Düşük (Yüksek FPS)',
    subtitle: '4 GB RAM ve eski telefonlar için maksimum akıcılık, düşük bellek kullanımı.',
    icon: 'low',
  },
  {
    mode: 'medium',
    title: 'Orta (Dengeli)',
    subtitle: 'Dengeli çözünürlük, hafif gölgeler ve stabil performans.',
    icon: 'medium',
  },
  {
    mode: 'high',
    title: 'Yüksek (Tam Kalite)',
    subtitle: 'Tam çözünürlük, yumuşak gölgeler, tüm ışık ve atmosfer efektleri.',
    icon: 'high',
  },
];

const OptionIcon: React.FC<{ kind: 'auto' | 'low' | 'medium' | 'high'; active: boolean }> = ({
  kind,
  active,
}) => {
  const cls = `w-4 h-4 shrink-0 ${active ? 'text-amber-300' : 'text-slate-400'}`;
  if (kind === 'auto') return <Cpu className={cls} />;
  if (kind === 'low') return <Zap className={cls} />;
  if (kind === 'medium') return <Gauge className={cls} />;
  return <Sparkles className={cls} />;
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  graphicsQuality,
  resolvedGraphicsTier,
  hardwareInfo,
  autoDowngraded,
  soundEnabled,
  onChangeGraphicsQuality,
  onToggleSound,
  onOpenPrivacyOptions,
  onClose,
}) => {
  const detectedLabel = GRAPHICS_PROFILES[hardwareInfo.detectedTier].label;
  const activeLabel = GRAPHICS_PROFILES[resolvedGraphicsTier].label;

  return (
    <div
      className="df-animate-backdrop absolute inset-0 z-40 flex items-center justify-center bg-black/86 p-3 pointer-events-auto"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
    >
      <div className="df-panel df-animate-reveal relative w-full max-w-[390px] max-h-full flex flex-col rounded-xl text-[#ebe5d9] overflow-hidden">
        {/* Üst Başlık */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-amber-500/25 bg-[#12101c]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="font-crest text-lg font-black text-[#f4ebd9] leading-tight tracking-wide">
                Ayarlar
              </h2>
              <p className="text-[10px] font-semibold text-[#a8a095] leading-tight">
                Grafik Performansı & Ses
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Ayarları kapat"
            className="arcade-btn-dark w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Kaydırılabilir İçerik */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4">
          {/* GRAFİK KALİTESİ BÖLÜMÜ */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-crest text-xs font-black tracking-[0.14em] uppercase text-amber-300">
                Grafik Kalitesi
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-[10px] font-black text-amber-200">
                Aktif: {activeLabel}
              </span>
            </div>

            {/* Cihaz Donanım Algılama Özeti */}
            <div className="rounded-lg bg-[#141724] border border-slate-700/70 px-3 py-2 text-[11px] leading-snug">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="truncate">{hardwareInfo.summaryText}</span>
                <span className="shrink-0 font-bold text-sky-300">
                  Önerilen: {detectedLabel}
                </span>
              </div>
              {autoDowngraded && graphicsQuality === 'auto' && (
                <p className="mt-1 text-[10px] font-bold text-amber-300">
                  Düşük FPS algılandığı için performans koruması kaliteyi otomatik düşürdü.
                </p>
              )}
            </div>

            {/* 4 Kalite Seçeneği */}
            <div className="space-y-2" role="radiogroup" aria-label="Grafik kalitesi seçimi">
              {QUALITY_OPTIONS.map((opt) => {
                const selected = graphicsQuality === opt.mode;
                const extraAutoHint =
                  opt.mode === 'auto' ? ` (Bu cihazda: ${detectedLabel})` : '';
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChangeGraphicsQuality(opt.mode)}
                    className={`w-full text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-950/45 border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                        : 'bg-[#151320]/90 border-slate-700/70 hover:border-amber-500/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-amber-500/20 border-amber-400/70'
                              : 'bg-black/35 border-slate-700/80'
                          }`}
                        >
                          <OptionIcon kind={opt.icon} active={selected} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center flex-wrap gap-1.5">
                            <span
                              className={`text-xs font-black ${
                                selected ? 'text-amber-200' : 'text-slate-100'
                              }`}
                            >
                              {opt.title}
                            </span>
                            {opt.badge && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/55 text-[9px] font-black tracking-wider text-emerald-300">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-300/85 leading-snug">
                            {opt.subtitle}
                            {extraAutoHint}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          selected
                            ? 'bg-amber-400 border-amber-200 text-[#1a1106]'
                            : 'border-slate-600 bg-black/30'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-400 leading-snug">
              Çözünürlük, gölge ve efekt ayarları anında uygulanır. Yeni doku boyutu bir sonraki
              bölüm yüklemesinde devreye girer.
            </p>
          </section>

          {/* SES BÖLÜMÜ */}
          <section className="pt-3 border-t border-amber-500/20 space-y-2">
            <span className="block font-crest text-xs font-black tracking-[0.14em] uppercase text-amber-300">
              Ses
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              className="w-full rounded-xl bg-[#151320]/90 hover:bg-[#1c192b] border border-slate-700/80 px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2.5 text-xs font-bold text-slate-100">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span>Ses Efektleri ve Müzik</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${
                  soundEnabled
                    ? 'bg-emerald-950/85 border-emerald-400/60 text-emerald-300'
                    : 'bg-slate-900 border-slate-600 text-slate-400'
                }`}
              >
                {soundEnabled ? 'AÇIK' : 'KAPALI'}
              </span>
            </button>
          </section>

          {/* GİZLİLİK SEÇENEĞİ (Ana menüden açıldığında) */}
          {onOpenPrivacyOptions && (
            <section className="pt-3 border-t border-amber-500/20">
              <button
                type="button"
                onClick={onOpenPrivacyOptions}
                className="df-btn-iron w-full py-2 px-3 rounded-xl text-xs font-bold text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Gizlilik ve Reklam Tercihleri</span>
              </button>
            </section>
          )}
        </div>

        {/* Alt Kapatma Butonu */}
        <div className="shrink-0 px-4 py-3 border-t border-amber-500/20 bg-[#12101c]">
          <button
            type="button"
            onClick={onClose}
            className="df-cta-gold w-full py-2.5 rounded-xl font-crest font-black text-sm tracking-[0.12em] uppercase cursor-pointer"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
};
