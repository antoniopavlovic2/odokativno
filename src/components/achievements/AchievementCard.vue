
<template>
  <article
    class="achievement-card"
    :class="[
      'rarity-' + (achievement.rarity || 'hidden'),
      {
        'is-unlocked': unlocked,
        'is-secret': hiddenSecret,
        'is-compact': compact,
      },
    ]"
    :style="{ '--rarity-color': rarity.color }"
  >

    <!-- EMBLEM -->

    <div class="achievement-emblem" aria-hidden="true">

      <div class="emblem-inner">

        <v-icon :size="compact ? 30 : 40">
          {{
            hiddenSecret
              ? 'mdi-lock-outline'
              : achievement.icon
          }}
        </v-icon>

      </div>

      <span
        v-if="unlocked"
        class="unlocked-check"
      >
        <v-icon size="15">
          mdi-check
        </v-icon>
      </span>

    </div>

    <!-- RIJETKOST -->

    <span class="rarity-label">
      {{
        hiddenSecret
          ? '???'
          : rarity.label.toUpperCase()
      }}
    </span>

    <h3 class="achievement-name">
      {{ achievement.name }}
    </h3>

    <p class="achievement-description">
      {{ achievement.description }}
    </p>

    <!-- STATUS -->

    <div
      v-if="unlocked"
      class="unlocked-status"
    >

      <v-icon size="17">
        mdi-check-circle-outline
      </v-icon>

      Otključano

    </div>

    <!-- NAPREDAK -->

    <div
      v-else-if="!hiddenSecret && hasProgress"
      class="achievement-progress"
    >

      <div class="progress-label">

        <span>
          {{ formatNumber(achievement.progress) }}
          /
          {{ formatNumber(achievement.target) }}
        </span>

        <strong>{{ percent }}%</strong>

      </div>

      <div
        class="progress-track"
        role="progressbar"
        :aria-label="'Napredak: ' + achievement.name"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="percent"
      >

        <div
          class="progress-fill"
          :style="{ width: percent + '%' }"
        />

      </div>

    </div>

    <div
      v-else-if="hiddenSecret"
      class="secret-status"
    >
      Skriveni uvjet
    </div>

    <!-- NAGRADE -->

    <div
      v-if="!hiddenSecret && hasRewards"
      class="achievement-rewards"
    >

      <div class="reward-item">

        <v-icon size="17">
          mdi-lightning-bolt
        </v-icon>

        +{{ formatNumber(achievement.xpReward) }} XP

      </div>

      <div class="reward-item">

        <span class="coin-icon" aria-hidden="true">
          O
        </span>

        +{{ formatNumber(achievement.coinReward) }}

        <span class="sr-only">O-Coinsa</span>

      </div>

    </div>

    <p
      v-if="unlocked && achievement.levelUpCoins > 0"
      class="level-bonus"
    >
      +{{ achievement.levelUpCoins }}
      O-Coinsa za nove levele
    </p>

    <time
      v-if="unlockedDate && !compact"
      :datetime="achievement.unlockedAt"
      class="unlocked-date"
    >
      {{ unlockedDate }}
    </time>

  </article>
</template>

<script setup>
import { computed } from 'vue'

import {
  getAchievementRarity,
} from '@/utils/achievementConfig'

const props = defineProps({

  achievement: {
    type: Object,
    required: true,
  },

  compact: {
    type: Boolean,
    default: false,
  },

})

const unlocked = computed(() =>

  props.achievement.unlocked === true

)

const hiddenSecret = computed(() =>

  props.achievement.isSecret === true &&
  !unlocked.value

)

const rarity = computed(() =>

  getAchievementRarity(
    props.achievement.rarity
  )

)

const hasProgress = computed(() =>

  Number(props.achievement.target) > 0 &&
  Number.isFinite(
    Number(props.achievement.progress)
  )

)

const percent = computed(() =>

  Math.max(
    0,
    Math.min(
      100,
      Number(
        props.achievement.progressPercent
      ) || 0
    )
  )

)

const hasRewards = computed(() =>

  props.achievement.xpReward != null &&
  props.achievement.coinReward != null

)

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {
  return numberFormatter.format(value ?? 0)
}

