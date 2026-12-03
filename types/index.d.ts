/** `flip` changes side at each launch. */
export type Vuelo = { flip: number }

declare module 'claude-code' {
  interface PluginState {
    'espacio-cohete': { vuelo: Vuelo }
  }
}
