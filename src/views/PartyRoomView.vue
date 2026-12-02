<template>

  <v-container class="room-page">

    <!-- UČITAVANJE -->

    <section
      v-if="partyStore.loading && !partyStore.party"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Ulazim u party…</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="!partyStore.party"
      class="state-card"
    >

      <v-icon size="42" color="error">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Party nije dostupan.</h2>

      <p>
        {{ partyStore.errorMessage }}
      </p>

      <div class="state-actions">

        <v-btn
          color="primary"
          elevation="0"
          prepend-icon="mdi-refresh"
          @click="retry"
        >
          Pokušaj ponovno
        </v-btn>

        <v-btn
          variant="outlined"
          to="/party"
        >
          Natrag na party
        </v-btn>

      </div>

    </section>

    <template v-else>

      <!-- ZAGLAVLJE -->

      <header class="room-header">

        <div>

          <div class="eyebrow">
            ODOKATIVNO. / PARTY
          </div>

          <h1>
            {{ heading }}
          </h1>

          <p class="room-subtitle">
            {{ partyStore.players.length }}
            {{ partyStore.players.length === 1
              ? 'igrač'
              : 'igrača' }}
            · {{ questionCount }} pitanja
          </p>

        </div>

        <div
          v-if="partyStore.isLobby"
          class="code-box"
        >

          <span class="code-label">
            Kod partyja
          </span>

          <strong class="code-value">
            {{ partyStore.code }}
          </strong>

          <v-btn
            size="small"
            variant="outlined"
            prepend-icon="mdi-content-copy"
            class="copy-button"
            @click="copyInvite"
          >
            {{ copied ? 'Kopirano' : 'Kopiraj poziv' }}
          </v-btn>

        </div>

      </header>

      <!-- LOBBY -->

      <div
        v-if="partyStore.isLobby"
        class="lobby-grid"
      >

        <section class="panel">

          <h2>U sobi</h2>

          <ul class="lobby-players">

            <li
              v-for="player in partyStore.players"
              :key="player.userId"
              :class="{
                'is-me':
                  player.username === authStore.username
              }"
            >

              <v-icon size="16">
                {{ player.isHost
                  ? 'mdi-crown-outline'
                  : 'mdi-account-outline' }}
              </v-icon>

              <span>
                {{ player.username }}
              </span>

              <small v-if="player.isHost">
                domaćin
              </small>

              <small
                v-if="player.username === authStore.username"
                class="me-label"
              >
                ti
              </small>

            </li>

          </ul>

          <v-btn
            v-if="partyStore.isHost"
            block
            color="#facc15"
            elevation="0"
            height="50"
            class="start-button"
            :loading="partyStore.starting"
            @click="startGame"
          >
            Započni igru
          </v-btn>

          <p
            v-else
            class="waiting"
          >
            Čekamo da domaćin započne igru.
          </p>

          <p
            v-if="partyStore.errorMessage"
            class="error-text"
          >
            {{ partyStore.errorMessage }}
          </p>

        </section>

        <aside class="panel panel-info">

          <h2>Postavke</h2>

          <dl class="settings">

            <div>
              <dt>Pitanja</dt>
              <dd>{{ questionCount }}</dd>
            </div>

            <div>
              <dt>Kategorije</dt>
              <dd>
                {{ (partyStore.party?.categories || [])
                  .join(', ') || 'Sve kategorije' }}
              </dd>
            </div>

            <div>
              <dt>Pregled pitanja</dt>
              <dd>5 sekundi</dd>
            </div>

            <div>
              <dt>Odgovor</dt>
              <dd>20 sekundi</dd>
            </div>

          </dl>

          <v-btn
            variant="text"
            prepend-icon="mdi-exit-to-app"
            class="leave-button"
            @click="leaveRoom"
          >
            Napusti party
          </v-btn>

        </aside>

      </div>

      <!-- ODBROJAVANJE -->

      <section
        v-else-if="partyStore.isCountdown"
        class="countdown-card"
      >

        <span class="countdown-label">
          Igra počinje za
        </span>

        <strong class="countdown-number">
          {{ partyStore.remaining || 5 }}
        </strong>

        <span class="countdown-hint">
          Pripremi se…
        </span>

      </section>

      <!-- IGRA -->

      <div
        v-else-if="partyStore.isPlaying"
        class="game-grid"
      >

        <div class="game-main">

          <div class="game-status">

            <span class="question-counter">
              Pitanje {{ partyStore.position }}
              / {{ questionCount }}
            </span>

            <span
              class="timer"
              :class="{
                'timer-urgent': partyStore.remaining <= 5
              }"
            >
              {{ partyStore.remaining }} s
            </span>

            <span class="phase-label">
              {{ phaseLabel }}
            </span>

          </div>

          <PartyQuestionPanel
            v-if="partyStore.question"
            :question="partyStore.question"
            :position="partyStore.position"
            :phase="partyStore.phase"
            :has-answered="partyStore.hasAnswered"
            :my-answer="partyStore.myAnswer"
            :submitting="partyStore.submitting"
            @submit="submitAnswer"
          />

          <p
            v-if="partyStore.phase === 'reveal'"
            class="next-hint"
          >
            Sljedeće pitanje za
            {{ partyStore.remaining }} s
          </p>

        </div>

        <aside class="game-side">

          <div class="score-card">

            <span>Moj rezultat</span>

            <strong>
              {{ formatNumber(partyStore.myScore) }}
            </strong>

            <small>
              bodova
            </small>

          </div>

          <PartyLeaderboard
            :players="partyStore.players"
            :phase="partyStore.phase"
            :previous-order="partyStore.previousOrder"
            :my-username="authStore.username || ''"
            title="Poredak uživo"
          />

        </aside>

      </div>

      <!-- REZULTATI -->

      <PartyResultsPanel
        v-else-if="partyStore.isFinished"
        :results="partyStore.results"
        :my-username="authStore.username || ''"
        :is-host="partyStore.isHost"
        :question-count="questionCount"
        @replay="replay"
        @new-party="newParty"
        @leave="leaveRoom"
      />

      <!-- POREDAK IZMEĐU PITANJA -->

      <Transition name="standings-fade">

        <PartyLiveStandings
          v-if="showStandings"
          :key="partyStore.position"
          :players="partyStore.players"
          :previous-order="partyStore.previousOrder"
          :my-username="authStore.username || ''"
          :position="partyStore.position"
          :question-count="questionCount"
          :correct-answer="correctAnswerLabel"
          :remaining="partyStore.remaining"
        />

      </Transition>

    </template>

  </v-container>

