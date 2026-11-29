import { calculateGoldMultiplier } from './goldEconomy';
import { CharmId, PlayerUpgrades, ShopCharm, ShopWeapon, WeaponId } from './types';

export const SHOP_WEAPONS: ShopWeapon[] = [
  {
    id: 'club',
    name: 'Meşe Sopa',
    cost: 0,
    powerMult: 1.0,
    hitRange: 2.9,
    description: 'Başlangıç için güvenilir ağır meşe sopa.',
  },
  {
    id: 'mallet',
    name: 'Tahta Tokmak',
    cost: 750,
    powerMult: 1.12,
    hitRange: 3.25,
    description: 'Daha geniş menzil ve +%7 altın kazancı sağlar.',
  },
  {
    id: 'hammer',
    name: 'Savaş Çekici',
    cost: 2200,
    powerMult: 1.25,
    hitRange: 3.6,
    description: 'Ağır demir başlıkla hedefleri uzağa savurur, +%14 altın kazandırır.',
  },
  {
    id: 'axe',
    name: 'Savaş Baltası',
    cost: 4500,
    powerMult: 1.4,
    hitRange: 4.0,
    description: 'Geniş çift ağızlı kesimle uzun menzil ve +%22 altın kazancı.',
  },
  {
    id: 'excalibur',
    name: 'Excalibur Kılıcı',
    cost: 8000,
    powerMult: 1.58,
    hitRange: 4.4,
    description: 'Kraliyet vergilerini toplamak için kutsanmış efsanevi kılıç (+%32 altın).',
  },
  {
    id: 'mace',
    name: 'Dikenli Gürz',
    cost: 13500,
    powerMult: 1.8,
    hitRange: 4.85,
    description: 'En üst seviye efsanevi dikenli şövalye gürzü (+%44 altın)!',
  },
];

export const MAX_CHARM_STOCK = 999;

export const SHOP_CHARMS: ShopCharm[] = [
  {
    id: 'luckyAmulet',
    name: 'Şans Muskası',
    cost: 160,
    shortEffect: '+%16 Altın',
    description:
      'Aktif edildiği bölüm boyunca düşen altın miktarını +%16 artırır (1.65x tavan içinde). Tek kullanımlıktır; kazanılsa da kaybedilse de iade edilmez.',
  },
  {
    id: 'armorOil',
    name: 'Zırh Yağı',
    cost: 140,
    shortEffect: 'Sersem -%57',
    description:
      'Aktif edildiği bölümde boşa sallama sersemleme süresini 1.50 sn yerine 0.65 sn’ye indirir. Tek kullanımlıktır; iade edilmez.',
  },
  {
    id: 'strengthTonic',
    name: 'Güç İksiri',
    cost: 220,
    shortEffect: 'Şarj +%45',
    description:
      'Aktif edildiği bölüm boyunca silah güç çubuğunun +%45 daha hızlı dolmasını sağlar. Tek kullanımlıktır; iade edilmez.',
  },
];

export function createInitialUpgrades(): PlayerUpgrades {
  return {
    ownedWeapons: ['club'],
    equippedWeapon: 'club',
    luckyAmulet: 0,
    armorOil: 0,
    strengthTonic: 0,
  };
}

export function getWeaponSpec(id: WeaponId): ShopWeapon {
  return SHOP_WEAPONS.find((w) => w.id === id) || SHOP_WEAPONS[0];
}

export function getCharmSpec(id: CharmId): ShopCharm {
  return SHOP_CHARMS.find((c) => c.id === id) || SHOP_CHARMS[0];
}

export function getCharmStock(upgrades: PlayerUpgrades, id: CharmId): number {
  return Math.max(0, Math.min(MAX_CHARM_STOCK, Math.floor(upgrades[id] || 0)));
}

export function hasAnyConsumableInStock(upgrades: PlayerUpgrades): boolean {
  return (
    getCharmStock(upgrades, 'luckyAmulet') > 0 ||
    getCharmStock(upgrades, 'armorOil') > 0 ||
    getCharmStock(upgrades, 'strengthTonic') > 0
  );
}

export function getTotalConsumableStock(upgrades: PlayerUpgrades): number {
  return (
    getCharmStock(upgrades, 'luckyAmulet') +
    getCharmStock(upgrades, 'armorOil') +
    getCharmStock(upgrades, 'strengthTonic')
  );
}

export function getChargeRate(activeConsumables: readonly CharmId[] = []): number {
  // Taban hız ~0.92 sn'de tam dolar; aktif Güç İksiri +%45 hızlandırır (~0.64 sn)
  const hasTonic = activeConsumables.includes('strengthTonic');
  return hasTonic ? 1.08 * 1.45 : 1.08;
}

export function getDizzyDuration(activeConsumables: readonly CharmId[] = []): number {
  // Taban 1.50 sn ceza; aktif Zırh Yağı sersemleme süresini 0.65 sn'ye indirir
  const hasOil = activeConsumables.includes('armorOil');
  return hasOil ? 0.65 : 1.5;
}

export function getGoldMultiplier(
  upgrades: PlayerUpgrades,
  isCrit = false,
  activeConsumables: readonly CharmId[] = [],
): number {
  return calculateGoldMultiplier(upgrades, isCrit, activeConsumables);
}
