
<template>
  <v-container class="public-player-page">

    <!-- NAVIGACIJA -->

    <v-btn
      :to="{ name: 'leaderboard' }"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="back-button"
    >
      Povratak na rang-listu
    </v-btn>

    <!-- UČITAVANJE -->

    <section
      v-if="loading"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Učitavanje profila...</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="errorMessage"
      class="state-card"
    >

      <v-icon size="48" color="error">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Nešto je pošlo po zlu.</h2>

      <p>{{ errorMessage }}</p>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        @click="loadPlayer"
      >
        Pokušaj ponovno
      </v-btn>

    </section>

    <!-- IGRAČ NE POSTOJI -->

    <section
      v-else-if="!player"
      class="state-card"
    >

      <div class="empty-icon">

        <v-icon size="44">
          mdi-account-search-outline
        </v-icon>

      </div>

      <h2>Igrač nije pronađen.</h2>

      <p>
        Ovaj korisnički profil ne postoji
        ili više nije dostupan.
      </p>

      <v-btn
        color="primary"
        elevation="0"
        :to="{ name: 'leaderboard' }"
      >
        Rang-lista
      </v-btn>

    </section>

    <!-- JAVNI PROFIL -->

    <template v-else>

      <header class="page-heading">

        <div class="eyebrow">
          ODOKATIVNO. / IGRAČI
        </div>

        <h1>Profil igrača.</h1>

      </header>

      <div class="profile-grid">

        <!-- LIJEVA STRANA -->

        <div class="main-column">

          <!-- PROFILNA KARTICA -->

          <section class="player-card">

            <!-- BANNER -->

            <PlayerBanner
              :banner="appearance?.banner"
            />

            <!-- IDENTITET -->

            <div class="player-content">

              <div class="hero-avatar">

                <PlayerAvatar
                  :username="player.username"
                  :avatar="appearance?.avatar"
                  :frame="appearance?.frame"
                  :size="96"
                />

              </div>

              <div class="player-heading">

                <h2>
                  {{ player.username }}
                </h2>

                <div class="player-meta">

                  <LevelBadge
                    :level="player.level"
                  />

                  <PlayerCosmeticTitle
                    v-if="appearance?.title"
                    :title="appearance.title"
                  />

                  <span
                    v-else
                    class="player-title"
                  >
                    {{ playerTitle }}
                  </span>

                </div>

              </div>

              <!-- LEVEL NAPREDAK -->

              <div class="progress-section">

                <div class="progress-heading">

                  <span>
                    Napredak prema levelu
                    {{ player.level + 1 }}
                  </span>

                  <strong>
                    {{ progressPercent }}%
                  </strong>

                </div>

                <div
                  class="progress-track"
                  role="progressbar"
                  aria-label="Napredak prema sljedećem levelu"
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

              <!-- LICENCE VIZUALA -->

              <details
                v-if="creditedItems.length"
                class="appearance-credits"
              >

                <summary>
                  Autori i licence vizuala
                </summary>

                <div
                  v-for="item in creditedItems"
                  :key="item.code"
                  class="credit-item"
                >

                  <strong>{{ item.name }}</strong>

                  <span>{{ item.imageCredit }}</span>

                  <a
                    v-if="safeUrl(item.imageSourceUrl)"
                    :href="safeUrl(item.imageSourceUrl)"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Izvor
                  </a>

                  <a
                    v-if="licenseUrl(item.imageLicense)"
                    :href="licenseUrl(item.imageLicense)"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ item.imageLicense }}
                  </a>

                  <span v-else>
                    {{ item.imageLicense }}
                  </span>

                </div>

              </details>

              <div class="public-profile-label">

                <v-icon size="17">
                  mdi-earth
                </v-icon>

                Javni profil igrača

              </div>

            </div>

          </section>

          <!-- DRUŠTVENI SUSTAV -->

          <section class="feature-card">

            <div class="feature-heading">

              <div class="feature-icon">

                <v-icon size="24">
                  mdi-account-multiple-outline
                </v-icon>

              </div>

              <div>

                <h2>Prijatelji.</h2>

                <p>
                  Natječi se sa svojim prijateljima.
                </p>

              </div>

            </div>

            <div class="coming-soon">

              <v-icon size="20">
                mdi-clock-outline
              </v-icon>

              Zahtjevi za prijateljstvo stižu uskoro.

            </div>

          </section>

        </div>

        <!-- DESNA STRANA -->

        <div class="side-column">

          <!-- STATISTIKA -->

          <section class="feature-card">

            <div class="feature-heading">

              <div class="feature-icon">

                <v-icon size="24">
                  mdi-chart-bar
                </v-icon>

              </div>

              <div>

                <h2>Statistika igrača.</h2>

                <p>
                  Rezultati svih završenih izazova.
                </p>

              </div>

            </div>

            <div class="statistics-grid">

              <div
                v-for="item in statisticItems"
                :key="item.label"
                class="statistic-tile"
              >

                <v-icon
                  size="24"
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

          </section>

          <!-- PRIJATELJI -->

          <section class="feature-card">

            <div class="feature-heading">

              <div class="feature-icon">

                <v-icon size="24">
                  mdi-account-multiple-outline
                </v-icon>

              </div>

              <div>

                <h2>Prijatelji.</h2>

                <p>
                  {{ friends.friendCount }} prijatelja ·
                  {{ friends.mutualCount }} zajedničkih
                </p>

              </div>

            </div>

            <v-btn
              v-if="!authStore.isAuthenticated"
              block
              variant="outlined"
              class="friend-action"
              to="/prijava"
            >
              Prijavi se za dodavanje
            </v-btn>

            <v-btn
              v-else-if="friendStatus === 'none'"
              block
              color="#181818"
              elevation="0"
              class="friend-action"
              :loading="friendBusy"
              prepend-icon="mdi-account-plus-outline"
              @click="addFriend"
            >
              Dodaj prijatelja
            </v-btn>

            <v-btn
              v-else-if="friendStatus === 'pending_out'"
              block
              variant="outlined"
              class="friend-action"
              disabled
              prepend-icon="mdi-clock-outline"
            >
              Zahtjev je poslan
            </v-btn>

            <v-btn
              v-else-if="friendStatus === 'pending_in'"
              block
              color="#facc15"
              elevation="0"
              class="friend-action"
              :loading="friendBusy"
              prepend-icon="mdi-account-check-outline"
              @click="acceptFriend"
            >
              Prihvati zahtjev
            </v-btn>

            <v-btn
              v-else
              block
              variant="outlined"
              class="friend-action"
              :loading="friendBusy"
              prepend-icon="mdi-account-minus-outline"
              @click="removeFriend"
            >
              Prijatelji · ukloni
            </v-btn>

          </section>

          <PlayerLeagueMedals
            :username="player.username"
            />

          <!-- POSTIGNUĆA -->

          <!-- POSTIGNUĆA -->

            <PlayerAchievements
            :username="player.username"
            />

        </div>

      </div>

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

