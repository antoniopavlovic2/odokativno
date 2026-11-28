
<template>
  <v-container class="weekly-page">

    <!-- NASLOV -->

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / NATJECANJE
      </div>

      <div class="title-row">

        <h1>Rang-lista.</h1>

        <div class="heading-icon">
          <v-icon size="34">
            mdi-trophy-outline
          </v-icon>
        </div>

      </div>

      <p>
        Sedam dana. Sedam izazova.
        Jedan tjedni prvak.
      </p>

    </header>

    <!-- NAVIGACIJA LIGA -->

    <nav
      class="league-tabs"
      aria-label="Natjecateljske lige"
    >

      <v-btn
        :to="{ name: 'leaderboard' }"
        variant="outlined"
        prepend-icon="mdi-calendar-today"
      >
        Dnevna
      </v-btn>

      <v-btn
        :to="{ name: 'weekly-leaderboard' }"
        color="#181818"
        variant="flat"
        class="active-tab"
        prepend-icon="mdi-calendar-week"
        aria-current="page"
      >
        Tjedna
      </v-btn>

      <v-btn
      :to="{
        name: 'weekly-history',
        params: {
          weekStart: '',
        },
      }"
      variant="outlined"
      prepend-icon="mdi-trophy-outline"
    >
      Povijest
    </v-btn>
      <v-btn
        variant="outlined"
        disabled
        prepend-icon="mdi-calendar-month-outline"
      >
        Mjesečna · Uskoro
      </v-btn>

    </nav>

    <!-- UČITAVANJE -->

    <section
      v-if="!authStore.initialized || loading"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="46"
      />

      <h2>Učitavanje tjedne lige...</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="errorMessage"
      class="state-card"
    >

      <v-icon color="error" size="46">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Nešto je pošlo po zlu.</h2>

      <p>{{ errorMessage }}</p>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        @click="loadLeaderboard(0)"
      >
        Pokušaj ponovno
      </v-btn>

    </section>

    <template v-else-if="snapshot">

      <!-- STATUS OSVJEŽAVANJA -->

      <div class="live-status">

        <span
          class="live-indicator"
          :class="{ 'live-error': refreshError }"
        >

          <span class="live-dot" />

          {{
            refreshError
              ? 'OSVJEŽAVANJE NIJE USPJELO'
              : 'UŽIVO'
          }}

        </span>

        <span class="update-label">

          {{
            refreshing
              ? 'Osvježavanje...'
              : 'Zadnje osvježavanje: ' + updatedLabel
          }}

        </span>

      </div>

      <v-alert
        v-if="refreshError"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        {{ refreshError }}
      </v-alert>

      <!-- TJEDNA LIGA I ODBROJAVANJE -->

      <section class="league-card">

        <div class="league-heading">

          <div>

            <div class="league-eyebrow">
              TJEDNA LIGA
            </div>

            <h2>{{ weekLabel }}</h2>

            <p>
              Ponedjeljak – nedjelja
            </p>

          </div>

          <v-icon size="38" color="#facc15">
            mdi-trophy-variant-outline
          </v-icon>

        </div>

        <div class="countdown-heading">

          <v-icon size="18">
            mdi-clock-outline
          </v-icon>

          DO KRAJA TJEDNA

        </div>

        <div class="countdown-grid">

          <div
            v-for="item in countdownItems"
            :key="item.label"
            class="countdown-tile"
          >

            <strong>{{ item.value }}</strong>

            <span>{{ item.label }}</span>

          </div>

        </div>

        <p
          v-if="remainingSeconds === 0"
          class="rollover-message"
        >
          Tjedan je završio. Osvježavamo ligu.
        </p>

        <!-- INFORMACIJE O LIGI -->

        <div class="league-summary">

          <div>

            <span>Igrača</span>

            <strong>
              {{ formatNumber(totalPlayers) }}
            </strong>

          </div>

          <div>

            <span>Objavljeni izazovi</span>

            <strong>
              {{ snapshot.publishedDays }}/7
            </strong>

          </div>

          <div>

            <span>Maksimalno PTS</span>

            <strong class="yellow-text">
              {{ formatNumber(snapshot.maxScore) }}
            </strong>

          </div>

        </div>

      </section>

      <!-- PRAZNA LIGA -->

      <section
        v-if="!snapshot.players.length"
        class="state-card"
      >

        <div class="empty-icon">
          <v-icon size="40">
            mdi-trophy-outline
          </v-icon>
        </div>

        <h2>Budi prvi ovog tjedna!</h2>

        <p>
          Još nema završenih izazova
          u trenutnoj tjednoj ligi.
        </p>

        <div class="state-actions">

          <v-btn
            to="/"
            color="primary"
            elevation="0"
            prepend-icon="mdi-play"
          >
            Dnevni izazov
          </v-btn>

          <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="refreshing"
            @click="refresh"
          >
            Osvježi
          </v-btn>

        </div>

      </section>

      <template v-else>

        <!-- POSTOLJE -->

        <LeaderboardPodium
          :players="topPlayers"
          title="Najbolji ovog tjedna"
        />

        <!-- TABLICA -->

        <div class="results-heading">

          <div>

            <h2>Svi rezultati</h2>

            <p>
              {{ formatNumber(totalPlayers) }}
              igrača u tjednoj ligi
            </p>

          </div>

          <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="refreshing"
            @click="refresh"
          >
            Osvježi
          </v-btn>

        </div>

        <LeaderboardTable
          :players="snapshot.players"
          :my-username="myPlacement?.username || ''"
          weekly
        />

        <!-- PAGINACIJA -->

        <div
          v-if="totalPages > 1"
          class="pagination"
        >

          <v-btn
            icon="mdi-chevron-left"
            variant="outlined"
            aria-label="Prethodna stranica"
            :disabled="page === 0 || busy"
            @click="loadLeaderboard(page - 1)"
          />

          <span>
            Stranica {{ page + 1 }}
            od {{ totalPages }}
          </span>

          <v-btn
            icon="mdi-chevron-right"
            variant="outlined"
            aria-label="Sljedeća stranica"
            :disabled="
              page + 1 >= totalPages || busy
            "
            @click="loadLeaderboard(page + 1)"
          />

        </div>

      </template>

      <!-- VLASTITI PLASMAN -->

      <section
        v-if="myPlacement"
        class="personal-card"
      >

        <div class="personal-main">

          <div class="personal-icon">

            <v-icon size="32">
              mdi-medal-outline
            </v-icon>

          </div>

          <div class="personal-details">

            <div class="eyebrow">
              TVOJ TJEDNI PLASMAN
            </div>

            <PlayerIdentity
              :player="myPlacement"
              :show-avatar="false"
              class="personal-identity"
            />

            <h2>
              {{ myPlacement.placement }}. mjesto
            </h2>

            <p>
              {{ myPlacement.games_played }}/7
              završenih izazova
            </p>

          </div>

        </div>

        <div class="personal-score">

          <strong>
            {{ formatNumber(myPlacement.score) }}
          </strong>

          <span>od 4.900 bodova</span>

        </div>

        <!-- OSOBNI TJEDNI NAPREDAK -->

        <div class="personal-progress">

          <div class="personal-progress-heading">

            <span>Tjedni napredak</span>

            <strong>
              {{ myPlacement.games_played }}/7
            </strong>

          </div>

          <div
            class="personal-track"
            role="progressbar"
            aria-label="Završeni tjedni izazovi"
            aria-valuemin="0"
            aria-valuemax="7"
            :aria-valuenow="myPlacement.games_played"
          >

            <div
              class="personal-fill"
              :style="{
                width:
                  (myPlacement.games_played / 7 * 100) +
                  '%'
              }"
            />

          </div>

          <div
            v-if="Number(myPlacement.games_played) === 7"
            class="perfect-week-label"
          >

            <v-icon size="21">
              mdi-fire
            </v-icon>

            Savršeni tjedan!

          </div>

        </div>

      </section>

      <section
  v-else-if="adminStore.isAdmin"
  class="personal-empty"
