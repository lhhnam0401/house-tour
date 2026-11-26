/** Warm luxury contemporary palette for the living room. */
export const PALETTE = {
  accent: '#e8c47a',
  oak: '#b48c62',
  plaster: '#d9cfc1',
  ceiling: '#efe9e0',
  skirting: '#e2d8ca',
  marble: '#f1ece4',
  marbleVeinGrey: '#8d867b',
  marbleVeinGold: '#c4a36a',
  walnut: '#5b3d2a',
  brass: '#c9a464',
  boucle: '#e8e0d3',
  velvetGold: '#c9a464',
  velvetCognac: '#9a5a32',
  linenOlive: '#7d7a56',
  leather: '#8a4b2a',
  rug: '#cdbfa9',
  rugBorder: '#b6a68e',
  black: '#161616',
  linen: '#efe9df',
  stoneDark: '#3b3936',
  terracotta: '#b5653f',
  stoneCream: '#e9e1d2',
  ledWarm: '#ffc98a',
} as const

/**
 * How much image-based (environment) light each class of surface receives. Materials set
 * envMap explicitly so this applies only to the living room, not to the other rooms.
 */
export const ENV_STRENGTH = {
  // The shared environment is a daytime interior; at night it should only lift the shadows a little.
  matte: 0.25,
  marble: 0.5,
  metal: 0.75,
} as const

export type EnvClass = keyof typeof ENV_STRENGTH
