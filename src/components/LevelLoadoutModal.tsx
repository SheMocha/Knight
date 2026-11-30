import React, { useState } from 'react';
import {
  Check,
  Flame,
  FlaskConical,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { getLevelConfig } from '../game/levels';
import { getCharmStock, SHOP_CHARMS } from '../game/shop';
import { CharmId, PlayerUpgrades } from '../game/types';

interface LevelLoadoutModalProps {
  levelId: number;
  upgrades: PlayerUpgrades;
  onConfirmStart: (selected: CharmId[]) => void;
  onCancel: () => void;
}

export const LevelLoadoutModal: React.FC<LevelLoadoutModalProps> = ({
  levelId,
  upgrades,
  onConfirmStart,
  onCancel,
}) => {
  const [selected, setSelected] = useState<CharmId[]>([]);
  const level = getLevelConfig(levelId);

  const toggleCharm = (id: CharmId, stock: number) => {
    if (stock <= 0) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div
      className="absolute inset-0 z-40 flex items-end sm:items-center justify-center bg-black/82 p-2.5 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Bölüm ${level.id} hazırlık ve eşya seçimi`}
    >
      <div className="w-full max-w-[392px] max-h-full bg-[#161022] border-2 border-amber-400/75 rounded-3xl overflow-hidden shadow-[0_18px_50px_rgba(0,0,0,0.9)] flex flex-col">
        {/* Üst Başlık */}
        <div className="shrink-0 px-4 pt-3.5 pb-3 bg-gradient-to-r from-[#241838] via-[#1c132d] to-[#241838] border-b border-amber-500/30 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="font-crest text-xs font-black tracking-[0.16em] uppercase text-amber-300">
                Bölüm Hazırlığı
              </span>
              {level.isBossLevel && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/90 border border-rose-400/70 text-[10px] font-black text-rose-200">
                  <Skull className="w-3 h-3 text-yellow-300" />
                  BOSS
                </span>
              )}
            </div>
            <h2 className="mt-0.5 font-medieval text-2xl text-white leading-tight truncate">
              Bölüm {level.id} · {level.isBossLevel && level.boss ? level.boss.name : level.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Hazırlığı kapat"
            className="arcade-btn-dark w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-200" />
          </button>
        </div>

        {/* Eşya Seçim Listesi */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2">
          <p className="text-[11px] text-amber-100/85 leading-snug">
            Bu bölümde kullanmak istediğin iksir veya tılsımları seç (tür başına en fazla 1 adet).
          </p>

          <div className="space-y-2">
            {SHOP_CHARMS.map((charm) => {
              const stock = getCharmStock(upgrades, charm.id);
              const isSelected = selected.includes(charm.id);
              const hasStock = stock > 0;
              const Icon =
                charm.id === 'luckyAmulet'
                  ? Sparkles
                  : charm.id === 'armorOil'
                    ? ShieldAlert
                    : Zap;

              return (
                <button
                  key={charm.id}
                  type="button"
                  disabled={!hasStock}
                  onClick={() => toggleCharm(charm.id, stock)}
                  className={`w-full text-left p-2.5 rounded-2xl border-2 transition-colors flex items-center gap-3 ${
                    isSelected
                      ? 'bg-amber-950/75 border-yellow-400 shadow-[0_0_16px_rgba(250,204,21,0.22)] cursor-pointer'
                      : hasStock
                        ? 'bg-[#1f1730] hover:bg-[#271d3d] border-slate-600/80 cursor-pointer'
                        : 'bg-[#130e1d] border-slate-800/80 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-amber-400/20 border-yellow-300 text-yellow-300'
                        : 'bg-[#2a1f3d] border-amber-400/35 text-amber-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-crest text-sm font-bold text-amber-100 truncate">
                        {charm.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-black/50 border border-amber-400/35 text-[10px] font-black text-amber-300 whitespace-nowrap">
                        {charm.shortEffect}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] font-bold tabular-nums">
                      <span className={hasStock ? 'text-emerald-300' : 'text-slate-500'}>
                        Stok: {stock} Adet
                      </span>
                      {isSelected && (
                        <span className="text-yellow-300">→ -1 Adet Harcanır</span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-yellow-400 border-yellow-200 text-[#1c1304]'
                        : hasStock
                          ? 'bg-[#120d1c] border-slate-500 text-transparent'
                          : 'bg-[#120d1c] border-slate-800 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tüketim ve Yanma Uyarısı */}
          <div className="px-3 py-2 rounded-xl bg-rose-950/45 border border-rose-500/35 flex items-start gap-2">
            <Flame className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
            <p className="text-[10px] font-semibold text-rose-100/90 leading-snug">
              Seçili eşyalar savaşa girerken envanterden 1 adet düşülür. Bölüm kazanılsa da,
              kaybedilse de veya yarıda çıkılsa da iade edilmez.
            </p>
          </div>
        </div>

        {/* Alt Aksiyonlar */}
        <div className="shrink-0 px-3.5 pb-3.5 pt-2 border-t border-amber-500/20 flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="arcade-btn-dark px-3.5 py-3 rounded-2xl text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={() => onConfirmStart(selected)}
            className="arcade-btn-gold flex-1 py-3 px-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-4 h-4 shrink-0" />
            <span>
              {selected.length > 0
                ? `Savaşa Başla (${selected.length} Eşya Aktif)`
                : 'Eşyasız Savaşa Başla'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