>
  <v-icon size="38">
    mdi-shield-account-outline
  </v-icon>

  <div class="empty-details">
    <h3>Administratorski račun.</h3>

    <p>
      Administratorski računi ne sudjeluju
      u službenoj tjednoj konkurenciji
      niti primaju tjedne nagrade.
    </p>
  </div>
</section>

      <!-- REGISTRIRANI IGRAČ BEZ PLASMANA -->

      <section
        v-else-if="isRegistered"
        class="personal-empty"
      >

        <v-icon size="38">
          mdi-account-clock-outline
        </v-icon>

        <div class="empty-details">

          <h3>Još nemaš tjedni plasman.</h3>

          <p>
            Završi dnevni izazov i zauzmi
            svoje mjesto u tjednoj ligi.
          </p>

        </div>

        <v-btn
          to="/"
          color="primary"
          elevation="0"
        >
          Zaigraj
        </v-btn>

      </section>

      <!-- NEPRIJAVLJENI KORISNIK -->

      <section
        v-else
        class="registration-card"
      >

        <div class="registration-icon">

          <v-icon size="32">
            mdi-trophy-outline
          </v-icon>

        </div>

        <div class="empty-details">

          <h2>Postani tjedni prvak.</h2>

          <p>
            Kreiraj račun i natječi se
            s ostalim igračima.
          </p>

          <div class="state-actions mt-4">

            <v-btn
              to="/registracija"
              color="primary"
              elevation="0"
            >
              Registriraj se
            </v-btn>

            <v-btn
              to="/prijava"
              variant="outlined"
            >
              Prijava
            </v-btn>

          </div>

        </div>

      </section>

    </template>

    <!-- PRAVILA NATJECANJA -->

    <section class="rules-card">

      <h2>
        <v-icon size="24">
          mdi-information-outline
        </v-icon>

        Kako funkcionira tjedna liga?
      </h2>

      <p>
        Tjedna liga zbraja bodove iz svih
        završenih dnevnih izazova od ponedjeljka
        do nedjelje. Maksimalno možeš osvojiti
        4.900 bodova.
      </p>

      <p>
        Igrači s jednakim brojem bodova
        dijele isto mjesto. Level, XP i O-Coinsi
        ne utječu na plasman.
      </p>

      <p>
        Novi tjedan počinje ponedjeljkom
        u ponoć prema hrvatskom vremenu.
      </p>

    </section>

    <div class="refresh-info">

      <v-icon size="17">
        mdi-refresh
      </v-icon>

      Rang-lista se osvježava svakih 10 sekundi
      dok je stranica otvorena i vidljiva.

    </div>

    <v-btn
      to="/"
      variant="outlined"
      prepend-icon="mdi-arrow-left"
      class="back-button"
    >
      Povratak na početnu
    </v-btn>

  </v-container>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue'