</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import {
  useRoute,
  useRouter,
} from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { usePartyStore } from '@/stores/partyStore'

import PartyQuestionPanel
  from '@/components/party/PartyQuestionPanel.vue'

import PartyLeaderboard
  from '@/components/party/PartyLeaderboard.vue'

import PartyResultsPanel
  from '@/components/party/PartyResultsPanel.vue'

import PartyLiveStandings
  from '@/components/party/PartyLiveStandings.vue'

const route = useRoute()
const router = useRouter()

const authStore = useAuthStore()
const partyStore = usePartyStore()

const copied = ref(false)
const openedFor = ref('')

const formatter = new Intl.NumberFormat('hr-HR')

const code = computed(() =>
  String(route.params.code || '').toUpperCase()
)

const questionCount = computed(() =>
  partyStore.questionCount
)

const heading = computed(() => {

  if (partyStore.isLobby) return 'Party je otvoren.'
  if (partyStore.isCountdown) return 'Spremni?'
  if (partyStore.isFinished) return 'Odlična igra.'

  return 'Party u tijeku.'
})

const phaseLabel = computed(() => ({

  review: 'Pregled pitanja',
  answer: 'Vrijeme za odgovor',
  reveal: 'Točan odgovor',

}[partyStore.phase] || ''))

// Animirani poredak prikazujemo samo u fazi
// otkrivanja odgovora, a nestaje čim krene
// sljedeće pitanje (pregled i odbrojavanje).

const showStandings = computed(() =>

  partyStore.phase === 'reveal' &&
  partyStore.players.length > 0

)

const correctAnswerLabel = computed(() => {

  const question = partyStore.question

  if (!question) return ''

  if (
    question.type === 'choice' ||
    question.type === 'odd'
  ) {

    return question.options?.[question.correct] || ''
  }

  if (question.type === 'range') {

    const value = formatter.format(
      Number(question.answer) || 0
    )

    return question.unit
      ? value + ' ' + question.unit
      : value
  }

  const accepted = Array.isArray(question.accepted)
    ? question.accepted
    : []

  return accepted.slice(0, 2).join(' / ')
})

function formatNumber(value) {
  return formatter.format(Number(value) || 0)
}

// =====================================
// ULAZ U SOBU
// =====================================

watch(
  () => [
    authStore.initialized,
    authStore.userId,
    code.value,
  ],
  () => {

    if (!authStore.initialized) return

    if (
      !authStore.isAuthenticated ||
      authStore.user?.is_anonymous ||
      authStore.isRecovery
    ) {

      router.replace({ name: 'login' })
      return
    }

    const key = code.value + authStore.userId

    if (openedFor.value === key) return

    openedFor.value = key

    void partyStore.open(code.value)
  },
  { immediate: true }
)

// =====================================
// AKCIJE
// =====================================

async function retry() {

  openedFor.value = ''

  await partyStore.open(code.value)
}

async function startGame() {

  await partyStore.start()
}

async function submitAnswer(answer) {

  await partyStore.submit(answer)
}

