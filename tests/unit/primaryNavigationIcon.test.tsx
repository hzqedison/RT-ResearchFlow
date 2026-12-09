import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  PrimaryNavigationIcon,
  type PrimaryNavigationIconName,
} from '../../src/components/AppWindow/PrimaryNavigationIcon'

const iconNames: PrimaryNavigationIconName[] = [
  'dashboard',
  'stock',
  'trend',
  'heatmap',
  'strategy',
  'news',
  'ai',
  'messages',
  'settings',
]

describe('PrimaryNavigationIcon', () => {
  it.each(iconNames)('renders the Google Material rounded SVG for %s', (name) => {
    const markup = renderToStaticMarkup(createElement(PrimaryNavigationIcon, { name }))

    expect(markup).toContain(`data-nav-icon="${name}"`)
    expect(markup).toContain('g-nav-icon')
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('stroke-linecap="round"')
    expect(markup).toContain('stroke-linejoin="round"')
  })

  it('uses distinct primary silhouettes for dashboard, heatmap, and settings', () => {
    const dashboard = renderToStaticMarkup(createElement(PrimaryNavigationIcon, { name: 'dashboard' }))
    const heatmap = renderToStaticMarkup(createElement(PrimaryNavigationIcon, { name: 'heatmap' }))
    const settings = renderToStaticMarkup(createElement(PrimaryNavigationIcon, { name: 'settings' }))

    expect(dashboard).not.toEqual(heatmap)
    expect(settings).not.toEqual(dashboard)
    expect(settings).toContain('<circle')
  })
})