import { useAuthStore } from '@/stores/authStore'

import {
  getWeeklyLeaderboard,
} from '@/services/leaderboardService'

import LeaderboardPodium
  from '@/components/leaderboard/LeaderboardPodium.vue'

import LeaderboardTable
  from '@/components/leaderboard/LeaderboardTable.vue'

import PlayerIdentity
  from '@/components/players/PlayerIdentity.vue'

import { useAdminStore } from '@/stores/adminStore'

const authStore = useAuthStore()
const adminStore = useAdminStore()

// =========================================
// POSTAVKE
// =========================================

const PAGE_SIZE = 50

const REFRESH_INTERVAL = 10000

// =========================================
// STANJE
// =========================================

const snapshot = ref(null)

const page = ref(0)

const loading = ref(false)

const refreshing = ref(false)

const errorMessage = ref('')

const refreshError = ref('')

const lastUpdated = ref(null)

let requestId = 0

let refreshTimer = null

let clockTimer = null

// =========================================
// KORISNIK
// =========================================

const isRegistered = computed(() =>

  authStore.initialized &&
  authStore.isAuthenticated &&
  !authStore.isRecovery &&
  !authStore.user?.is_anonymous

)

// =========================================
// PODACI RANG-LISTE
// =========================================

const busy = computed(() =>

  loading.value || refreshing.value

)

const totalPlayers = computed(() =>

  Number(snapshot.value?.totalPlayers || 0)

)

const totalPages = computed(() =>

  Math.max(
    1,
    Math.ceil(totalPlayers.value / PAGE_SIZE)
  )

)

const topPlayers = computed(() =>

  page.value === 0

    ? (snapshot.value?.players || []).slice(0, 3)

    : []

)

const myPlacement = computed(() =>

  isRegistered.value

    ? snapshot.value?.myPlacement || null

    : null

)

// =========================================
// FORMATIRANJE
// =========================================

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {

  return numberFormatter.format(value ?? 0)

}

const dateFormatter =
  new Intl.DateTimeFormat('hr-HR', {

    day: 'numeric',

    month: 'long',

    year: 'numeric',

    timeZone: 'Europe/Zagreb',

  })

const weekLabel = computed(() => {

  if (!snapshot.value) return ''

  const start = new Date(
    snapshot.value.weekStart + 'T12:00:00Z'
  )

  const end = new Date(
    snapshot.value.weekEnd + 'T12:00:00Z'
  )

  return dateFormatter.formatRange
    ? dateFormatter.formatRange(start, end)
    : dateFormatter.format(start) +
      ' – ' +
      dateFormatter.format(end)

})