import { useRoute } from 'vue-router'

import {
  getPublicPlayerProfile,
} from '@/services/playerService'

import {
  getPlayerTitle,
} from '@/utils/playerTitle'

import LevelBadge
  from '@/components/progression/LevelBadge.vue'

import PlayerLeagueMedals
  from '@/components/players/PlayerLeagueMedals.vue'

import PlayerAchievements
  from '@/components/players/PlayerAchievements.vue'

import {
  usePlayerAppearances,
} from '@/composables/usePlayerAppearances'

import { useAuthStore } from '@/stores/authStore'

import * as friendService
  from '@/services/friendService'

import PlayerBanner
  from '@/components/players/PlayerBanner.vue'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerCosmeticTitle
  from '@/components/players/PlayerCosmeticTitle.vue'


const route = useRoute()

// =========================================
// STANJE
// =========================================

const authStore = useAuthStore()

const player = ref(null)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

// =========================================
// IDENTITET IGRAČA
// =========================================

const publicAppearance = usePlayerAppearances(
  () => player.value ? [player.value.username] : []
)

const appearance = computed(() =>
  publicAppearance.appearanceFor(
    player.value?.username
  )
)

const creditedItems = computed(() =>
  [
    appearance.value?.avatar,
    appearance.value?.banner,
  ].filter(item =>
    item &&
    (
      item.imageCredit ||
      item.imageLicense
    )
  )
)

const LICENSE_URLS = {

  'CC-BY-SA-4.0':
    'https://creativecommons.org/licenses/by-sa/4.0/',

  'CC-BY-2.0':
    'https://creativecommons.org/licenses/by/2.0/',

  'CC-BY-4.0':
    'https://creativecommons.org/licenses/by/4.0/',

  'CC0-1.0':
    'https://creativecommons.org/publicdomain/zero/1.0/',

}

function licenseUrl(license) {
  return LICENSE_URLS[license] || ''
}

function safeUrl(value) {

  try {

    const url = new URL(value)

    return url.protocol === 'https:'
      ? url.href
      : ''

  } catch {

    return ''
  }
}

// =========================================
// PRIJATELJI
// =========================================

const friends = ref({
  friendCount: 0,
  mutualCount: 0,
})

const friendStatus = ref('none')
const friendBusy = ref(false)

