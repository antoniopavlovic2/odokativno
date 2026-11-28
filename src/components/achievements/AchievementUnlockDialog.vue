
<template>
  <v-dialog
    :model-value="modelValue"
    max-width="470"
    persistent
  >

    <v-card
      v-if="reward"
      class="unlock-dialog"
      :style="{ '--rarity-color': rarity.color }"
    >

      <!-- KONFETI -->

      <div
        v-if="revealed"
        class="confetti"
        aria-hidden="true"
      >

        <span
          v-for="piece in pieces"
          :key="piece.id"
          :style="piece.style"
        />

      </div>

      <div class="unlock-content">

        <div
          v-if="preview"
          class="preview-label"
        >
          ADMIN PREVIEW
        </div>

        <div class="unlock-eyebrow">
          ACHIEVEMENT UNLOCKED
        </div>

        <!-- EMBLEM -->

        <div class="emblem-zone">

          <div
            class="emblem-rays"
            aria-hidden="true"
          />

          <div class="achievement-emblem">

            <div class="emblem-inner">

              <v-icon size="68">
                {{ reward.icon }}
              </v-icon>

            </div>

          </div>

        </div>

        <!-- RIJETKOST -->

        <div class="rarity-label">
          {{ rarity.label.toUpperCase() }}
        </div>

        <h2 class="unlock-title">
          {{ reward.name }}
        </h2>

        <p class="unlock-description">
          {{ reward.description }}
        </p>

        <!-- OTKRIVANJE -->

        <template v-if="!revealed">

          <v-btn
            block
            height="54"
            color="#facc15"
            elevation="0"
            prepend-icon="mdi-gift-outline"
            class="primary-button reveal-button"
            @click="revealReward"
          >
            OTKRIJ NAGRADU
          </v-btn>

        </template>

        <!-- NAGRADE -->

        <div
          v-else
          class="reward-content"
        >

          <div class="reward-grid">

            <div class="reward-tile">

              <v-icon
                size="34"
                color="#facc15"
              >
                mdi-lightning-bolt
              </v-icon>

              <strong>
                +{{ formatNumber(displayXp) }}
              </strong>

              <span>XP</span>

            </div>

            <div class="reward-tile">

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

          <!-- LEVEL UP -->

          <div
            v-if="hasLeveledUp"
            class="level-card"
          >

            <div class="level-heading">
              <v-icon size="22">
                mdi-lightning-bolt
              </v-icon>
              LEVEL UP!
            </div>

            <div class="level-row">

              <LevelBadge
                :level="reward.levelBefore"
              />

              <v-icon color="#facc15">
                mdi-arrow-right
              </v-icon>

              <LevelBadge
                :level="reward.levelAfter"
              />

            </div>

            <strong>
              {{ newTitle }}
            </strong>

            <p v-if="reward.levelUpCoins > 0">
              +{{ reward.levelUpCoins }}
              O-Coinsa za nove levele uključeno
              je u ukupnu nagradu.
            </p>

          </div>

          <p class="confirmed-text">

            <v-icon
              size="17"
              color="#86efac"
            >
              mdi-check-circle-outline
            </v-icon>

            {{
              preview
                ? 'Testni prikaz — bez dodjele nagrada.'
                : 'Nagrade su dodane tvojem računu.'
            }}

          </p>

          <p
            v-if="errorMessage"
            class="error-text"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <v-btn
            block
            height="52"
            color="#facc15"
            elevation="0"
            append-icon="mdi-arrow-right"
            class="primary-button"
            :loading="saving"
            :disabled="saving"
            @click="emit('confirm')"
          >
            NASTAVI
          </v-btn>

        </div>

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

import {
  getAchievementRarity,
} from '@/utils/achievementConfig'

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

const revealed = ref(false)

const displayXp = ref(0)

const displayCoins = ref(0)

let animationFrame = null

let revealVersion = 0

// RIJETKOST

const rarity = computed(() =>

  getAchievementRarity(
    props.reward?.rarity
  )

)

// LEVEL UP

const hasLeveledUp = computed(() =>

  Number(props.reward?.levelBefore) > 0 &&

  Number(props.reward?.levelAfter) >
    Number(props.reward?.levelBefore)

)

const newTitle = computed(() =>

  getPlayerTitle(
    Number(props.reward?.levelAfter || 1)
  )

)

// FORMATIRANJE

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {
  return numberFormatter.format(
    Number(value) || 0
  )
}

// KONFETI

const pieces = computed(() => {

  const count = rarity.value.rank >= 5
    ? 64
    : 32

  return Array.from(
    { length: count },

    (_, i) => ({

      id: i,

      style: {

        '--left':
          (i * 37 % 100) + '%',

        '--delay':
          (i * 23 % 500) + 'ms',

        '--drift':
          (i * 29 % 160 - 80) + 'px',

        '--rotation':
          (360 + i * 23) + 'deg',

        '--piece-color': [

          rarity.value.color,
          '#facc15',
          '#fffdf6',

        ][i % 3],

      },

    })

  )

})

// ANIMIRANO BROJANJE

function stopAnimation() {

  if (animationFrame !== null) {

    cancelAnimationFrame(animationFrame)

    animationFrame = null

  }

}

