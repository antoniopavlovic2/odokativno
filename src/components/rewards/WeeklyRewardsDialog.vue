
<template>
  <v-dialog
    :model-value="modelValue"
    max-width="490"
    persistent
  >

    <v-card
      v-if="reward"
      class="reward-dialog"
      role="dialog"
      aria-label="Tjedna nagrada"
    >

      <!-- KONFETI -->

      <div
        v-if="revealed"
        class="confetti-container"
        aria-hidden="true"
      >

        <span
          v-for="piece in confettiPieces"
          :key="piece.id"
          class="confetti-piece"
          :style="piece.style"
        />

      </div>

      <!-- ZAGLAVLJE -->

      <div class="reward-content">

        <div
          v-if="preview"
          class="preview-label"
        >
          ADMIN PREVIEW
        </div>

        <div class="reward-eyebrow">
          TJEDNA LIGA ZAVRŠENA
        </div>

        <div class="week-label">
          {{ weekLabel }}
        </div>

        <!-- TROFEJ -->

        <div class="trophy-zone">

          <div class="trophy-rays" />

          <div
            class="trophy-emblem"
            :class="trophyClass"
          >

            <v-icon size="72">
              {{ trophyIcon }}
            </v-icon>

            <span class="placement-number">
              {{ reward.placement }}.
            </span>

          </div>

        </div>

        <h2 class="reward-title">
          {{ rewardTitle }}
        </h2>

        <p class="reward-description">

          Osvojio si {{ reward.placement }}. mjesto
          s {{ formatNumber(reward.score) }} PTS.

        </p>

        <!-- SAVRŠENI TJEDAN -->

        <div
          v-if="reward.perfectWeek"
          class="perfect-week"
        >

          <v-icon size="23" color="#fb923c">
            mdi-fire
          </v-icon>

          Savršeni tjedan · 7/7

        </div>

        <div
          v-else
          class="games-completed"
        >

          {{ reward.gamesPlayed }}/7
          završenih izazova

        </div>

        <!-- OTKRIVANJE NAGRADA -->

        <template v-if="!revealed">

          <p class="reveal-description">

            Tvoj trud se isplatio.
            Otkrij osvojene nagrade!

          </p>

          <v-btn
            block
            height="54"
            color="#facc15"
            elevation="0"
            prepend-icon="mdi-gift-outline"
            class="primary-action reveal-button"
            @click="revealReward"
          >

            OTKRIJ NAGRADU

          </v-btn>

        </template>

        <!-- PRIKAZ NAGRADA -->

        <template v-else>

          <div
            class="revealed-content"
            aria-label="Dodijeljene nagrade"
          >

            <div class="reward-grid">

              <!-- XP -->

              <div class="reward-tile xp-tile">

                <v-icon
                  size="35"
                  color="#facc15"
                >
                  mdi-lightning-bolt
                </v-icon>

                <strong>

                  +{{ formatNumber(displayXp) }}

                </strong>

                <span>XP</span>

              </div>

              <!-- O-COINS -->

              <div class="reward-tile coins-tile">

                <div
                  class="coin-symbol"
                  aria-hidden="true"
                >
                  O
                </div>

                <strong>

                  +{{ formatNumber(displayCoins) }}

                </strong>

                <span>O-Coins</span>

              </div>

            </div>

            <!-- ČITLJIVI KONAČNI IZNOSI -->

            <span
              class="sr-only"
              role="status"
            >

              Dodijeljeno {{ reward.xpAwarded }} XP
              i {{ reward.totalCoins }} O-Coinsa.

            </span>

            <!-- BONUS ZA 7/7 -->

            <div
              v-if="reward.perfectWeek"
              class="bonus-line"
            >

              <v-icon size="20" color="#fb923c">
                mdi-fire
              </v-icon>

              <span>

                Uključuje bonus za 7/7 izazova

              </span>

            </div>

            <!-- LEVEL UP -->

            <div
              v-if="hasLeveledUp"
              class="level-up-card"
            >

              <div class="level-up-heading">

                <v-icon size="23">
                  mdi-lightning-bolt
                </v-icon>

                LEVEL UP!

              </div>

              <div class="levels-row">

                <LevelBadge
                  :level="levelBefore"
                  size="large"
                />

                <v-icon
                  size="25"
                  color="#facc15"
                >
                  mdi-arrow-right
                </v-icon>

                <LevelBadge
                  :level="levelAfter"
                  size="large"
                />

              </div>

              <strong class="new-title">

                {{ newTitle }}

              </strong>

              <p
                v-if="reward.levelUpCoins > 0"
                class="level-bonus"
              >

                +{{ reward.levelUpCoins }}
                O-Coinsa za nove levele
                uključeno je u ukupnu nagradu.

              </p>

            </div>

            <!-- STATUS -->

            <div class="reward-confirmed">

              <v-icon
                size="17"
                color="#86efac"
              >
                mdi-check-circle-outline
              </v-icon>

              {{
  preview

    ? 'Testni prikaz — bez dodjele nagrada.'

    : 'Nagrade su već dodijeljene tvojem računu.'
}}

            </div>

            <!-- GREŠKA POTVRDE -->

            <p
              v-if="errorMessage"
              class="reward-error"
              role="alert"
            >

              {{ errorMessage }}

            </p>

            <!-- POTVRDA -->

            <v-btn
              block
              height="52"
              color="#facc15"
              elevation="0"
              class="primary-action"
              append-icon="mdi-arrow-right"
              :loading="saving"
              :disabled="saving"
              @click="emit('confirm')"
            >

              NASTAVI

            </v-btn>

          </div>

        </template>

        <!-- ODGODA PREGLEDA -->

        <v-btn
          variant="text"
          color="#bdbdbd"
          class="later-button"
          :disabled="saving"
          @click="emit('later')"
        >

          Prikaži kasnije

        </v-btn>

      </div>

    </v-card>

  </v-dialog>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import { useSettingsStore }
  from '@/stores/settingsStore'

