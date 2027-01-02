export const en = {
  layout: {
    language: 'Language',
  },
} as const

type SameKeys<Node> = {
  [Key in keyof Node]: Node[Key] extends string ? string : SameKeys<Node[Key]>
}

export type Translation = SameKeys<typeof en>
