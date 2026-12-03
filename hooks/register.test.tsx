import { expect, test } from 'claude-code/testing'

const SITE = { plugin: 'espacio-cohete', component: 'Backdrop', props: { scene: 'espacio', plugin: 'espacio-cohete', glass: { blur: 3, opacity: 0.6 } } } as const

test('dibuja el espacio y despega al enviar', async ($, on) => {
  let set = 0
  on('clock.now', () => ({ value: 1000 }))
  on('clock.sleep', () => new Promise<never>(() => {}))
  on('theme.set', () => { set += 1; return { value: { isDrawn: true, requestId: 'x' } } })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(set).toBe(1)
  const ui = await $.ui.mount({ ...SITE, surface: 'desktop' })
  const flip = async () => ((await ui.find({ type: 'Shader' })) as { props?: { values?: { flip: number } } } | undefined)?.props?.values?.flip
  expect(await flip()).toBe(0)
  await $.prompt.submit({ text: 'hola', wait: false, origin: { kind: 'human' } } as never)
  for (let i = 0; i < 20; i++) await Promise.resolve()
  expect(await flip()).toBe(1)
  await ui.unmount()
})