import {
  unlockRewardSound,
  playRewardSound,
} from '@/services/rewardSoundService'

import { getPlayerTitle }
  from '@/utils/playerTitle'

import LevelBadge
  from '@/components/progression/LevelBadge.vue'

const props = defineProps({

  modelValue: {
    type: Boolean,
    default: false,
  },

  reward: {
    type: Object,
    default: null,
  },

  saving: {
    type: Boolean,
    default: false,
  },

  errorMessage: {
    type: String,
    default: '',
  },

  preview: {
    type: Boolean,
    default: false,
  },

})

const emit = defineEmits([
  'confirm',
  'later',
])

const settingsStore = useSettingsStore()

// =========================================
// STANJE ANIMACIJE
// =========================================

const revealed = ref(false)

const displayXp = ref(0)

const displayCoins = ref(0)

let animationFrame = null

let revealVersion = 0

// =========================================
// FORMATIRANJE
// =========================================

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {

  return numberFormatter.format(
    Number(value) || 0
  )

}

const dateFormatter =
  new Intl.DateTimeFormat('hr-HR', {

    day: 'numeric',

    month: 'numeric',

    year: 'numeric',

    timeZone: 'Europe/Zagreb',

  })

const weekLabel = computed(() => {

  if (!props.reward) return ''

  const start = new Date(

    props.reward.weekStart +
    'T12:00:00Z'

  )

  const end = new Date(

    props.reward.weekEnd +
    'T12:00:00Z'

  )

  return dateFormatter.formatRange

    ? dateFormatter.formatRange(start, end)

    : dateFormatter.format(start) +
      ' – ' +
      dateFormatter.format(end)

})

// =========================================
// PLASMAN
// =========================================

const placement = computed(() =>

  Number(props.reward?.placement || 0)

)

const rewardTitle = computed(() => {

  if (placement.value === 1) {
    return 'TJEDNI PRVAK!'
  }

  if (placement.value === 2) {
    return 'SREBRNA MEDALJA!'
  }

  if (placement.value === 3) {
    return 'BRONČANA MEDALJA!'
  }

  if (placement.value <= 10 &&
      placement.value > 0) {
    return 'MEĐU NAJBOLJIMA!'
  }

  if (props.reward?.perfectWeek) {
    return 'SAVRŠENI TJEDAN!'
  }

  return 'BRAVO, ODOKATIVAC!'

})

const trophyClass = computed(() => {

  if (placement.value === 2) {
    return 'trophy-silver'
  }

  if (placement.value === 3) {
    return 'trophy-bronze'
  }

  return 'trophy-gold'

})

const trophyIcon = computed(() => {

  if (placement.value === 1) {
    return 'mdi-trophy'
  }

  if (
    placement.value > 0 &&
    placement.value <= 10
  ) {
    return 'mdi-medal'
  }

  return 'mdi-fire'

})

// =========================================
// LEVEL UP
// =========================================

