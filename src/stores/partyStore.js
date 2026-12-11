import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import { useAuthStore } from '@/stores/authStore'

import * as partyService
  from '@/services/partyService'

const POLL_INTERVAL = 1000
const TICK_INTERVAL = 250

export const usePartyStore = defineStore(
  'party',
  () => {

    const authStore = useAuthStore()

    const partyId = ref(null)
    const party = ref(null)

    const phase = ref('lobby')
    const position = ref(0)
    const question = ref(null)
    const timing = ref(null)
    const phaseEndsAt = ref(null)

    const players = ref([])
    const results = ref([])

    const myAnswer = ref(null)
    const submitted = ref([])

    const previousOrder = ref([])
    const lastAnswerOrder = ref([])

    const remaining = ref(0)

    const loading = ref(false)
    const starting = ref(false)
    const submitting = ref(false)
    const errorMessage = ref('')

    let pollTimer = null
    let tickTimer = null
    let offset = 0
    let requestId = 0
    let roomVersion = 0
    let refreshing = false

    // =====================================
    // IZRAČUNI
    // =====================================

    const isHost = computed(() =>
      Boolean(party.value?.isHost)
    )

    const code = computed(() =>
      party.value?.code || ''
    )

    const questionCount = computed(() =>
      Number(party.value?.questionCount) || 0
    )

    const isLobby = computed(() =>
      phase.value === 'lobby'
    )

    const isCountdown = computed(() =>
      phase.value === 'countdown'
    )

    const isPlaying = computed(() =>
      ['review', 'answer', 'reveal'].includes(phase.value)
    )

    const isFinished = computed(() =>
      phase.value === 'finished'
    )

    const me = computed(() =>
      players.value.find(player =>
        player.username === authStore.username
      ) || null
    )

    const myScore = computed(() =>
      Number(me.value?.score) || 0
    )

    const answeredCount = computed(() =>
      players.value.filter(player => player.answered)
        .length
    )

    const hasAnswered = computed(() =>
      Boolean(myAnswer.value) ||
      submitted.value.includes(position.value)
    )

    const leader = computed(() =>
      players.value[0] || null
    )

    function remainingFor(endsAt) {

      if (!endsAt) return 0

      const end = Date.parse(endsAt)

      if (!Number.isFinite(end)) return 0

      return Math.max(
        0,
        Math.ceil((end - (Date.now() + offset)) / 1000)
      )
    }

    // =====================================
    // DOHVAT STANJA
    // =====================================

    async function refresh() {

      if (!partyId.value) return

      refreshing = true
      const request = ++requestId

      try {

        const data = await partyService.getPartyState(
          partyId.value
        )

        if (request !== requestId) return

        const serverNow = Date.parse(
          data?.party?.serverNow
        )

        if (Number.isFinite(serverNow)) {
          offset = serverNow - Date.now()
        }

        if (
          phase.value === 'answer' &&
          data.phase === 'reveal'
        ) {
          previousOrder.value = [...lastAnswerOrder.value]
        }

        // Poredak prije odgovora na ovo pitanje
        // pamtimo na ulasku u fazu odgovaranja.

        if (
          data.phase === 'answer' &&
          phase.value !== 'answer'
        ) {
          lastAnswerOrder.value = (data.players || [])
            .map(player => player.username)
        }

        if (
          data.phase !== phase.value ||
          data.position !== position.value
        ) {
          myAnswer.value = null
        }

        phase.value = data.phase
        position.value = data.position || 0

        question.value = data.question || null
        timing.value = data.timing || null
        phaseEndsAt.value = data.phaseEndsAt || null

        players.value = data.players || []
        party.value = data.party || null

        if (data.myAnswer) {
          myAnswer.value = data.myAnswer
        }

        if (data.phase === 'finished') {
          results.value = data.results || []
        }

        remaining.value = remainingFor(phaseEndsAt.value)
        errorMessage.value = ''
        if (data.phase === 'finished') stopPolling()

      } catch (error) {

        if (request === requestId) {

          console.error('[Party]', error)

          errorMessage.value =
            error.message ||
            'Party trenutno nije dostupan.'
        }
      } finally {
        if (request === requestId) refreshing = false
      }
    }

    async function open(roomCode) {
      reset()
      const version = roomVersion
      loading.value = true
      try {
        const joined = await partyService.joinParty(roomCode)
        if (version !== roomVersion) return false
        partyId.value = joined.partyId
        await refresh()
        if (version !== roomVersion) return false
        if (phase.value !== 'finished') startPolling()
        return true
      } catch (error) {
        if (version === roomVersion) {
          errorMessage.value = error.message || 'Partyju se nije moguće pridružiti.'
        }
        return false
      } finally {
        if (version === roomVersion) loading.value = false
      }
    }

    // =====================================
    // DOMAĆIN
    // =====================================

    async function start() {

      if (!partyId.value || starting.value) {
        return false
      }

      const version = roomVersion
      starting.value = true

      try {

        await partyService.startParty(partyId.value)
        if (version !== roomVersion) return false

        await refresh()

        return true

      } catch (error) {
        if (version !== roomVersion) return false
        errorMessage.value =
          error.message ||
          'Igru nije moguće započeti.'

        return false

      } finally {

        if (version === roomVersion) starting.value = false
      }
    }

    // =====================================
    // ODGOVOR
    // =====================================

    async function submit(answer) {

      if (
        !partyId.value ||
        submitting.value ||
        hasAnswered.value ||
        phase.value !== 'answer'
      ) {
        return false
      }

      const version = roomVersion
      const sentPosition = position.value
      submitting.value = true
      errorMessage.value = ''

      try {

        const result =
          await partyService.submitPartyAnswer(
            partyId.value,
            position.value,
            answer
          )

        if (version !== roomVersion || sentPosition !== position.value) return false
        myAnswer.value = answer

        if (!submitted.value.includes(position.value)) {
          submitted.value = [
            ...submitted.value,
            position.value,
          ]
        }

        await refresh()

        return result

      } catch (error) {
        if (version !== roomVersion) return false
        errorMessage.value =
          error.message ||
          'Odgovor nije moguće poslati.'

        await refresh()

        return false

      } finally {

        if (version === roomVersion) submitting.value = false
      }
    }

    // =====================================
    // NAPUŠTANJE
    // =====================================

    async function leave() {

      const id = partyId.value

      reset()

      if (id) {

        try {
          await partyService.leaveParty(id)
        } catch (error) {
          console.warn('[Party]', error)
        }
      }
    }

    // =====================================
    // TIMERI
    // =====================================

    function startPolling() {

      stopPolling()

      pollTimer = window.setInterval(() => {
        if (!refreshing) void refresh()
      }, POLL_INTERVAL)

      tickTimer = window.setInterval(() => {

        if (!phaseEndsAt.value) return

        remaining.value = remainingFor(
          phaseEndsAt.value
        )
      }, TICK_INTERVAL)
    }

    function stopPolling() {

      if (pollTimer !== null) {
        window.clearInterval(pollTimer)
        pollTimer = null
      }

      if (tickTimer !== null) {
        window.clearInterval(tickTimer)
        tickTimer = null
      }
    }

    function stop() {

      stopPolling()
      requestId++
      roomVersion++
      refreshing = false
      offset = 0
    }

    function reset() {

      stop()

      partyId.value = null
      party.value = null

      phase.value = 'lobby'
      position.value = 0
      question.value = null
      timing.value = null
      phaseEndsAt.value = null

      players.value = []
      results.value = []

      myAnswer.value = null
      submitted.value = []
      previousOrder.value = []
      lastAnswerOrder.value = []

      remaining.value = 0

      loading.value = false
      starting.value = false
      submitting.value = false
      errorMessage.value = ''
    }

    return {

      partyId,
      party,
      code,

      phase,
      position,
      question,
      timing,
      phaseEndsAt,
      remaining,

      players,
      results,

      myAnswer,
      hasAnswered,
      submitted,

      previousOrder,

      loading,
      starting,
      submitting,
      errorMessage,

      isHost,
      isLobby,
      isCountdown,
      isPlaying,
      isFinished,

      me,
      myScore,
      answeredCount,
      leader,
      questionCount,

      open,
      start,
      submit,
      refresh,
      leave,

      startPolling,
      stop,
      reset,

    }
  }
)
