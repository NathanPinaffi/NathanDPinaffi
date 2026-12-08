/**
 * Estado do cenário, lido a cada quadro pelos canvas.
 * Fica fora do React para a rolagem não provocar renderizações.
 */
export const stage = {
  /** Posição na história: 0 órbitas, 1 rede, 2 toro, 3 Bloch, 4 globo, 5 caderno, 6 símbolo. */
  scene: 0,
  /** Tempo da animação, em segundos. Para quando a pessoa pausa. */
  time: 0,
  paused: false,
  /** Destino da rota no globo: longitude, latitude e nome. Sem campus escolhido, o centro do país. */
  campus: null as { at: [number, number]; name: string } | null,
}