async function copyInvite() {

  const url =
    window.location.origin + '/party/' + partyStore.code

  try {

    await navigator.clipboard.writeText(
      'Pridruži mi se u partyju na Odokativno! Kod: '
        + partyStore.code + ' — ' + url
    )

    copied.value = true

    window.setTimeout(() => {
      copied.value = false
    }, 2000)

  } catch {

    copied.value = false
  }
}

async function replay() {

  const categories = [
    ...(partyStore.party?.categories || []),
  ]

  const count = questionCount.value

  await partyStore.leave()

  try {

    const created = await partyStore.create(
      categories,
      count
    )

    router.replace({
      name: 'party-room',
      params: { code: created.code },
    })

  } catch {

    router.push({ name: 'party' })
  }
}

async function newParty() {

  await partyStore.leave()

  router.push({ name: 'party' })
}

async function leaveRoom() {

  await partyStore.leave()

  router.push({ name: 'party' })
}

onBeforeUnmount(() => {

  if (partyStore.isLobby) {
    void partyStore.leave()
  } else {
    partyStore.stop()
  }
})
</script>

<style scoped>
.room-page {
  max-width: 1120px;
  margin: 0 auto;
  padding-top: 36px;
  padding-bottom: 64px;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 44px 24px;
}

.state-card h2 {
  font-size: 20px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
  max-width: 440px;
}

.state-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

/* ZAGLAVLJE */

.room-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 24px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.room-header h1 {
  font-size: clamp(30px, 5vw, 46px);
  font-weight: 700;
  letter-spacing: -1.6px;
  line-height: 1.1;
}

.room-subtitle {
  color: #66645d;
  font-size: 13px;
  margin-top: 8px;
}

.code-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #181818;
  color: #fffdf6;
  border-radius: 14px;
  padding: 14px 18px;
}

.code-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #b9b6ac;
}

.code-value {
  font-size: 24px;
  letter-spacing: 4px;
  color: #facc15;
}

.copy-button {
  margin-top: 6px;
  color: #fffdf6 !important;
  border-color: #555 !important;
  text-transform: none;
  letter-spacing: 0;
}

/* LOBBY */

.lobby-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.panel {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 24px;
  min-width: 0;
}

.panel h2 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 14px;
}

.lobby-players {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
}

.lobby-players li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f4f1e7;
  font-size: 14px;
}

.lobby-players li.is-me {
  outline: 1.5px solid #d4a72c;
}

.lobby-players small {
  margin-left: auto;
  color: #8a8778;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.me-label {
  background: #181818;
  color: #facc15 !important;
  padding: 2px 7px;
  border-radius: 20px;
}

.start-button {
  color: #181818 !important;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
  border-radius: 10px;
}

.waiting {
  color: #66645d;
  font-size: 13px;
}

.leave-button {
  text-transform: none;
  letter-spacing: 0;
  color: #66645d !important;
}

.settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0 0 18px;
}

.settings div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.settings dt {
  color: #66645d;
}

.settings dd {
  margin: 0;
  text-align: right;
  font-weight: 600;
}

/* ODBROJAVANJE */

.countdown-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: #181818;
  color: #fffdf6;
  border-radius: 20px;
  padding: 56px 24px;
}

.countdown-label,
.countdown-hint {
  font-size: 12px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #b9b6ac;
}

.countdown-number {
  color: #facc15;
  font-size: clamp(96px, 22vw, 160px);
  font-weight: 700;
  line-height: 1;
}

/* IGRA */

.game-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.game-main,
.game-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.game-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.question-counter {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: #66645d;
}

.phase-label {
  font-size: 12px;
  color: #66645d;
}

.timer {
  background: #181818;
  color: #facc15;
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 5px 12px;
  border-radius: 20px;
}

.timer-urgent {
  background: #b91c1c;
  color: #fff;
}

.score-card {
  display: flex;
  align-items: baseline;
  gap: 6px;
  background: #fef3c7;
  border: 1px solid #e8d49a;
  border-radius: 14px;
  padding: 14px 18px;
}

.score-card span,
.score-card small {
  font-size: 11px;
  color: #6b5b23;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.score-card strong {
  margin-left: auto;
  font-size: 22px;
  color: #181818;
  font-variant-numeric: tabular-nums;
}

.next-hint {
  font-size: 12px;
  color: #66645d;
  text-align: right;
}

.error-text {
  color: #b91c1c;
  font-size: 12px;
  margin-top: 10px;
}

.standings-fade-enter-active,
.standings-fade-leave-active {
  transition: opacity 200ms ease;
}

.standings-fade-enter-from,
.standings-fade-leave-to {
  opacity: 0;
}

@media (max-width: 960px) {
  .game-grid,
  .lobby-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .room-page {
    padding-top: 22px;
  }

  .panel {
    padding: 18px;
  }

  .code-value {
    font-size: 20px;
  }
}
</style>