const levelBefore = computed(() =>

  Number(props.reward?.levelBefore || 0)

)

const levelAfter = computed(() =>

  Number(props.reward?.levelAfter || 0)

)

const hasLeveledUp = computed(() =>

  levelBefore.value > 0 &&

  levelAfter.value > levelBefore.value

)

const newTitle = computed(() =>

  getPlayerTitle(levelAfter.value)

)

// =========================================
// KONFETI
// =========================================

const confettiPieces = Array.from(

  { length: 42 },

  (_, index) => ({

    id: index,

    style: {

      '--left': (index * 37 % 100) + '%',

      '--delay': (index * 19 % 500) + 'ms',

      '--drift': (index * 29 % 140 - 70) + 'px',

      '--rotation': (360 + index * 23) + 'deg',

      '--piece-color': [

        '#facc15',
        '#fffdf6',
        '#fb923c',
        '#d4d4d8',

      ][index % 4],

    },

  })

)

// =========================================
// ANIMIRANO BROJANJE
// =========================================

function stopCounterAnimation() {

  if (animationFrame !== null) {

    cancelAnimationFrame(animationFrame)

    animationFrame = null

  }

}

function animateCounters() {

  stopCounterAnimation()

  const targetXp =
    Number(props.reward?.xpAwarded) || 0

  const targetCoins =
    Number(props.reward?.totalCoins) || 0

  if (

    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

  ) {

    displayXp.value = targetXp

    displayCoins.value = targetCoins

    return

  }

  const start = performance.now()

  const duration = 900

  function tick(now) {

    const progress = Math.min(

      1,

      (now - start) / duration

    )

    const eased = 1 -
      Math.pow(1 - progress, 3)

    displayXp.value = Math.round(
      targetXp * eased
    )

    displayCoins.value = Math.round(
      targetCoins * eased
    )

    if (progress < 1) {

      animationFrame =
        requestAnimationFrame(tick)

    } else {

      animationFrame = null

    }

  }

  animationFrame =
    requestAnimationFrame(tick)

}

// =========================================
// OTKRIVANJE NAGRADE I ZVUK
// =========================================

async function revealReward() {

  if (
    revealed.value ||
    !props.reward
  ) {
    return
  }

  const version = ++revealVersion

  const milestone = [

    10, 25, 50, 75, 100,

  ].some(level =>

    levelBefore.value < level &&

    levelAfter.value >= level

  )

  const sound = hasLeveledUp.value

    ? milestone
      ? 'milestone'
      : 'levelUp'

    : 'coins'

  // Pozivamo otključavanje zvuka izravno
  // tijekom korisnikova klika.

  const audioReady =

    settingsStore.soundEnabled

      ? unlockRewardSound()

      : Promise.resolve(false)

  revealed.value = true

  animateCounters()

  try {

    const ready = await audioReady

    if (

      !ready ||

      version !== revealVersion ||

      !props.modelValue ||

      !settingsStore.soundEnabled

    ) {

      return

    }

    playRewardSound(
      sound,
      true
    )

  } catch (error) {

    console.warn(
      '[WEEKLY REWARD SOUND]',
      error
    )

  }

}

// =========================================
// RESET
// =========================================

function resetAnimation() {

  revealVersion++

  stopCounterAnimation()

  revealed.value = false

  displayXp.value = 0

  displayCoins.value = 0

}

watch(

  [

    () => props.modelValue,

    () => props.reward?.weekStart,

  ],

  resetAnimation,

  {
    immediate: true,
    flush: 'sync',
  }

)

onBeforeUnmount(() => {

  resetAnimation()

})
</script>

<style scoped>
.reward-dialog {
  position: relative;
  background: #181818 !important;
  color: #fffdf6 !important;
  border: 1px solid #414141;
  border-radius: 22px !important;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.reward-content {
  position: relative;
  z-index: 1;
  padding: 30px;
  text-align: center;
}

.reward-eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: #facc15;
  letter-spacing: 2px;
}

.week-label {
  color: #bdbdbd;
  font-size: 12px;
  margin-top: 9px;
}

.preview-label {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 5px;
  background: #303030;
  color: #facc15;
  font-size: 10px;
  font-weight: 700;
  margin-bottom: 14px;
}

/* TROFEJ */

.trophy-zone {
  position: relative;
  display: grid;
  place-items: center;
  height: 174px;
  margin: 14px 0 8px;
  overflow: hidden;
}

