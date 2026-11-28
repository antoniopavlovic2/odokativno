<template>
  <section
    class="hover-card"
    :aria-label="'Pregled igrača ' + username"
  >

    <PlayerBanner
      v-if="cosmeticAppearance?.banner"
      :banner="cosmeticAppearance.banner"
    />

    <!-- IDENTITET IGRAČA -->

    <div class="card-header">

      <div class="player-header">

        <div
          class="player-avatar"
          :class="{
            'player-avatar--custom':
              cosmeticAppearance?.avatar ||
              cosmeticAppearance?.frame
          }"
          aria-hidden="true"
        >
          <PlayerAvatar
            v-if="cosmeticAppearance?.avatar || cosmeticAppearance?.frame"
            :username="username"
            :avatar="cosmeticAppearance?.avatar"
            :frame="cosmeticAppearance?.frame"
            :size="56"
          />

          <span v-else>{{ initial }}</span>
        </div>

        <div class="player-details">

          <strong class="player-name">
            {{ username }}
          </strong>

          <LevelBadge
            v-if="level !== null"
            :level="level"
            size="small"
          />

          <span
            v-if="level !== null"
            class="player-title"
          >
            {{ playerTitle }}
          </span>

          <PlayerCosmeticTitle
            v-if="cosmeticAppearance?.title"
            :title="cosmeticAppearance.title"
          />

        </div>

      </div>

      <!-- NAPREDAK LEVELA -->

      <div
        v-if="profile && level !== null"
        class="progress-section"
      >

        <div class="progress-heading">

          <span>
            Sljedeći level: {{ level + 1 }}
          </span>

          <strong>
            {{ progressPercent }}%
          </strong>

        </div>

        <div
          class="progress-track"
          role="progressbar"
          aria-label="Napredak levela"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="progressPercent"
        >

          <div
            class="progress-fill"
            :style="{
              width: progressPercent + '%'
            }"
          />

        </div>

      </div>

    </div>

    <!-- SADRŽAJ KARTICE -->

    <div class="card-content">

      <!-- UČITAVANJE -->

      <div
        v-if="loading"
        class="loading-state"
      >

        <v-progress-circular
          indeterminate
          color="primary"
          size="24"
        />

        <span>Učitavanje igrača...</span>

      </div>

      <!-- GREŠKA -->

      <div
        v-else-if="errorMessage"
        class="error-state"
      >

        <v-icon size="24">
          mdi-alert-circle-outline
        </v-icon>

        <span>{{ errorMessage }}</span>

      </div>

      <!-- JAVNA STATISTIKA -->

      <template v-else-if="profile">

        <div class="statistics-grid">

          <div
            v-for="item in statisticItems"
            :key="item.label"
            class="statistic-tile"
          >

            <v-icon
              size="21"
              class="statistic-icon"
            >
              {{ item.icon }}
            </v-icon>

            <strong>
              {{ item.value }}
            </strong>

            <span>
              {{ item.label }}
            </span>

          </div>

        </div>

        <!-- SAVRŠENI TJEDNI -->

        <div class="weekly-statistic">

          <v-icon
            size="23"
            color="#ea580c"
          >
            mdi-fire
          </v-icon>

          <span>Savršeni tjedni</span>

          <strong>
            {{
              formatNumber(
                profile.statistics.perfectWeeks
              )
            }}
          </strong>

        </div>

      </template>

      <div
        v-else
        class="error-state"
      >
        Profil nije dostupan.
      </div>

      <!-- OTVARANJE PROFILA -->

      <v-btn
        block
        height="42"
        color="#facc15"
        elevation="0"
        append-icon="mdi-arrow-right"
        class="profile-button"
        :to="{
          name: 'public-player',
          params: {
            username,
          },
        }"
        @click="emit('navigate')"
      >
        Pogledaj profil
      </v-btn>

      <PlayerHoverAchievements
        v-if="player.username"
        :username="player.username"
        />

    </div>

  </section>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import LevelBadge
  from '@/components/progression/LevelBadge.vue'

import {
  getCachedPublicPlayerProfile,
} from '@/services/playerService'

import {
  getPlayerTitle,
} from '@/utils/playerTitle'

import PlayerHoverAchievements
  from '@/components/players/PlayerHoverAchievements.vue'

import PlayerAvatar from './PlayerAvatar.vue'
import PlayerBanner from './PlayerBanner.vue'
import PlayerCosmeticTitle from './PlayerCosmeticTitle.vue'
import { injectPlayerAppearances }
  from '@/composables/usePlayerAppearances'

// =========================================
// PROPS I EMITS
// =========================================

const props = defineProps({

  player: {
    type: Object,
    required: true,
  },

})

const emit = defineEmits([
  'navigate',
])

// =========================================
// STANJE
// =========================================

const appearanceBatch = injectPlayerAppearances()

const cosmeticAppearance = computed(() =>
  appearanceBatch.appearanceFor(props.player?.username)
)

const profile = ref(null)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

// =========================================
// IDENTITET
// =========================================

const username = computed(() =>

  profile.value?.username ||

  props.player?.username ||

  'Igrač'

)

const initial = computed(() =>

  Array.from(username.value)[0]
    .toUpperCase()

)

const level = computed(() => {

  const value = Number(

    profile.value?.level ??

    props.player?.level

  )

  if (
    !Number.isInteger(value) ||
    value < 1
  ) {
    return null
  }

  return value

})

const playerTitle = computed(() =>

  getPlayerTitle(level.value)

)

const progressPercent = computed(() => {

  const value = Number(
    profile.value?.progressPercent
  ) || 0

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(value)
    )
  )

})