function animateCounters() {

  stopAnimation()

  const xp =
    Number(props.reward?.xpAwarded) || 0

  const coins =
    Number(props.reward?.totalCoins) || 0

  if (

    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

  ) {

    displayXp.value = xp

    displayCoins.value = coins

    return

  }

  const start = performance.now()

  function tick(now) {

    const progress = Math.min(
      1,
      (now - start) / 900
    )

    const eased =
      1 - Math.pow(1 - progress, 3)

    displayXp.value =
      Math.round(xp * eased)

    displayCoins.value =
      Math.round(coins * eased)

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

// OTKRIVANJE POSTIGNUĆA

async function revealReward() {

  if (revealed.value || !props.reward) {
    return
  }

  const version = ++revealVersion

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

    const sound =

      rarity.value.rank >= 5

        ? 'milestone'

        : hasLeveledUp.value

          ? 'levelUp'

          : 'unlock'

    playRewardSound(sound, true)

  } catch (error) {

    console.warn(
      '[ACHIEVEMENT SOUND]',
      error
    )

  }

}

// RESET

function resetAnimation() {

  revealVersion++

  stopAnimation()

  revealed.value = false

  displayXp.value = 0

  displayCoins.value = 0

}

watch(

  [
    () => props.modelValue,
    () => props.reward?.code,
  ],

  resetAnimation,

  {
    immediate: true,
    flush: 'sync',
  }

)

onBeforeUnmount(resetAnimation)
</script>

<style scoped>
.unlock-dialog {
  position: relative;
  background: #181818 !important;
  color: #fffdf6 !important;
  border: 1px solid var(--rarity-color);
  border-radius: 22px !important;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.unlock-content {
  position: relative;
  z-index: 1;
  padding: 30px;
  text-align: center;
}

.unlock-eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: var(--rarity-color);
  letter-spacing: 2px;
}

.preview-label {
  display: inline-block;
  padding: 5px 9px;
  margin-bottom: 14px;
  background: #303030;
  color: #facc15;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

/* EMBLEM */

.emblem-zone {
  position: relative;
  display: grid;
  place-items: center;
  height: 210px;
  overflow: hidden;
  margin: 12px 0;
}

.emblem-rays {
  position: absolute;
  width: 310px;
  height: 310px;
  border-radius: 50%;

  background: repeating-conic-gradient(
    from 0deg,
    transparent 0deg 15deg,
    var(--rarity-color) 15deg 30deg
  );

  opacity: 0.09;
  animation: rotate-rays 24s linear infinite;
}

.achievement-emblem {
  position: relative;
  display: grid;
  place-items: center;
  width: 148px;
  height: 163px;

  background: var(--rarity-color);
  color: var(--rarity-color);

  clip-path: polygon(
    50% 0,
    96% 25%,
    96% 75%,
    50% 100%,
    4% 75%,
    4% 25%
  );

  animation: emblem-pop 650ms
    cubic-bezier(.2, .8, .3, 1.2) both;
}

.emblem-inner {
  position: absolute;
  inset: 4px;
  display: grid;
  place-items: center;
  clip-path: inherit;
  background: #282828;
}

@keyframes rotate-rays {
  to {
    transform: rotate(360deg);
  }
}

@keyframes emblem-pop {
  from {
    transform: scale(.5);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* NASLOVI */

.rarity-label {
  color: var(--rarity-color);
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 2px;
  margin-bottom: 10px;
}

.unlock-title {
  color: #fffdf6;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -1px;
  line-height: 1.2;
  text-transform: uppercase;
}

.unlock-description {
  color: #bdbdbd;
  font-size: 14px;
  line-height: 1.6;
  margin: 12px 0;
}

/* NAGRADE */

.reward-content {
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
  gap: 8px;
  padding: 20px 10px;
  background: #303030;
  border: 1px solid #414141;
  border-radius: 12px;
}

.reward-tile strong {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  color: #facc15;
  font-variant-numeric: tabular-nums;
}

.reward-tile span {
  color: #d4d4d4;
  font-size: 13px;
}

.coin-symbol {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid #ca8a04;
  background: #fde047;
  color: #854d0e;
  font-weight: 700;
  font-size: 21px;
}

/* LEVEL UP */

.level-card {
  padding: 18px;
  margin-top: 16px;
  background: #26251e;
  border: 1px solid #facc1560;
  border-radius: 12px;
}

.level-heading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #facc15;
  font-weight: 700;
}

.level-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 16px 0;
}

.level-card > strong {
  color: #facc15;
  font-size: 16px;
}

.level-card p {
  color: #bdbdbd;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 10px;
}

.confirmed-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 11px;
  color: #bdbdbd;
  margin: 20px 0;
}

.error-text {
  color: #fca5a5;
  font-size: 12px;
  margin: 12px 0;
}

/* GUMBI */

.primary-button {
  color: #181818 !important;
  font-weight: 700;
  border-radius: 9px;
}

.reveal-button {
  margin-top: 22px;
}

.later-button {
  margin-top: 12px;
  font-size: 12px;
  text-transform: none;
  letter-spacing: 0;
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

.confetti {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}

.confetti span {
  position: absolute;
  top: -15px;
  left: var(--left);
  width: 6px;
  height: 12px;
  border-radius: 1px;
  background: var(--piece-color);

  animation:
    confetti-fall 1900ms ease-out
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
      translate(var(--drift), 550px)
      rotate(var(--rotation));
  }
}

@media (max-width: 600px) {

  .unlock-content {
    padding: 22px 16px;
  }

  .unlock-title {
    font-size: 26px;
  }

  .emblem-zone {
    height: 175px;
  }

  .achievement-emblem {
    width: 124px;
    height: 137px;
  }

  .reward-tile strong {
    font-size: 28px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .emblem-rays,
  .achievement-emblem,
  .reward-content {
    animation: none;
  }

  .confetti {
    display: none;
  }

}
</style>
