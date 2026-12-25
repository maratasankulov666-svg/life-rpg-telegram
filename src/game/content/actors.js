// Разметка персонажей: где стоят ноги, где ткань, что и как сильно развевается (в долях картинки).
const scarf = (pin, free, v, k = 1) => ({ u: [pin, free], v, ax: 0.012 * k, ay: 0.03 * k, speed: 4.2, wave: 4.5 });
const coat = (pin, free, v, k = 1) => ({ u: [pin, free], v, ax: 0.01 * k, ay: 0.016 * k, speed: 3.1, wave: 3.2 });

export const HERO = {
  height: 292,
  poses: {
    idle: { tex: 'hero_idle', anchor: [0.4, 0.975], breath: 0.009, zones: [scarf(0.3, 0, [0.16, 0.55]), coat(0.29, 0.06, [0.52, 0.84])] },
    // позы разной высоты, поэтому k приводит их к росту стойки
    guard: { tex: 'hero_guard', anchor: [0.46, 0.975], k: 862 / 960 / 0.99, breath: 0.006, breathSpeed: 3, zones: [scarf(0.42, 0.06, [0.2, 0.56], 1.2), coat(0.4, 0.04, [0.56, 0.72])] },
    attack: { tex: 'hero_attack', anchor: [0.42, 0.975], k: 725 / 960 / 0.995, breath: 0.002, zones: [scarf(0.4, 0, [0.1, 0.36], 1.8), coat(0.36, 0, [0.38, 0.62], 1.7)] },
  },
};

export const HERO_SIT = {
  height: 262,
  poses: { sit: { tex: 'hero_sit', anchor: [0.5, 0.96], breath: 0.012, breathSpeed: 1.5, zones: [scarf(0.3, 0.06, [0.24, 0.66], 0.7), coat(0.3, 0.16, [0.6, 0.86], 0.6)] } },
};

export const ENEMIES = {
  sloth: { name: 'Дрёма', sub: 'та, что шепчет «ещё пять минут»', hp: 260, dmg: 26, height: 300, windup: 1250,
    poses: { idle: { tex: 'e_sloth', anchor: [0.5, 0.95], breath: 0.026, breathSpeed: 1.3, zones: [{ u: [0.3, 0], v: [0.62, 1.1], ax: 0.014, ay: 0.008, speed: 1.3, wave: 1.5 }, { u: [0.8, 1], v: [0.45, 1], ax: 0.012, ay: 0.008, speed: 1.6, wave: 2 }] } } },
  scroll: { name: 'Мерцание', sub: 'питается твоим вниманием', hp: 220, dmg: 18, height: 312, windup: 820, float: 11,
    poses: { idle: { tex: 'e_scroll', anchor: [0.42, 1], breath: 0.006, zones: [{ u: [0.22, 1], v: [-0.2, 0.46], ax: 0.02, ay: 0.062, speed: 3.6, wave: 1.1 }, { u: [0.3, 1], v: [0.48, 1.2], ax: 0.02, ay: 0.03, speed: 3, wave: 3.4 }] } } },
  doubt: { name: 'Шептун', sub: '«у тебя всё равно не выйдет»', hp: 240, dmg: 22, height: 320, windup: 1000, float: 9,
    poses: { idle: { tex: 'e_doubt', anchor: [0.45, 1], breath: 0.01, zones: [{ u: [0.55, 1], v: [0, 0.8], ax: 0.02, ay: 0.024, speed: 2.4, wave: 3.6 }, { u: [0.2, 0.7], v: [0.72, 1.2], ax: 0.034, ay: 0.012, speed: 2, wave: 3 }, { u: [0.3, 0], v: [0.3, 0.56], ax: 0.006, ay: 0.016, speed: 1.7, wave: 1.6 }] } } },
  boss: { name: 'Владыка Завтра', sub: 'всё, что ты отложил, теперь его', hp: 420, dmg: 32, height: 392, windup: 1100, boss: true,
    poses: { idle: { tex: 'e_boss', anchor: [0.46, 0.96], breath: 0.009, breathSpeed: 1.3, zones: [{ u: [0.6, 1], v: [0.28, 1], ax: 0.016, ay: 0.028, speed: 2.3, wave: 3.8 }] } } },
};
export const ENEMY_ORDER = ['sloth', 'scroll', 'doubt', 'boss'];