const timeFormatter =
  new Intl.DateTimeFormat('hr-HR', {

    hour: '2-digit',

    minute: '2-digit',

    second: '2-digit',

    hourCycle: 'h23',

    timeZone: 'Europe/Zagreb',

  })

const updatedLabel = computed(() =>

  lastUpdated.value

    ? timeFormatter.format(
        new Date(lastUpdated.value)
      )

    : '—'

)

// =========================================
// SERVERSKI SAT
// =========================================

const clock = ref(null)

const monotonicNow = ref(performance.now())

const remainingSeconds = computed(() => {

  if (!clock.value || !snapshot.value) {
    return 0
  }

  const elapsed = Math.max(
    0,
    monotonicNow.value - clock.value.localMs
  )

  const estimatedServerNow =
    clock.value.serverMs + elapsed

  const remaining =
    Date.parse(snapshot.value.nextWeekAt) -
    estimatedServerNow

  return Math.max(
    0,
    Math.ceil(remaining / 1000)
  )

})

const countdownItems = computed(() => {

  const remaining = remainingSeconds.value

  const days = Math.floor(
    remaining / 86400
  )

  const hours = Math.floor(
    remaining % 86400 / 3600
  )

  const minutes = Math.floor(
    remaining % 3600 / 60
  )

  const seconds = remaining % 60

  return [

    {
      label: 'DANA',
      value: String(days).padStart(2, '0'),
    },

    {
      label: 'SATI',
      value: String(hours).padStart(2, '0'),
    },

    {
      label: 'MIN',
      value: String(minutes).padStart(2, '0'),
    },

    {
      label: 'SEK',
      value: String(seconds).padStart(2, '0'),
    },

  ]

})

// =========================================
// DOHVAT TJEDNE RANG-LISTE
// =========================================

async function loadLeaderboard(
  requestedPage = 0,
  silent = false
) {

  const currentRequest = ++requestId

  const userId = authStore.userId

  const targetPage = Math.max(

    0,

    Math.floor(Number(requestedPage) || 0)

  )

  const silentRefresh =
    silent && Boolean(snapshot.value)

  loading.value = !silentRefresh

  refreshing.value = silentRefresh

  errorMessage.value = ''

  refreshError.value = ''

  const requestStartedAt = performance.now()

  try {

    const data = await getWeeklyLeaderboard(

      PAGE_SIZE,

      targetPage * PAGE_SIZE

    )

    if (

      currentRequest !== requestId ||

      userId !== authStore.userId

    ) {
      return
    }

    if (

      !data ||

      !Array.isArray(data.players) ||

      !data.weekStart ||

      !data.weekEnd ||

      !Number.isFinite(Date.parse(data.serverNow)) ||

      !Number.isFinite(Date.parse(data.nextWeekAt))

    ) {

      throw new Error(
        'Neispravni podaci tjedne lige.'
      )

    }

    const weekChanged =
      snapshot.value?.weekStart !== data.weekStart

    // Ako je započeo novi tjedan ili stranica
    // više ne postoji, vraćamo se na početak.

    if (

      targetPage > 0 &&

      (weekChanged || data.players.length === 0)

    ) {

      return await loadLeaderboard(0)

    }

    const receivedAt = performance.now()

    const halfRoundTrip = Math.max(
      0,
      (receivedAt - requestStartedAt) / 2
    )

    clock.value = {

      serverMs:
        Date.parse(data.serverNow) + halfRoundTrip,

      localMs: receivedAt,

    }

    monotonicNow.value = receivedAt

    snapshot.value = data

    page.value = targetPage

    lastUpdated.value = Date.now()

  } catch (error) {

    if (currentRequest !== requestId) return

    console.error('[WEEKLY LEADERBOARD]', error)

    if (silentRefresh) {

      refreshError.value =

        'Osvježavanje nije uspjelo. ' +
        'Prikazujemo zadnje dostupne rezultate.'

    } else {

      snapshot.value = null

      errorMessage.value =

        'Tjednu ligu nije moguće učitati.'

    }

  } finally {

    if (currentRequest === requestId) {

      loading.value = false

      refreshing.value = false

    }

  }

}

// =========================================
// OSVJEŽAVANJE
// =========================================

