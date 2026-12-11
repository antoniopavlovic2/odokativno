import { watch } from 'vue'

export function usePartyCountdownSound(party, playSound) {
  let lowestSecond = Infinity

  watch(
    [
      () => party.partyId,
      () => party.position,
      () => party.phase,
      () => party.remaining,
    ],
    ([room, position, phase, seconds], [oldRoom, oldPosition, oldPhase]) => {
      if (room !== oldRoom || position !== oldPosition || phase !== oldPhase) {
        lowestSecond = Infinity
      }

      if (!room || (phase !== 'countdown' && phase !== 'answer')) return
      if (seconds < 1 || seconds >= lowestSecond) return

      // Usklađivanje sata s poslužiteljem može nakratko vratiti istu sekundu.
      lowestSecond = seconds
      if (document.hidden) return
      if (phase === 'answer' && (seconds > 10 || party.hasAnswered)) return

      playSound(phase === 'answer' && seconds <= 5 ? 'urgentTick' : 'tick')
    },
    { immediate: true }
  )
}
