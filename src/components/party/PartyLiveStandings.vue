<template>

  <section
    class="standings-overlay"
    role="dialog"
    aria-modal="true"
    :aria-label="'Poredak nakon ' + position + '. pitanja'"
  >

    <div class="standings-card">

      <!-- ZAGLAVLJE -->

      <header class="standings-header">

        <div class="header-text">

          <span class="eyebrow">
            Poredak nakon {{ position }}. pitanja
            <template v-if="questionCount">
              / {{ questionCount }}
            </template>
          </span>

          <h2>
            {{ leader
              ? leader.username + ' vodi'
              : 'Poredak uživo' }}
          </h2>

          <p
            v-if="correctAnswer"
            class="correct-answer"
          >
            <v-icon size="15">
              mdi-check-circle-outline
            </v-icon>

            Točan odgovor:
            <strong>{{ correctAnswer }}</strong>
          </p>

        </div>

        <div class="next-box">

          <span class="next-label">
            Sljedeće pitanje za
          </span>

          <strong class="next-number">
            {{ remaining }}
          </strong>

          <div class="progress-track">
            <span
              class="progress-fill"
              :style="{ width: progressWidth + '%' }"
            />
          </div>

        </div>

      </header>

      <!-- TABLICA -->

      <TransitionGroup
        tag="ol"
        name="standing-row"
        class="standings-list"
      >

        <li
          v-for="(player, index) in rows"
          :key="player.userId"
          class="standing-row"
          :class="{
            'is-me': player.username === myUsername,
            'is-leader': index === 0,
            'is-correct': player.answeredCorrect,
          }"
          :style="{ '--stagger': index * 55 + 'ms' }"
        >

          <span class="place">
            <v-icon
              v-if="index === 0"
              size="20"
              class="crown"
            >
              mdi-crown
            </v-icon>

            <template v-else>
              {{ index + 1 }}.
            </template>
          </span>

          <PlayerAvatar :username="player.username" :avatar="appearanceFor(player.username)?.avatar" :frame="appearanceFor(player.username)?.frame" :size="34" class="standing-avatar" />
          <div class="player-block">

            <div class="player-line">

              <strong class="player-name">
                {{ player.username }}
              </strong>

              <span
                v-if="player.username === myUsername"
                class="you"
              >
                ti
              </span>

              <span
                v-if="phaseStatus(player)"
                class="answer-status"
                :class="'answer-' + phaseStatus(player)"
              >
                {{ statusLabel(phaseStatus(player)) }}
              </span>

            </div>

            <div class="score-bar">
              <span
                class="score-fill"
                :style="{ width: barWidth(player) + '%' }"
              />
            </div>

          </div>

          <span
            class="movement"
            :class="{
              'is-up': movementFor(player) > 0,
              'is-down': movementFor(player) < 0,
              'is-flat': movementFor(player) === 0,
            }"
          >
            <template v-if="movementFor(player) > 0">
              <v-icon size="15">mdi-arrow-up-bold</v-icon>
              {{ movementFor(player) }}
            </template>

            <template v-else-if="movementFor(player) < 0">
              <v-icon size="15">mdi-arrow-down-bold</v-icon>
              {{ Math.abs(movementFor(player)) }}
            </template>

            <template v-else>
              <span class="flat-dash">–</span>
            </template>
          </span>

          <div class="score-block">

            <strong class="score">
              {{ formatNumber(displayScore(player)) }}
            </strong>

            <span
              v-if="player.roundPoints > 0"
              class="round-points"
            >
              +{{ formatNumber(player.roundPoints) }}
            </span>

          </div>

        </li>

      </TransitionGroup>

      <p class="standings-note">
        Brži točan odgovor nosi više bodova.
      </p>

    </div>

  </section>

</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import PlayerAvatar from '@/components/players/PlayerAvatar.vue'
import { injectPlayerAppearances } from '@/composables/usePlayerAppearances'

const { appearanceFor } = injectPlayerAppearances()

const props = defineProps({

  players: {
    type: Array,
    default: () => [],
  },

  previousOrder: {
    type: Array,
    default: () => [],
  },

  myUsername: {
    type: String,
    default: '',
  },

  position: {
    type: Number,
    default: 0,
  },

  questionCount: {
    type: Number,
    default: 0,
  },

  correctAnswer: {
    type: String,
    default: '',
  },

  remaining: {
    type: Number,
    default: 0,
  },
})

const REVEAL_SECONDS = 5

const formatter = new Intl.NumberFormat('hr-HR')

