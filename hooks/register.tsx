import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs } from 'claude-code'

import type { Vuelo } from '../types'
import { makeColors } from './make-colors.js'
import { scene } from './scene'

const quieto: Vuelo = { flip: 0 }
const vuelo = atom({ plugin: 'espacio-cohete', key: 'vuelo' } as const, quieto)

const { theme, problems } = makeColors({
  label: 'Espacio',
  roles: { accent: '#6aa8ff', danger: '#ff6b7d', success: '#5fd6a0', warning: '#ffc065', pro: '#b394ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11142b',
        'surface-1': '#171b37',
        'surface-2': '#1c2142',
        'surface-3': '#21274b',
        'text-primary': '#f1f3ff',
        'text-secondary': '#d0d6f0',
        'text-muted': '#aab3d8',
      },
    },
  },
  only: 'dark',
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'espacio', glass: { blur: 2, tint: '#0c1026', opacity: 0.45 } },
}
// Replies are words alone; the person’s own messages sit in a blue bubble.
const STYLE: ThemeSetArgs['style'] = {
  AssistantMessage: { backgroundColor: 'transparent', radius: 0, padding: 0 },
  UserMessage: { color: '#f2f8ff', backgroundColor: '#1a3f78', radius: 20, borderColor: '#62b0ff', borderWidth: 1, paddingX: 16, paddingY: 10, shadow: { y: 2, blur: 12, color: '#2f7fe055' } },
  ToolUse: { backgroundColor: 'transparent' },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const bad = problems.find(line => line.startsWith("Desktop won't paint"))
    if (bad !== undefined) $.ui.toast(bad)
    try {
      await $.theme.set({ ...LOOK, style: STYLE })
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'espacio') return next(e)
    const { Shader, Svg } = $.ui.resolve(e)
    const v = await read($, vuelo)
    return (
      <Shader module="./cosmos.ts" values={{ flip: v.flip ?? 0 }}>
        <Svg source={scene()} alt="El espacio sobre la Tierra" isInteractive />
      </Shader>
    )
  })

  on('prompt.submit', async ($, e, next) => {
    try {
      await update($, vuelo, v => ({ flip: 1 - (v.flip ?? 0) }))
    } catch (error) {
      $.ui.log(String(error))
    }
    return next(e)
  })
}
