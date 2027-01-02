import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8')

function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function values(name: string): string[] {
  return [...css.matchAll(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'gi'))].map((m) => m[1])
}

test('light editor colors reach 4.5:1 against --ink', () => {
  const ink = '#d9d6ce'
  for (const name of ['--syn-comment', '--syn-number', '--syn-type', '--syn-function', '--syn-string']) {
    for (const color of values(name).filter((c) => luminance(c) < 0.2)) {
      assert.ok(contrast(color, ink) >= 4.5, `${name} ${color} is ${contrast(color, ink).toFixed(2)}:1`)
    }
  }
})

test('gutter line numbers reach 4.5:1 in both themes', () => {
  const [dark, ...light] = values('--gutter')
  assert.ok(contrast(dark, '#09090a') >= 4.5, `dark --gutter ${dark}`)
  for (const color of light) {
    assert.ok(contrast(color, '#d9d6ce') >= 4.5, `light --gutter ${color}`)
  }
})