const rows = computed(() => props.players)

const leader = computed(() => rows.value[0] || null)

const maxScore = computed(() =>

  Math.max(
    1,
    ...rows.value.map(player => Number(player.score) || 0)
  )
)

const progressWidth = computed(() =>

  Math.max(
    0,
    Math.min(100, (props.remaining / REVEAL_SECONDS) * 100)
  )
)

function formatNumber(value) {
  return formatter.format(Number(value) || 0)
}

function barWidth(player) {

  return Math.max(
    4,
    Math.round(((Number(player.score) || 0) / maxScore.value) * 100)
  )
}

// =====================================
// PROMJENA MJESTA
// =====================================

function movementFor(player) {

  if (!props.previousOrder.length) return 0

  const before = props.previousOrder.indexOf(player.username)

  if (before < 0) return 0

  const after = rows.value.findIndex(
    row => row.username === player.username
  )

  if (after < 0) return 0

  return before - after
}

// =====================================
// STATUS ODGOVORA
// =====================================

function phaseStatus(player) {

  if (player.answeredCorrect) return 'correct'
  if (player.answered) return 'wrong'

  return 'none'
}

function statusLabel(status) {

  return {
    correct: 'točno',
    wrong: 'netočno',
    none: 'bez odgovora',
  }[status] || ''
}

// =====================================
// BROJANJE BODOVA
// =====================================

const displayScores = ref({})

let frame = 0

function runCountUp() {

  cancelAnimationFrame(frame)

  const targets = {}
  const from = {}

  props.players.forEach(player => {

    const id = player.userId

    targets[id] = Number(player.score) || 0
    from[id] = displayScores.value[id] ?? 0
  })

  const startedAt = performance.now()
  const duration = 800

  function step(now) {

    const progress = Math.min(
      1,
      (now - startedAt) / duration
    )

    const eased = 1 - Math.pow(1 - progress, 3)

    const next = {}

    props.players.forEach(player => {

      const id = player.userId

      next[id] = Math.round(
        from[id] + (targets[id] - from[id]) * eased
      )
    })

    displayScores.value = next

    if (progress < 1) {
      frame = requestAnimationFrame(step)
    }
  }

  frame = requestAnimationFrame(step)
}

function displayScore(player) {

  const value = displayScores.value[player.userId]

  if (value === undefined) return 0

  return value
}

let previousOverflow = ''

onMounted(() => {

  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  runCountUp()
})

watch(
  () => props.players
    .map(player => player.userId + ':' + player.score)
    .join('|'),
  runCountUp
)

onBeforeUnmount(() => {

  cancelAnimationFrame(frame)

  document.body.style.overflow = previousOverflow
})
</script>

<style scoped>
.standings-overlay {
  position: fixed;
  inset: 0;
  z-index: 2400;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 24px;

  background: rgba(10, 10, 10, 0.72);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.standings-card {
  display: flex;
  flex-direction: column;

  width: min(720px, 100%);
  max-height: calc(100vh - 48px);

  background: #181818;
  color: #fffdf6;

  border: 1px solid #333;
  border-radius: 22px;
  padding: 26px;

  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);

  overflow: hidden;

  animation: card-in 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* ZAGLAVLJE */

.standings-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;

  margin-bottom: 18px;
}

.eyebrow {
  display: block;

  color: #facc15;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;

  margin-bottom: 6px;
}

.header-text h2 {
  font-size: clamp(24px, 4vw, 34px);
  font-weight: 700;
  letter-spacing: -1px;
  line-height: 1.1;

  overflow-wrap: anywhere;
}

.correct-answer {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  margin-top: 10px;

  color: #b9b6ac;
  font-size: 12px;
}

.correct-answer :deep(.v-icon) {
  color: #49d17a;
}

.correct-answer strong {
  color: #49d17a;
  font-size: 13px;
}

/* ODBROJAVANJE */

.next-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;

  gap: 2px;

  min-width: 108px;
}

.next-label {
  color: #9a978c;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

.next-number {
  color: #facc15;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.progress-track {
  width: 108px;
  height: 4px;

  margin-top: 6px;

  background: #333;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  display: block;
  height: 100%;

  background: #facc15;
  border-radius: inherit;

  transition: width 250ms linear;
}

/* TABLICA */

.standings-list {
  display: flex;
  flex-direction: column;
  gap: 6px;

  list-style: none;
  margin: 0;
  padding: 0;

  overflow-y: auto;
  overscroll-behavior: contain;
}

.standing-row {
  display: flex;
  align-items: center;
  gap: 10px;

  padding: 10px 12px;

  background: #232323;
  border: 1px solid transparent;
  border-radius: 12px;

  animation: row-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--stagger, 0ms);

  transition:
    background 200ms ease,
    border-color 200ms ease;
}