.trophy-rays {
  position: absolute;
  width: 230px;
  height: 230px;
  border-radius: 50%;

  background: repeating-conic-gradient(
    from 0deg,
    transparent 0deg 15deg,
    #facc1518 15deg 30deg
  );

  animation: rotate-rays 24s linear infinite;
}

.trophy-emblem {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 126px;
  height: 126px;
  border-radius: 50%;
  border: 2px solid currentColor;
  box-shadow: 0 0 40px #facc1522;
}

.trophy-gold {
  color: #facc15;
  background: #38301a;
}

.trophy-silver {
  color: #d4d4d8;
  background: #303033;
}

.trophy-bronze {
  color: #deb38a;
  background: #3d2b20;
}

.placement-number {
  font-size: 18px;
  font-weight: 700;
}

@keyframes rotate-rays {
  to {
    transform: rotate(360deg);
  }
}

/* NASLOVI */

.reward-title {
  color: #facc15;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -1px;
}

.reward-description {
  font-size: 14px;
  line-height: 1.6;
  margin-top: 12px;
  color: #fffdf6;
}

.perfect-week,
.games-completed {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-top: 16px;
}

.perfect-week {
  color: #facc15;
  font-weight: 700;
}

.games-completed {
  color: #bdbdbd;
}

.reveal-description {
  font-size: 13px;
  color: #bdbdbd;
  margin: 26px 0 18px;
}

/* NAGRADE */

.revealed-content {
  margin-top: 24px;
  animation: reveal-content 500ms ease both;
}

.reward-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.reward-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 10px;
  background: #303030;
  border: 1px solid #414141;
  border-radius: 12px;
  min-width: 0;
}

.reward-tile strong {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: #facc15;
}

.reward-tile span {
  color: #d4d4d4;
  font-size: 13px;
  font-weight: 600;
}

.coin-symbol {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  border: 3px solid #eab308;
  border-radius: 50%;
  background: #fde047;
  color: #a16207;
  font-size: 21px;
  font-weight: 700;
  line-height: 1;
}

.bonus-line {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: #d4d4d4;
  font-size: 11px;
  margin-top: 12px;
}

/* LEVEL UP */

.level-up-card {
  border: 1px solid #facc1560;
  border-radius: 12px;
  background: #26251e;
  margin-top: 18px;
  padding: 20px 12px;
  animation: reveal-content 700ms ease both;
}

.level-up-heading {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #facc15;
}

.levels-row {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 18px 0 12px;
}

.new-title {
  font-size: 17px;
  color: #facc15;
}

.level-bonus {
  margin-top: 8px;
  font-size: 11px;
  color: #bdbdbd;
  line-height: 1.6;
}

.reward-confirmed {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 20px 0;
  color: #bdbdbd;
  font-size: 11px;
}

.reward-error {
  color: #fca5a5;
  font-size: 12px;
  margin: 14px 0;
}

/* GUMBI */

.primary-action {
  color: #181818 !important;
  font-weight: 700;
  letter-spacing: 0.6px;
  border-radius: 9px;
}

.later-button {
  margin-top: 12px;
  font-size: 12px;
  text-transform: none;
  letter-spacing: 0;
}

.reveal-button {
  animation: reveal-content 500ms ease both;
}

@keyframes reveal-content {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* KONFETI */

.confetti-container {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}

.confetti-piece {
  position: absolute;
  top: -15px;
  left: var(--left);
  width: 6px;
  height: 12px;
  border-radius: 1px;
  background: var(--piece-color);
  opacity: 0;

  animation:
    confetti-fall 1800ms ease-out
    var(--delay) both;
}

@keyframes confetti-fall {
  0% {
    opacity: 0;
    transform: translateY(0);
  }

  10% {
    opacity: 1;
  }

  75% {
    opacity: 0.9;
  }

  100% {
    opacity: 0;
    transform:
      translate(var(--drift), 500px)
      rotate(var(--rotation));
  }
}

/* PRISTUPAČNOST */

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* MOBITELI */

@media (max-width: 600px) {

  .reward-content {
    padding: 22px 16px;
  }

  .reward-title {
    font-size: 27px;
  }

  .trophy-zone {
    height: 146px;
  }

  .trophy-emblem {
    width: 108px;
    height: 108px;
  }

  .reward-tile {
    padding: 16px 8px;
  }

  .reward-tile strong {
    font-size: 29px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .trophy-rays,
  .revealed-content,
  .level-up-card,
  .reveal-button {
    animation: none;
  }

  .confetti-container {
    display: none;
  }

}
</style>
