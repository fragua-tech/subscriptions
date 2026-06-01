/** Mapea una categoría de texto libre a un icono de MaterialCommunityIcons. */
const RULES: [RegExp, string][] = [
  [/juego|gaming|game|play|xbox|steam|nintendo/i, 'gamepad-variant'],
  [/m[uú]sica|music|spotify|tidal|audio/i, 'music'],
  [/v[ií]deo|tv|streaming|netflix|hbo|disney|cine|movie|film/i, 'play-circle'],
  [/nube|cloud|storage|drive|backup|icloud|dropbox/i, 'cloud-outline'],
  [/ia|ai|chatgpt|openai|claude|copilot/i, 'robot-outline'],
  [/dev|c[oó]digo|code|github|host|server|api/i, 'code-tags'],
  [/dise[ñn]o|design|figma|adobe|canva|foto|photo/i, 'palette-outline'],
  [/productiv|notion|office|trabajo|work|task/i, 'briefcase-outline'],
  [/noticia|news|prensa|revista|magazine|libro|book|read/i, 'newspaper-variant-outline'],
  [/salud|health|gym|fitness|deporte|sport|medita/i, 'heart-pulse'],
  [/comida|food|eat|delivery|restaurant/i, 'food-outline'],
  [/educa|curso|course|learn|study|idioma/i, 'school-outline'],
  [/finanz|banco|bank|invest|cripto|crypto/i, 'chart-line'],
  [/seguro|insurance|vpn|seguridad|security/i, 'shield-check-outline'],
];

export function iconForCategory(category?: string): string {
  if (!category) return 'card-bulleted-outline';
  for (const [re, icon] of RULES) if (re.test(category)) return icon;
  return 'tag-outline';
}
