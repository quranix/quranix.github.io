import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = JSON.parse(readFileSync(new URL('../themes.json', import.meta.url), 'utf8'));
assert.ok(Array.isArray(source.themes) && source.themes.length > 0, 'At least one theme is required');

function channel(value) {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i, `Invalid theme color: ${hex}`);
  const rgb = [1, 3, 5].map(offset => channel(parseInt(hex.slice(offset, offset + 2), 16)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

for (const theme of source.themes) {
  const colors = theme.colors;
  assert.ok(colors, `Theme ${theme.id} has no colors`);
  const checks = [
    ['text/background', colors['--qx-home-text'], colors['--qx-home-bg']],
    ['text/card', colors['--qx-home-text'], colors['--qx-home-card-bg']],
    ['accent/card', colors['--qx-home-accent'], colors['--qx-home-card-bg']]
  ];
  for (const [pair, foreground, background] of checks) {
    const ratio = contrast(foreground, background);
    assert.ok(ratio >= 4.5, `Theme ${theme.id} fails WCAG AA ${pair}: ${ratio.toFixed(2)}:1`);
    console.log(`${theme.id} ${pair}: ${ratio.toFixed(2)}:1`);
  }
}
console.log(`Theme contrast validation passed for ${source.themes.length} presets (WCAG AA 4.5:1).`);
