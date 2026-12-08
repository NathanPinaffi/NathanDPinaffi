/** Formas da identidade visual (unidade do símbolo: 125 x 100). */
export const MARK = 'M0 0H30V20H40V40H50V60H60V0H95A30 30 0 0 1 95 60H80V100H50V80H40V60H30V40H20V100H0ZM80 20V40H95A10 10 0 0 0 95 20Z'
export const MARK_DOT = 'M105 80H125V100H105Z'

/** Ícones em pixel, grade de 12 x 12. */
export const PIXEL_ICONS = {
  cat: 'M1 0h1v1h-1zM10 0h1v1h-1zM1 1h2v1h-2zM9 1h2v1h-2zM1 2h3v1h-3zM8 2h3v1h-3zM1 3h10v1h-10zM1 4h2v1h-2zM4 4h4v1h-4zM9 4h2v1h-2zM1 5h2v1h-2zM4 5h4v1h-4zM9 5h2v1h-2zM1 6h10v1h-10zM1 7h4v1h-4zM7 7h4v1h-4zM2 8h8v1h-8zM3 9h6v1h-6z',
  heart: 'M2 1h2v1h-2zM8 1h2v1h-2zM1 2h4v1h-4zM7 2h4v1h-4zM1 3h1v1h-1zM4 3h7v1h-7zM1 4h1v1h-1zM3 4h8v1h-8zM1 5h10v1h-10zM2 6h8v1h-8zM3 7h6v1h-6zM4 8h4v1h-4zM5 9h2v1h-2z',
  potion: 'M4 0h4v1h-4zM5 1h2v1h-2zM4 2h1v1h-1zM7 2h1v1h-1zM4 3h1v1h-1zM7 3h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM2 5h1v1h-1zM9 5h1v1h-1zM1 6h1v1h-1zM10 6h1v1h-1zM1 7h1v1h-1zM3 7h2v1h-2zM6 7h3v1h-3zM10 7h1v1h-1zM1 8h10v1h-10zM1 9h5v1h-5zM7 9h4v1h-4zM2 10h8v1h-8zM3 11h6v1h-6z',
  gamepad: 'M2 2h8v1h-8zM1 3h10v1h-10zM0 4h2v1h-2zM3 4h4v1h-4zM8 4h1v1h-1zM10 4h2v1h-2zM0 5h1v1h-1zM4 5h7v1h-7zM0 6h2v1h-2zM3 6h4v1h-4zM8 6h1v1h-1zM10 6h2v1h-2zM0 7h12v1h-12zM0 8h4v1h-4zM8 8h4v1h-4zM0 9h3v1h-3zM9 9h3v1h-3zM1 10h1v1h-1zM10 10h1v1h-1z',
  rocket: 'M5 0h2v1h-2zM4 1h4v1h-4zM3 2h6v1h-6zM3 3h2v1h-2zM7 3h2v1h-2zM3 4h2v1h-2zM7 4h2v1h-2zM3 5h6v1h-6zM2 6h8v1h-8zM1 7h10v1h-10zM1 8h2v1h-2zM4 8h4v1h-4zM9 8h2v1h-2zM1 9h1v1h-1zM5 9h2v1h-2zM10 9h1v1h-1zM5 10h2v1h-2zM4 11h1v1h-1zM7 11h1v1h-1z',
  integral: 'M6 0h3v1h-3zM5 1h2v1h-2zM8 1h2v1h-2zM5 2h2v1h-2zM5 3h2v1h-2zM5 4h2v1h-2zM5 5h2v1h-2zM5 6h2v1h-2zM5 7h2v1h-2zM5 8h2v1h-2zM5 9h2v1h-2zM2 10h2v1h-2zM5 10h2v1h-2zM3 11h3v1h-3z',
  floppy: 'M1 0h10v1h-10zM1 1h1v1h-1zM4 1h4v1h-4zM9 1h2v1h-2zM1 2h1v1h-1zM4 2h4v1h-4zM9 2h2v1h-2zM1 3h1v1h-1zM4 3h4v1h-4zM9 3h2v1h-2zM1 4h1v1h-1zM9 4h2v1h-2zM1 5h10v1h-10zM1 6h10v1h-10zM1 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM3 8h6v1h-6zM10 8h1v1h-1zM1 9h1v1h-1zM10 9h1v1h-1zM1 10h1v1h-1zM3 10h4v1h-4zM10 10h1v1h-1zM1 11h10v1h-10z',
  key: 'M2 1h4v1h-4zM1 2h2v1h-2zM5 2h2v1h-2zM1 3h1v1h-1zM6 3h6v1h-6zM1 4h1v1h-1zM6 4h6v1h-6zM1 5h2v1h-2zM5 5h2v1h-2zM8 5h1v1h-1zM10 5h1v1h-1zM2 6h4v1h-4zM8 6h1v1h-1zM10 6h1v1h-1z',
  bolt: 'M6 0h3v1h-3zM5 1h3v1h-3zM4 2h3v1h-3zM3 3h3v1h-3zM2 4h8v1h-8zM6 5h3v1h-3zM5 6h3v1h-3zM4 7h3v1h-3zM3 8h3v1h-3zM2 9h2v1h-2zM2 10h1v1h-1z',
  medal: 'M1 0h3v1h-3zM8 0h3v1h-3zM1 1h3v1h-3zM8 1h3v1h-3zM2 2h3v1h-3zM7 2h3v1h-3zM3 3h6v1h-6zM4 4h4v1h-4zM3 5h6v1h-6zM2 6h3v1h-3zM7 6h3v1h-3zM2 7h2v1h-2zM5 7h2v1h-2zM8 7h2v1h-2zM2 8h2v1h-2zM5 8h2v1h-2zM8 8h2v1h-2zM2 9h3v1h-3zM7 9h3v1h-3zM3 10h6v1h-6z',
  planet: 'M4 1h4v1h-4zM10 1h2v1h-2zM3 2h7v1h-7zM11 2h1v1h-1zM2 3h8v1h-8zM11 3h1v1h-1zM2 4h7v1h-7zM10 4h1v1h-1zM2 5h6v1h-6zM9 5h2v1h-2zM2 6h4v1h-4zM7 6h4v1h-4zM1 7h1v1h-1zM3 7h1v1h-1zM6 7h5v1h-5zM0 8h1v1h-1zM2 8h9v1h-9zM0 9h1v1h-1zM3 9h7v1h-7zM0 10h2v1h-2zM4 10h4v1h-4z',
} as const

export type IconName = keyof typeof PIXEL_ICONS