async function refresh() {

  if (
    !authStore.initialized ||
    busy.value
  ) {
    return
  }

  await loadLeaderboard(page.value, true)

}

function refreshIfVisible() {

  if (!document.hidden) {

    void refresh()

  }

}

function handleVisibilityChange() {

  if (!document.hidden) {

    monotonicNow.value = performance.now()

    void refresh()

  }

}

// =========================================
// PROMJENA KORISNIKA
// =========================================

watch(

  [

    () => authStore.initialized,

    () => authStore.userId,

    () => authStore.isAuthenticated,

    () => authStore.isRecovery,

    () => authStore.user?.is_anonymous,

  ],

  () => {

    requestId++

    snapshot.value = null

    clock.value = null

    page.value = 0

    lastUpdated.value = null

    loading.value = false

    refreshing.value = false

    errorMessage.value = ''

    refreshError.value = ''

    if (authStore.initialized) {

      void loadLeaderboard(0)

    }

  },

  {
    immediate: true,
  }

)

// =========================================
// POKRETANJE
// =========================================

onMounted(() => {

  clockTimer = window.setInterval(() => {

    if (!document.hidden) {

      monotonicNow.value = performance.now()

    }

  }, 1000)

  refreshTimer = window.setInterval(

    refreshIfVisible,

    REFRESH_INTERVAL

  )

  document.addEventListener(

    'visibilitychange',

    handleVisibilityChange

  )

})

// =========================================
// CLEANUP
// =========================================

onBeforeUnmount(() => {

  requestId++

  window.clearInterval(clockTimer)

  window.clearInterval(refreshTimer)

  document.removeEventListener(

    'visibilitychange',

    handleVisibilityChange

  )

})
</script>

<style scoped>
.weekly-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 24px 64px;
  color: #181818;
}

/* NASLOV */

.page-heading {
  margin-bottom: 28px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  margin-bottom: 8px;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.title-row h1 {
  font-size: clamp(36px, 7vw, 70px);
  font-weight: 700;
  letter-spacing: -3px;
  line-height: 1.1;
}

.heading-icon,
.empty-icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  background: #facc15;
  border: 2px solid #181818;
  border-radius: 14px;
  flex-shrink: 0;
}

.page-heading p {
  margin-top: 10px;
  color: #66645d;
  font-size: 16px;
}

/* LIGE */

.league-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}

.active-tab {
  color: #facc15 !important;
}

/* STATUS */

.live-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.live-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #dcfce7;
  color: #15803d;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #16a34a;
  animation: pulse 2s infinite;
}

.live-error {
  background: #fee2e2;
  color: #991b1b;
}

.live-error .live-dot {
  background: #dc2626;
  animation: none;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 #16a34a55;
  }

  60% {
    box-shadow: 0 0 0 6px #16a34a00;
  }
}

.update-label {
  color: #66645d;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

/* GLAVNA KARTICA */

.league-card {
  background: #181818;
  color: #fffdf6;
  border-radius: 16px;
  padding: 28px;
}

.league-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.league-eyebrow {
  font-size: 11px;
  font-weight: 700;
  color: #facc15;
  letter-spacing: 2px;
  margin-bottom: 10px;
}

.league-heading h2 {
  font-size: clamp(24px, 4vw, 36px);
  font-weight: 700;
  letter-spacing: -0.8px;
  line-height: 1.3;
}

.league-heading p {
  margin-top: 6px;
  color: #bdbdbd;
  font-size: 12px;
}

/* ODBROJAVANJE */

.countdown-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #bdbdbd;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.2px;
  margin: 28px 0 12px;
}

.countdown-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.countdown-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  background: #303030;
  border: 1px solid #414141;
  border-radius: 12px;
  padding: 16px 8px;
}

.countdown-tile strong {
  color: #facc15;
  font-size: clamp(26px, 5vw, 46px);
  line-height: 1.1;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.countdown-tile span {
  color: #bdbdbd;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
}

.rollover-message {
  color: #facc15;
  font-size: 12px;
  text-align: center;
  margin-top: 16px;
}

/* SAŽETAK LIGE */

.league-summary {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid #414141;
}

.league-summary > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.league-summary span {
  color: #bdbdbd;
  font-size: 11px;
}

.league-summary strong {
  font-size: 28px;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.yellow-text {
  color: #facc15;
}

/* TABLICA */

.results-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 32px 0 16px;
}

.results-heading h2 {
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.6px;
}

.results-heading p {
  color: #66645d;
  font-size: 13px;
  margin-top: 4px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  font-size: 13px;
  margin-top: 24px;
}

/* OSOBNI PLASMAN */

.personal-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 20px;
  padding: 24px;
  margin-top: 32px;
  background: #facc15;
  border: 2px solid #181818;
  border-radius: 16px;
}