async function loadFriends() {

  const username = player.value?.username

  if (!username) return

  try {

    const [counts, status] = await Promise.all([

      friendService.getFriendCounts(username),

      friendService.getFriendStatus(username),

    ])

    friends.value = counts
    friendStatus.value = status || 'none'

  } catch (error) {

    console.warn('[Friends]', error)
  }
}

async function addFriend() {

  if (friendBusy.value) return

  friendBusy.value = true

  try {

    await friendService.sendFriendRequest(
      player.value.username
    )

    await loadFriends()

  } catch (error) {

    console.warn('[Friends]', error)

  } finally {

    friendBusy.value = false
  }
}

async function acceptFriend() {

  if (friendBusy.value) return

  friendBusy.value = true

  try {

    await friendService.sendFriendRequest(
      player.value.username
    )

    await loadFriends()

  } catch (error) {

    console.warn('[Friends]', error)

  } finally {

    friendBusy.value = false
  }
}

async function removeFriend() {

  if (friendBusy.value) return

  friendBusy.value = true

  try {

    await friendService.removeFriend(
      player.value.username
    )

    await loadFriends()

  } catch (error) {

    console.warn('[Friends]', error)

  } finally {

    friendBusy.value = false
  }
}

watch(

  () => player.value?.username,

  () => {

    void loadFriends()
  },

  { immediate: true }
)

const playerTitle = computed(() =>

  getPlayerTitle(
    player.value?.level
  )

)