.standing-row.is-leader {
  background: #2b2a1d;
  border-color: #facc15;
}

.standing-row.is-me {
  box-shadow: inset 0 0 0 1.5px #d4a72c;
}

.standing-row.is-correct:not(.is-leader) {
  background: #1d2a22;
}

.place {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 30px;
  flex-shrink: 0;

  color: #9a978c;
  font-size: 13px;
  font-weight: 700;
}

.is-leader .place {
  color: #facc15;
}

.crown {
  color: #facc15;
  animation: crown-pop 500ms 200ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.player-block {
  flex: 1;
  min-width: 0;
}

.player-line {
  display: flex;
  align-items: center;
  gap: 6px;

  min-width: 0;
}

.player-name {
  font-size: 14px;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.you {
  background: #181818;
  color: #facc15;

  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;

  padding: 2px 6px;
  border-radius: 20px;

  flex-shrink: 0;
}

.answer-status {
  flex-shrink: 0;

  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;

  padding: 2px 6px;
  border-radius: 20px;
}

.answer-correct {
  color: #49d17a;
  background: rgba(73, 209, 122, 0.12);
}

.answer-wrong {
  color: #f87171;
  background: rgba(248, 113, 113, 0.12);
}

.answer-none {
  color: #8a8778;
  background: rgba(255, 255, 255, 0.05);
}

/* TRAKA BODOVA */

.score-bar {
  height: 5px;

  margin-top: 7px;

  background: #333;
  border-radius: 20px;
  overflow: hidden;
}

.score-fill {
  display: block;
  height: 100%;

  background: linear-gradient(90deg, #d4a72c, #facc15);
  border-radius: inherit;

  transition: width 600ms cubic-bezier(0.22, 1, 0.36, 1);
}

.is-leader .score-fill {
  background: linear-gradient(90deg, #facc15, #fde68a);
}

/* PROMJENA MJESTA */

.movement {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1px;

  width: 38px;
  flex-shrink: 0;

  font-size: 11px;
  font-weight: 700;

  animation: movement-pop 400ms 280ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.movement.is-up {
  color: #4ade80;
}

.movement.is-down {
  color: #f87171;
}

.movement.is-flat {
  color: #565656;
}

.flat-dash {
  font-size: 13px;
}

.score-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;

  flex-shrink: 0;
  min-width: 62px;
}

.score {
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.is-leader .score {
  color: #facc15;
}

.round-points {
  color: #49d17a;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.standings-note {
  margin-top: 14px;

  color: #8a8778;
  font-size: 11px;
  text-align: center;
}

/* ANIMACIJE */

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes row-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes crown-pop {
  from {
    opacity: 0;
    transform: scale(0.4) rotate(-18deg);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes movement-pop {
  from {
    opacity: 0;
    transform: scale(0.5);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* PRELAZAK REDOVA KAD SE POREDAK PROMIJENI */

.standing-row-move {
  transition: transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
}

.standing-row-leave-active {
  position: absolute;
  opacity: 0;
}

@media (max-width: 599px) {
  .standings-overlay {
    padding: 12px;
    align-items: flex-start;
    padding-top: 32px;
  }

  .standings-card {
    padding: 18px;
    max-height: calc(100vh - 44px);
  }

  .next-box {
    align-items: flex-start;
    min-width: 0;
  }

  .progress-track {
    width: 84px;
  }

  .score-block {
    min-width: 52px;
  }

  .score {
    font-size: 15px;
  }

  .movement {
    width: 30px;
  }

  .answer-status {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .standings-card,
  .standing-row,
  .crown,
  .movement {
    animation: none;
  }

  .standing-row-move,
  .score-fill,
  .progress-fill {
    transition: none;
  }
}

/* PARTY 2.0 */
.standings-card { border: 2px solid #facc15; }
.standings-header { background: #242424; padding: 14px; border-radius: 12px; }
.standing-avatar { flex-shrink: 0; }
.next-number { font-size: 36px; }
@media (max-width: 599px) { .standing-row { padding: 8px 6px; gap: 6px; } .place { width: 22px; } .movement { width: 24px; } .player-name { font-size: 12px; } .standings-card { max-height: calc(100dvh - 44px); } }
@media (max-width: 360px) { .standing-avatar { display: none; } }
</style>