const unlockedDate = computed(() => {

  if (!props.achievement.unlockedAt) {
    return ''
  }

  const date = new Date(
    props.achievement.unlockedAt
  )

  if (!Number.isFinite(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('hr-HR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/Zagreb',
  }).format(date)

})
</script>

<style scoped>
.achievement-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  min-width: 0;
  height: 100%;
  padding: 22px 16px;

  background: #fffdf6;
  color: #181818;
  border: 1px solid #d8d5ca;
  border-radius: 14px;

  text-align: center;
}

.is-unlocked {
  background: #181818;
  color: #fffdf6;
  border-color: var(--rarity-color);
}

.is-unlocked.rarity-mythic {
  background: linear-gradient(
    145deg,
    #301d26,
    #181818 65%
  );
}

.is-unlocked.rarity-legendary {
  background: linear-gradient(
    145deg,
    #342e17,
    #181818 65%
  );
}

/* EMBLEM */

.achievement-emblem {
  position: relative;
  width: 84px;
  height: 92px;
  flex-shrink: 0;
}

.emblem-inner {
  position: relative;
  display: grid;
  place-items: center;

  width: 100%;
  height: 100%;

  background: #d8d5ca;
  color: #77746b;

  clip-path: polygon(
    50% 0,
    96% 25%,
    96% 75%,
    50% 100%,
    4% 75%,
    4% 25%
  );

  isolation: isolate;
}

.emblem-inner::before {
  position: absolute;
  inset: 3px;
  content: '';
  z-index: -1;

  background: #edeae0;
  clip-path: inherit;
}

.is-unlocked .emblem-inner {
  background: var(--rarity-color);
  color: var(--rarity-color);
}

.is-unlocked .emblem-inner::before {
  background: #282828;
}

.unlocked-check {
  position: absolute;
  right: 0;
  bottom: 3px;

  display: grid;
  place-items: center;

  width: 25px;
  height: 25px;
  border: 2px solid #181818;
  border-radius: 50%;

  background: #16a34a;
  color: white;
}

/* TEKST */

.rarity-label {
  color: #66645d;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.3px;
}

.is-unlocked .rarity-label {
  color: var(--rarity-color);
}

.achievement-name {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.achievement-description {
  flex: 1;
  color: #66645d;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.is-unlocked .achievement-description {
  color: #c7c7c7;
}

.unlocked-status {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #86efac;
  font-weight: 600;
  font-size: 11px;
}

/* NAPREDAK */

.achievement-progress {
  width: 100%;
  margin-top: 6px;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  gap: 6px;

  color: #66645d;
  font-size: 11px;
  margin-bottom: 7px;
  font-variant-numeric: tabular-nums;
}

.progress-track {
  height: 7px;
  background: #e5e2d8;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #ca8a04;
  border-radius: 20px;
  transition: width 500ms ease;
}

/* NAGRADE */

.achievement-rewards {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 14px;

  width: 100%;
  padding-top: 12px;
  margin-top: 3px;

  border-top: 1px solid #e5e2d8;
}

.is-unlocked .achievement-rewards {
  border-color: #414141;
}

.reward-item {
  display: flex;
  align-items: center;
  gap: 4px;

  color: #a16207;
  font-size: 12px;
  font-weight: 700;
}

.is-unlocked .reward-item {
  color: #facc15;
}

.coin-icon {
  display: grid;
  place-items: center;

  width: 17px;
  height: 17px;
  border: 2px solid #ca8a04;
  border-radius: 50%;

  background: #fde047;
  color: #854d0e;
  font-size: 10px;
  line-height: 1;
}

.level-bonus,
.unlocked-date,
.secret-status {
  color: #88857b;
  font-size: 10px;
  line-height: 1.5;
}

.is-unlocked .level-bonus,
.is-unlocked .unlocked-date {
  color: #bdbdbd;
}

/* TAJNA POSTIGNUĆA */

.is-secret {
  border-style: dashed;
  background: #f0ede3;
}

/* KOMPAKTNI JAVNI PRIKAZ */

.is-compact {
  padding: 15px 10px;
  gap: 7px;
}

.is-compact .achievement-emblem {
  width: 60px;
  height: 66px;
}

.is-compact .achievement-name {
  font-size: 14px;
}

.is-compact .achievement-description {
  font-size: 11px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 600px) {
  .achievement-card {
    padding: 16px 10px;
  }

  .achievement-emblem {
    width: 65px;
    height: 72px;
  }

  .achievement-name {
    font-size: 15px;
  }

  .achievement-description {
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress-fill {
    transition: none;
  }
}
</style>
