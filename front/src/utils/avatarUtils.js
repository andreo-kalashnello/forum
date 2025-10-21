/**
 * 🎨 Утилиты для работы с аватарками
 */

/**
 * Генерирует стабильный цвет на основе строки (имени пользователя)
 * Один и тот же пользователь всегда получит один и тот же цвет
 */
const stringToColor = (str) => {
  if (!str) return '3b82f6'; // Дефолтный синий цвет
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Генерируем приятные пастельные цвета
  const hue = hash % 360;
  const saturation = 65 + (hash % 20); // 65-85%
  const lightness = 55 + (hash % 15);  // 55-70%
  
  // Конвертируем HSL в HEX
  const h = hue / 360;
  const s = saturation / 100;
  const l = lightness / 100;
  
  const hslToRgb = (h, s, l) => {
    let r, g, b;
    
    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    
    const toHex = x => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    return toHex(r) + toHex(g) + toHex(b);
  };
  
  return hslToRgb(h, s, l);
};

/**
 * Генерирует URL аватарки для пользователя
 * Если есть загруженная аватарка - использует её
 * Иначе генерирует цветную аватарку с инициалами через ui-avatars.com
 * 
 * @param {string} avatarUrl - URL загруженной аватарки или null
 * @param {string} fullName - Полное имя пользователя
 * @param {string} username - Имя пользователя
 * @param {number} size - Размер аватарки в пикселях (по умолчанию 150)
 * @returns {string} URL аватарки
 */
export const getAvatarUrl = (avatarUrl, fullName, username, size = 150) => {
  // Если есть загруженная аватарка - используем её
  if (avatarUrl) {
    return avatarUrl.startsWith('http') 
      ? avatarUrl 
      : `http://localhost:5000${avatarUrl}`;
  }
  
  // Генерируем стабильный цвет на основе username (он уникален)
  const backgroundColor = stringToColor(username || fullName || 'User');
  const displayName = fullName || username || 'User';
  
  // Используем ui-avatars.com с фиксированным цветом
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=${size}&background=${backgroundColor}&color=fff&bold=true`;
};
