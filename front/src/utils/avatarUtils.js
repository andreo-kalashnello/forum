
const stringToColor = (str) => {
  if (!str) return '3b82f6'; 

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue = hash % 360;
  const saturation = 65 + (hash % 20); 
  const lightness = 55 + (hash % 15);  
  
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


export const getAvatarUrl = (avatarUrl, fullName, username, size = 150) => {
  if (avatarUrl) {
    return avatarUrl.startsWith('http') 
      ? avatarUrl 
      : `http://localhost:5000${avatarUrl}`;
  }
  
  const backgroundColor = stringToColor(username || fullName || 'User');
  const displayName = fullName || username || 'User';
  
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=${size}&background=${backgroundColor}&color=fff&bold=true`;
};