const progressPercent = computed(() => {

  const value = Number(
    player.value?.progressPercent
  ) || 0

  return Math.min(
    100,
    Math.max(0, Math.round(value))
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
// JAVNA STATISTIKA
// =========================================

const statisticItems = computed(() => {

  const s = player.value?.statistics

  if (!s) return []

  const hasGames = Number(s.gamesPlayed) > 0

  return [

    {
      label: 'Odigrani izazovi',
      value: formatNumber(s.gamesPlayed),
      icon: 'mdi-gamepad-variant-outline',
    },

    {
      label: 'Točnost odgovora',
      value: hasGames
        ? formatNumber(s.accuracy) + '%'
        : '—',
      icon: 'mdi-target',
    },

    {
      label: 'Najbolji rezultat',
      value: hasGames
        ? formatNumber(s.bestScore)
        : '—',
      icon: 'mdi-trophy-outline',
    },

    {
      label: 'Prosječni rezultat',
      value: hasGames
        ? formatNumber(s.averageScore)
        : '—',
      icon: 'mdi-chart-bar',
    },

    {
      label: 'Izazovi sa 7 točnih',
      value: formatNumber(s.perfectGames),
      icon: 'mdi-star-outline',
    },

    {
      label: 'Savršeni tjedni',
      value: formatNumber(s.perfectWeeks),
      icon: 'mdi-calendar-check-outline',
    },

  ]

})


// =========================================
// DOHVAT JAVNOG PROFILA
// =========================================

async function loadPlayer() {

  const currentRequest = ++requestId

  const username = route.params.username

  player.value = null

  errorMessage.value = ''

  loading.value = true

  try {

    const data =
      await getPublicPlayerProfile(username)

    if (currentRequest !== requestId) {
      return
    }

    if (data) {

      const level = Number(data.level)

      if (

        typeof data.username !== 'string' ||

        !Number.isInteger(level) ||

        level < 1 ||

        !data.statistics

      ) {

        throw new Error(
          'Neispravni podaci javnog profila.'
        )

      }

      player.value = {

        ...data,

        level,

      }

    }

  } catch (error) {

    if (currentRequest !== requestId) {
      return
    }

    console.error(
      '[PUBLIC PLAYER]',
      error
    )

    errorMessage.value =
      'Profil trenutačno nije moguće učitati.'

  } finally {

    if (currentRequest === requestId) {

      loading.value = false

    }

  }

}

// =========================================
// PROMJENA IGRAČA U RUTI
// =========================================

watch(

  () => route.params.username,

  () => {

    void loadPlayer()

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
.public-player-page {
  max-width: 1100px;
  padding: 40px 24px 64px;
  color: #181818;
}

/* NAVIGACIJA */

.back-button {
  margin-bottom: 22px;
  text-transform: none;
  letter-spacing: 0;
  font-weight: 600;
}

/* NASLOV */

.page-heading {
  margin-bottom: 28px;
}

.eyebrow {
  color: #66645d;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}

.page-heading h1 {
  font-size: clamp(36px, 6vw, 56px);
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1.1;
}

/* RASPORED */

.profile-grid {
  display: grid;
  grid-template-columns:
    minmax(0, 1.2fr)
    minmax(0, 1fr);
  align-items: start;
  gap: 24px;
}

.main-column,
.side-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

/* GLAVNA KARTICA */

.player-card {
  background: #181818;
  color: #fffdf6;
  border-radius: 16px;
  overflow: hidden;
}

/* SADRŽAJ PROFILA */

.player-content {
  position: relative;
  padding: 0 28px 28px;
}

/* AVATAR */

.hero-avatar {
  position: relative;
  z-index: 1;

  margin-top: -48px;
  margin-bottom: 18px;
}

/* LICENCE VIZUALA */

.appearance-credits {
  margin-top: 20px;
  font-size: 11px;
  color: #b9b6ac;
}

.appearance-credits summary {
  cursor: pointer;
}

.credit-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  margin-top: 8px;
  padding: 10px;

  background: #252525;
  border-radius: 8px;

  overflow-wrap: anywhere;
}

.credit-item strong {
  color: #fffdf6;
}

.credit-item a {
  color: #facc15;
}

/* KORISNIČKO IME */

.player-heading h2 {
  font-size: clamp(24px, 4vw, 36px);
  font-weight: 700;
  letter-spacing: -0.8px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.player-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.player-title {
  color: #facc15;
  font-size: 14px;
  font-weight: 600;
}

/* LEVEL NAPREDAK */

.progress-section {
  margin-top: 30px;
}

.progress-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  font-size: 12px;
  color: #d4d4d4;

  margin-bottom: 12px;
}

.progress-heading strong {
  color: #facc15;
  font-variant-numeric: tabular-nums;
}

.progress-track {
  height: 12px;
  background: #414141;
  border-radius: 20px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #facc15;
  border-radius: 20px;
  transition: width 700ms ease;
}

.public-profile-label {
  display: flex;
  align-items: center;
  gap: 8px;

  margin-top: 24px;
  padding-top: 18px;

  border-top: 1px solid #383838;

  font-size: 11px;
  color: #bdbdbd;
}

.friend-action {
  margin-top: 14px;
  letter-spacing: 0;
  text-transform: none;
  font-weight: 700;
  border-radius: 9px;
}

.friend-action.v-btn--variant-outlined {
  border-color: #d8d5ca;
  color: #181818;
}

/* KARTICE */

.feature-card {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 22px;
  min-width: 0;
}

.feature-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.feature-heading h2 {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.6px;
}

.feature-heading p {
  color: #66645d;
  font-size: 12px;
  margin-top: 4px;
}

.feature-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;

  background: #facc15;
  color: #181818;
  border-radius: 10px;

  flex-shrink: 0;
}

/* STATISTIKA */

.statistics-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.statistic-tile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;

  min-width: 0;
  padding: 16px;

  background: #f8f6ed;
  border-radius: 10px;
}

.statistic-icon {
  color: #a16207;
}

.statistic-tile strong {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.8px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.statistic-tile span {
  color: #66645d;
  font-size: 11px;
}

/* PRIJATELJI */

.coming-soon {
  display: flex;
  align-items: center;
  gap: 10px;

  background: #f8f6ed;
  border-radius: 8px;

  padding: 14px;

  color: #66645d;
  font-size: 12px;
}

/* POSTIGNUĆA */

.achievement-placeholder {
  display: grid;
  grid-template-columns:
    repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.locked-achievement {
  display: grid;
  place-items: center;

  aspect-ratio: 1;

  background: #edeae0;
  border: 1px solid #d8d5ca;
  border-radius: 10px;

  color: #8a887f;
}

.feature-note {
  color: #66645d;
  font-size: 11px;
  margin-top: 16px;
  line-height: 1.6;
}

/* PRAZNA STANJA */

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;

  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;

  padding: 48px 24px;
  margin: 20px 0;

  text-align: center;
}

.state-card h2 {
  font-size: 24px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
}

.empty-icon {
  display: grid;
  place-items: center;

  width: 80px;
  height: 80px;

  background: #facc15;
  border: 2px solid #181818;
  border-radius: 18px;
}

/* TABLETI */

@media (max-width: 850px) {

  .public-player-page {
    max-width: 620px;
  }

  .profile-grid {
    grid-template-columns: minmax(0, 1fr);
  }

}

/* MOBITELI */

@media (max-width: 600px) {

  .public-player-page {
    padding: 22px 16px 40px;
  }

  .page-heading {
    margin-bottom: 20px;
  }

  .player-content {
    padding: 0 20px 22px;
  }

  .hero-avatar {
    margin-top: -41px;
  }

  .feature-card {
    padding: 16px;
  }

  .statistic-tile {
    padding: 14px;
  }

  .statistic-tile strong {
    font-size: 26px;
  }

  .feature-heading h2 {
    font-size: 19px;
  }

  .achievement-placeholder {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }

}

@media (prefers-reduced-motion: reduce) {

  .progress-fill {
    transition: none;
  }

}
</style>