// =========================================
// FORMATIRANJE
// =========================================

const numberFormatter =
  new Intl.NumberFormat('hr-HR', {

    maximumFractionDigits: 1,

  })

function formatNumber(value) {

  return numberFormatter.format(
    value ?? 0
  )

}

// =========================================
// STATISTIKA
// =========================================

const statisticItems = computed(() => {

  const s = profile.value?.statistics

  if (!s) return []

  const hasGames =
    Number(s.gamesPlayed) > 0

  return [

    {
      label: 'Izazova',
      value: formatNumber(
        s.gamesPlayed
      ),
      icon: 'mdi-gamepad-variant-outline',
    },

    {
      label: 'Točnost',
      value: hasGames
        ? formatNumber(s.accuracy) + '%'
        : '—',
      icon: 'mdi-target',
    },

    {
      label: 'Rekord',
      value: hasGames
        ? formatNumber(s.bestScore)
        : '—',
      icon: 'mdi-trophy-outline',
    },

  ]

})

// =========================================
// DOHVAT JAVNOG PROFILA
// =========================================

async function loadProfile() {

  const currentRequest = ++requestId

  const requestedUsername =
    props.player?.username

  profile.value = null

  errorMessage.value = ''

  if (!requestedUsername) {

    loading.value = false

    return

  }

  loading.value = true

  try {

    const data =
      await getCachedPublicPlayerProfile(
        requestedUsername
      )

    if (
      currentRequest !== requestId
    ) {
      return
    }

    if (
      data &&
      !data.statistics
    ) {

      throw new Error(
        'Neispravni podaci javnog profila.'
      )

    }

    profile.value = data

  } catch (error) {

    if (
      currentRequest !== requestId
    ) {
      return
    }

    console.error(
      '[PLAYER HOVER CARD]',
      error
    )

    errorMessage.value =
      'Statistika trenutačno nije dostupna.'

  } finally {

    if (
      currentRequest === requestId
    ) {

      loading.value = false

    }

  }

}

// =========================================
// PRAĆENJE IGRAČA
// =========================================

watch(

  () => props.player?.username,

  () => {

    void loadProfile()

  },

  {
    immediate: true,
  }

)

onBeforeUnmount(() => {

  requestId++

})
</script>

<style scoped>
.hover-card {
  width: 320px;
  max-width: calc(100vw - 32px);

  background: #fffdf6;
  color: #181818;

  border: 1px solid #181818;
  border-radius: 14px;

  overflow: hidden;

  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.18);
}

/* =========================================
   ZAGLAVLJE
========================================= */

.card-header {
  padding: 20px;

  background: #181818;
  color: #fffdf6;
}

.player-header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.player-header > .player-avatar {
  display: grid;
  place-items: center;

  width: 56px;
  height: 56px;

  background: #facc15;
  color: #181818;

  border: 2px solid #fffdf6;
  border-radius: 50%;

  font-size: 25px;
  font-weight: 700;

  flex-shrink: 0;
}

/* PERSONALIZIRANI AVATAR */

.player-header > .player-avatar--custom {
  background: transparent;
  border: 0;
}

.player-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 6px;

  min-width: 0;
}

.player-name {
  font-size: 19px;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.player-title {
  color: #facc15;
  font-size: 12px;
  font-weight: 600;
}

/* =========================================
   LEVEL PROGRESS
========================================= */

.progress-section {
  margin-top: 20px;
}

.progress-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 8px;
  margin-bottom: 8px;

  font-size: 11px;
  color: #bdbdbd;
}

.progress-heading strong {
  color: #facc15;
}

.progress-track {
  height: 8px;
  border-radius: 20px;
  background: #414141;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
  background: #facc15;

  transition: width 500ms ease;
}

/* =========================================
   SADRŽAJ
========================================= */

.card-content {
  padding: 16px;
}

/* =========================================
   STATISTIKA
========================================= */

.statistics-grid {
  display: grid;

  grid-template-columns:
    repeat(3, minmax(0, 1fr));

  gap: 6px;
}

.statistic-tile {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 5px;
  padding: 12px 5px;

  background: #f8f6ed;
  border-radius: 8px;

  min-width: 0;

  text-align: center;
}

.statistic-icon {
  color: #a16207;
}

.statistic-tile strong {
  font-size: 20px;
  line-height: 1.3;
  font-weight: 700;

  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.statistic-tile span {
  color: #66645d;
  font-size: 10px;
}

/* =========================================
   TJEDNA STATISTIKA
========================================= */

.weekly-statistic {
  display: flex;
  align-items: center;

  gap: 8px;

  padding: 15px 0;
  margin-bottom: 14px;

  border-bottom: 1px solid #e5e2d8;
}

.weekly-statistic span {
  flex: 1;
  font-size: 12px;
  color: #66645d;
}

.weekly-statistic strong {
  font-size: 16px;
  font-weight: 700;
}

/* =========================================
   OTVARANJE PROFILA
========================================= */

.profile-button {
  border-radius: 8px;

  color: #181818 !important;

  font-size: 12px;
  font-weight: 700;

  text-transform: none;
  letter-spacing: 0;
}

/* =========================================
   PRAZNA STANJA
========================================= */

.loading-state,
.error-state {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 10px;

  min-height: 100px;
  padding: 14px 4px;

  color: #66645d;
  text-align: center;
  font-size: 12px;
}

/* =========================================
   SMANJENE ANIMACIJE
========================================= */

@media (prefers-reduced-motion: reduce) {

  .progress-fill {
    transition: none;
  }

}
</style>