.personal-main {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.personal-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  background: #181818;
  color: #facc15;
  border-radius: 12px;
  flex-shrink: 0;
}

.personal-details {
  min-width: 0;
}

.personal-identity {
  margin: 10px 0;
}

.personal-card h2 {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.8px;
}

.personal-card p {
  font-size: 13px;
  margin-top: 5px;
}

.personal-score {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.personal-score strong {
  font-size: 44px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.personal-score span {
  font-size: 12px;
}

.personal-progress {
  grid-column: 1 / -1;
  padding-top: 18px;
  border-top: 1px solid #18181833;
}

.personal-progress-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
}

.personal-track {
  height: 10px;
  background: #18181822;
  border-radius: 20px;
  overflow: hidden;
}

.personal-fill {
  height: 100%;
  background: #181818;
  border-radius: 20px;
  transition: width 500ms ease;
}

.perfect-week-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  margin-top: 14px;
}

/* PRAZNA STANJA */

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  text-align: center;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 42px 24px;
  margin: 24px 0;
}

.state-card h2 {
  font-size: 25px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
  max-width: 400px;
  line-height: 1.6;
}

.state-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.state-card .state-actions {
  justify-content: center;
}

.personal-empty,
.registration-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 28px;
  padding: 24px;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  background: #fffdf6;
}

.registration-card {
  align-items: flex-start;
  border: 2px solid #181818;
}

.registration-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border-radius: 12px;
  background: #facc15;
  flex-shrink: 0;
}

.empty-details {
  flex: 1;
  min-width: 0;
}

.empty-details h2,
.empty-details h3 {
  font-size: 21px;
  font-weight: 700;
}

.empty-details p {
  margin-top: 7px;
  font-size: 13px;
  color: #66645d;
  line-height: 1.6;
}

/* PRAVILA */

.rules-card {
  margin-top: 32px;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 24px;
}

.rules-card h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 12px;
}

.rules-card p {
  color: #66645d;
  font-size: 13px;
  line-height: 1.7;
  margin-top: 10px;
}

.refresh-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
  text-align: center;
  color: #66645d;
  font-size: 12px;
}

.refresh-info .v-icon {
  flex-shrink: 0;
}

.back-button {
  margin-top: 24px;
}

.weekly-page .v-btn {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 600;
  border-radius: 8px;
}

/* MOBITELI */

@media (max-width: 600px) {

  .weekly-page {
    padding: 24px 16px 40px;
  }

  .title-row h1 {
    letter-spacing: -2px;
  }

  .heading-icon {
    width: 48px;
    height: 48px;
  }

  .page-heading p {
    font-size: 14px;
  }

  .league-tabs {
    gap: 6px;
  }

  .league-tabs .v-btn {
    font-size: 12px;
    padding: 0 10px;
  }

  .league-card {
    padding: 18px 16px;
  }

  .league-heading h2 {
    font-size: 24px;
  }

  .countdown-grid {
    gap: 6px;
  }

  .countdown-tile {
    padding: 12px 4px;
    border-radius: 8px;
  }

  .countdown-tile span {
    font-size: 9px;
  }

  .league-summary {
    gap: 10px;
  }

  .league-summary strong {
    font-size: 22px;
  }

  .league-summary span {
    font-size: 10px;
  }

  .results-heading h2 {
    font-size: 21px;
  }

  .personal-card {
    padding: 16px;
    gap: 12px;
  }

  .personal-icon {
    display: none;
  }

  .personal-card h2 {
    font-size: 23px;
  }

  .personal-card .eyebrow {
    font-size: 9px;
    letter-spacing: 0.6px;
  }

  .personal-score strong {
    font-size: 30px;
  }

  .personal-score span {
    font-size: 10px;
  }

  .personal-empty,
  .registration-card {
    align-items: flex-start;
    flex-direction: column;
    padding: 18px;
  }

  .rules-card {
    padding: 18px;
  }

  .rules-card h2 {
    font-size: 18px;
  }

}

@media (prefers-reduced-motion: reduce) {

  .live-dot {
    animation: none;
  }

  .personal-fill {
    transition: none;
  }

}
</style>
