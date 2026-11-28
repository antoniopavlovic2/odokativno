
<template>
  <v-container class="history-page">

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / DVORANA SLAVNIH
      </div>

      <div class="title-row">

        <h1>
          {{ selectedWeek
            ? 'Konačni rezultati.'
            : 'Dvorana slavnih.' }}
        </h1>

        <div class="heading-icon">
          <v-icon size="34">
            mdi-trophy-outline
          </v-icon>
        </div>

      </div>

      <p>
        Najbolji od najboljih. Tjedan po tjedan.
      </p>

    </header>

    <!-- NAVIGACIJA -->

    <nav
      class="history-nav"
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
        variant="outlined"
        prepend-icon="mdi-calendar-week"
      >
        Tjedna
      </v-btn>

      <v-btn
        :to="archiveRoute"
        color="#181818"
        variant="flat"
        prepend-icon="mdi-trophy-outline"
        class="active-tab"
      >
        Povijest
      </v-btn>

    </nav>

    <v-btn
      v-if="selectedWeek"
      :to="archiveRoute"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
    >
      Sve završene lige
    </v-btn>

    <!-- UČITAVANJE -->

    <section
      v-if="loading || !authStore.initialized"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Učitavanje povijesti...</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="errorMessage"
      class="state-card"
    >

      <v-icon color="error" size="44">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Nešto je pošlo po zlu.</h2>

      <p>{{ errorMessage }}</p>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        @click="loadHistory(page)"
      >
        Pokušaj ponovno
      </v-btn>

    </section>

    <!-- ARHIVA LIGA -->

    <template v-else-if="!selectedWeek">

      <section
        v-if="!weeks.length"
        class="state-card empty-history"
      >

        <div class="empty-icon">
          <v-icon size="42">
            mdi-trophy-outline
          </v-icon>
        </div>

        <h2>Povijest tek počinje.</h2>

        <p>
          Ovdje će biti zapisani najbolji igrači
          svakog završenog tjedna.
          Prvo mjesto još čeka svojeg prvaka.
        </p>

        <v-btn
          :to="{ name: 'weekly-leaderboard' }"
          color="primary"
          elevation="0"
          append-icon="mdi-arrow-right"
        >
          Trenutna tjedna liga
        </v-btn>

      </section>

      <template v-else>

        <div class="section-heading">

          <div>

            <h2>Završene lige.</h2>

            <p>
              {{ formatNumber(totalItems) }}
              arhiviranih tjedana
            </p>

          </div>

          <v-btn
            icon="mdi-refresh"
            variant="outlined"
            aria-label="Osvježi arhivu"
            @click="loadHistory(page)"
          />

        </div>

        <section
          v-for="(week, index) in weeks"
          :key="week.weekStart"
          class="archive-card"
          :class="{
            'latest-card': page === 0 && index === 0
          }"
        >

          <div class="archive-header">

            <div>

              <div class="archive-label">

                {{
                  page === 0 && index === 0
                    ? 'POSLJEDNJA ZAVRŠENA LIGA'
                    : 'TJEDNA LIGA'
                }}

              </div>

              <h3>
                {{
                  formatWeek(
                    week.weekStart,
                    week.weekEnd
                  )
                }}
              </h3>

            </div>

            <v-icon size="28">
              mdi-check-circle-outline
            </v-icon>

          </div>

          <!-- POBJEDNICI -->

          <div class="winner-heading">

            <v-icon size="21" color="#ca8a04">
              mdi-crown
            </v-icon>

            {{
              !week.rewardsEnabled
                ? 'Najbolji plasman'
                : week.winnerCount > 1
                  ? 'Tjedni prvaci'
                  : 'Tjedni prvak'
            }}

          </div>

          <div
            v-for="winner in week.winners"
            :key="winner.username"
            class="winner-row"
          >

            <PlayerIdentity
              :player="winner"
            />

            <div class="winner-score">

              <strong>
                {{ formatNumber(winner.score) }}
              </strong>

              <span>PTS</span>

            </div>

          </div>

          <p
            v-if="week.winnerCount > week.winners.length"
            class="archive-note"
          >
            Još
            {{ week.winnerCount - week.winners.length }}
            igrača dijeli prvo mjesto.
          </p>

          <p
            v-if="!week.winners.length"
            class="archive-note"
          >
            Nema dostupnog prvoplasiranog profila.
          </p>

          <div class="archive-footer">

            <div class="archive-meta">

              <span>
                <v-icon size="16">
                  mdi-account-group-outline
                </v-icon>

                {{ formatNumber(week.totalPlayers) }}
                igrača
              </span>

              <span>
                {{ week.publishedDays }}/7 izazova
              </span>

              <span v-if="!week.rewardsEnabled">
                Bez službenih nagrada
              </span>

            </div>

            <v-btn
              :to="{
                name: 'weekly-history',
                params: {
                  weekStart: week.weekStart
                }
              }"
              color="#facc15"
              elevation="0"
              append-icon="mdi-arrow-right"
            >
              Rezultati
            </v-btn>

          </div>

        </section>

      </template>

    </template>

    <!-- NEPOSTOJEĆA LIGA -->

    <section
      v-else-if="!league"
      class="state-card"
    >

      <v-icon size="46">
        mdi-calendar-remove-outline
      </v-icon>

      <h2>Liga nije pronađena.</h2>

      <p>
        Ovaj tjedan još nije arhiviran
        ili nije dostupan.
      </p>

      <v-btn
        :to="archiveRoute"
        color="primary"
        elevation="0"
      >
        Povratak u arhivu
      </v-btn>

    </section>

    <!-- DETALJI ZAVRŠENE LIGE -->

    <template v-else>

      <section class="league-summary">

        <div class="eyebrow">
          KONAČNI POREDAK
        </div>

        <h2>
          {{
            formatWeek(
              league.weekStart,
              league.weekEnd
            )
          }}
        </h2>

        <div class="summary-grid">

          <div>

            <span>Sudionika</span>

            <strong>
              {{ formatNumber(league.totalPlayers) }}
            </strong>

          </div>

          <div>

            <span>Objavljeni izazovi</span>

            <strong>
              {{ league.publishedDays }}/7
            </strong>

          </div>

          <div>

            <span>Maksimalno PTS</span>

            <strong>
              {{ formatNumber(league.maxScore) }}
            </strong>

          </div>

        </div>

      </section>

      <v-alert
        v-if="!league.rewardsEnabled"
        type="info"
        variant="tonal"
        class="mt-4"
      >
        Tjedan nije imao svih sedam objavljenih
        izazova. Rezultati su spremljeni,
        ali službene nagrade nisu dodijeljene.
      </v-alert>

      <p
        v-if="
          Number(league.visiblePlayers) <
          Number(league.totalPlayers)
        "
        class="history-note"
      >
        Neki računi više nisu dostupni.
        Njihovi plasmani nisu dodijeljeni drugim igračima.
      </p>

      <LeaderboardPodium
        :players="topPlayers"
        title="Najbolji plasmani"
      />

      <div
        v-if="league.players.length"
        class="section-heading"
      >

        <h2>Svi rezultati.</h2>

        <span class="final-label">
          ZAVRŠENO
        </span>

      </div>

      <LeaderboardTable
        v-if="league.players.length"
        :players="league.players"
        :my-username="myPlacement?.username || ''"
        weekly
      />

      <section v-else class="state-card">

        <h2>Nema dostupnih rezultata.</h2>

        <p>
          U ovom tjednu nema dostupnih
          profila sudionika.
        </p>

      </section>

      <!-- OSOBNI POVIJESNI PLASMAN -->

      <section
        v-if="myPlacement"
        class="personal-card"
      >

        <div class="eyebrow">
          TVOJ KONAČNI PLASMAN
        </div>

        <PlayerIdentity
          :player="myPlacement"
          :show-avatar="false"
        />

        <div class="personal-result">

          <div>

            <h2>
              {{ myPlacement.placement }}. mjesto
            </h2>

            <p>
              {{ myPlacement.games_played }}/7
              završenih izazova
            </p>

          </div>

          <strong>
            {{ formatNumber(myPlacement.score) }}
            PTS
          </strong>

        </div>

        <div
          v-if="myPlacement.perfectWeek"
          class="perfect-week"
        >

          <v-icon size="20">
            mdi-fire
          </v-icon>

          Savršeni tjedan

        </div>

        <div class="personal-rewards">

          <div>

            <v-icon size="26">
              mdi-lightning-bolt
            </v-icon>

            <strong>
              +{{ formatNumber(myPlacement.xpAwarded) }}
            </strong>

            <span>XP</span>

          </div>

          <div>

            <v-icon size="26">
              mdi-circle-multiple-outline
            </v-icon>

            <strong>
              +{{ formatNumber(myPlacement.totalCoins) }}
            </strong>

            <span>O-Coins</span>

          </div>

        </div>

        <p
          v-if="myPlacement.levelUpCoins > 0"
          class="bonus-note"
        >
          Uključeno +{{ myPlacement.levelUpCoins }}
          O-Coinsa za nove levele.
        </p>

      </section>

    </template>

    <!-- PAGINACIJA -->

    <div
      v-if="!loading && !errorMessage && totalPages > 1"
      class="pagination"
    >

      <v-btn
        icon="mdi-chevron-left"
        variant="outlined"
        aria-label="Prethodna stranica"
        :disabled="page === 0"
        @click="loadHistory(page - 1)"
      />

      <span>
        Stranica {{ page + 1 }} od {{ totalPages }}
      </span>

      <v-btn
        icon="mdi-chevron-right"
        variant="outlined"
        aria-label="Sljedeća stranica"
        :disabled="page + 1 >= totalPages"
        @click="loadHistory(page + 1)"
      />

    </div>

    <div class="history-note">

      <v-icon size="18">
        mdi-information-outline
      </v-icon>

      Konačni plasmani i bodovi su arhivirani.
      Leveli prikazuju trenutačni napredak igrača.

    </div>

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

import { useAuthStore }
  from '@/stores/authStore'

import {
  getWeeklyLeagueHistory,
  getWeeklyLeagueResult,
} from '@/services/weeklyHistoryService'

import PlayerIdentity
  from '@/components/players/PlayerIdentity.vue'

import LeaderboardPodium
  from '@/components/leaderboard/LeaderboardPodium.vue'

import LeaderboardTable
  from '@/components/leaderboard/LeaderboardTable.vue'

const route = useRoute()

const authStore = useAuthStore()

const HISTORY_PAGE_SIZE = 10

const RESULT_PAGE_SIZE = 50

const archiveRoute = {
  name: 'weekly-history',
  params: {
    weekStart: '',
  },
}

// STANJE

const weeks = ref([])

const league = ref(null)

const page = ref(0)

const totalItems = ref(0)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

const selectedWeek = computed(() =>
  route.params.weekStart || ''
)

const pageSize = computed(() =>
  selectedWeek.value
    ? RESULT_PAGE_SIZE
    : HISTORY_PAGE_SIZE
)

const totalPages = computed(() =>

  Math.max(
    1,
    Math.ceil(totalItems.value / pageSize.value)
  )

)

const topPlayers = computed(() => {

  if (page.value !== 0) return []

  return (league.value?.players || [])

    .filter(player =>
      Number(player.placement) <= 3
    )

    .slice(0, 3)

})

const myPlacement = computed(() => {

  if (
    !authStore.initialized ||
    !authStore.isAuthenticated ||
    authStore.isRecovery ||
    authStore.user?.is_anonymous
  ) {
    return null
  }

  return league.value?.myPlacement || null

})

// FORMATIRANJE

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

function formatWeek(start, end) {

  const startDate =
    new Date(start + 'T12:00:00Z')

  const endDate =
    new Date(end + 'T12:00:00Z')

  return dateFormatter.formatRange

    ? dateFormatter.formatRange(
        startDate, endDate
      )

    : dateFormatter.format(startDate) +
      ' – ' +
      dateFormatter.format(endDate)

}

function isValidDate(value) {

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date = new Date(
    value + 'T12:00:00Z'
  )

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )

}

// DOHVAT PODATAKA

async function loadHistory(requestedPage = 0) {

  const request = ++requestId

  const userId = authStore.userId

  const week = selectedWeek.value

  const limit = pageSize.value

  const targetPage = Math.max(
    0,
    Math.floor(Number(requestedPage) || 0)
  )

  loading.value = true

  errorMessage.value = ''

  try {

    if (week && !isValidDate(week)) {

      league.value = null
      totalItems.value = 0
      page.value = 0

      return

    }

    const data = week

      ? await getWeeklyLeagueResult(
          week,
          limit,
          targetPage * limit
        )

      : await getWeeklyLeagueHistory(
          limit,
          targetPage * limit
        )

    if (
      request !== requestId ||
      userId !== authStore.userId ||
      week !== selectedWeek.value
    ) {
      return
    }

    if (week && !data) {

      league.value = null
      totalItems.value = 0
      page.value = 0

      return

    }

    const items = week
      ? data?.players
      : data?.weeks

    if (!Array.isArray(items)) {
      throw new Error(
        'Neispravni podaci arhive.'
      )
    }

    if (
      targetPage > 0 &&
      items.length === 0
    ) {

      return await loadHistory(0)

    }

    if (week) {

      league.value = data

      totalItems.value =
        Number(data.visiblePlayers || 0)

    } else {

      weeks.value = items

      totalItems.value =
        Number(data.totalWeeks || 0)

    }

    page.value = targetPage

  } catch (error) {

    if (request !== requestId) return

    console.error(
      '[WEEKLY HISTORY]',
      error
    )

    errorMessage.value =
      'Povijest liga trenutačno nije dostupna.'

  } finally {

    if (request === requestId) {
      loading.value = false
    }

  }

}

// PROMJENA TJEDNA ILI KORISNIKA

watch(

  [
    selectedWeek,
    () => authStore.initialized,
    () => authStore.userId,
    () => authStore.isAuthenticated,
    () => authStore.isRecovery,
    () => authStore.user?.is_anonymous,
  ],

  () => {

    requestId++

    weeks.value = []

    league.value = null

    page.value = 0

    totalItems.value = 0

    errorMessage.value = ''

    loading.value = false

    if (authStore.initialized) {

      void loadHistory(0)

    }

  },

  {
    immediate: true,
    flush: 'sync',
  }

)

onBeforeUnmount(() => {
  requestId++
})
</script>

<style scoped>
.history-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 48px 24px 64px;
  color: #181818;
}

.page-heading {
  margin-bottom: 26px;
}

.eyebrow,
.archive-label {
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
  font-size: clamp(34px, 6vw, 62px);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -2.5px;
}

.heading-icon,
.empty-icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border: 2px solid #181818;
  border-radius: 14px;
  background: #facc15;
  flex-shrink: 0;
}

.page-heading p {
  color: #66645d;
  margin-top: 12px;
}

.history-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}

.history-page .v-btn {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 600;
  border-radius: 8px;
}

.active-tab {
  color: #facc15 !important;
}

/* NASLOVI SEKCIJA */

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin: 28px 0 16px;
}

.section-heading h2 {
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.7px;
}

.section-heading p {
  color: #66645d;
  font-size: 13px;
  margin-top: 4px;
}

/* ARHIVIRANE LIGE */

.archive-card {
  padding: 22px;
  margin-bottom: 16px;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
}

.latest-card {
  background: #181818;
  color: #fffdf6;
  border-color: #181818;
}

.archive-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.archive-label {
  color: #66645d;
}

.latest-card .archive-label {
  color: #facc15;
}

.archive-header h3 {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.archive-header > .v-icon {
  color: #15803d;
}

.latest-card .archive-header > .v-icon {
  color: #86efac;
}

.winner-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 22px 0 12px;
  font-size: 12px;
  font-weight: 700;
}

.winner-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: #f8f6ed;
  color: #181818;
  border-radius: 10px;
  margin-bottom: 8px;
}

.latest-card .winner-row {
  background: #fffdf6;
}

.winner-score {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}

.winner-score strong {
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.winner-score span {
  color: #66645d;
  font-size: 10px;
}

.archive-note {
  font-size: 12px;
  margin: 12px 0;
  opacity: 0.8;
}

.archive-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #d8d5ca;
}

.latest-card .archive-footer {
  border-color: #414141;
}

.archive-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 15px;
  font-size: 12px;
}

.archive-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

/* DETALJI LIGE */

.league-summary {
  background: #181818;
  color: #fffdf6;
  border-radius: 16px;
  padding: 26px;
}

.league-summary .eyebrow {
  color: #facc15;
}

.league-summary h2 {
  font-size: clamp(24px, 4vw, 34px);
  font-weight: 700;
}

.summary-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #414141;
}

.summary-grid > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.summary-grid span {
  font-size: 12px;
  color: #bdbdbd;
}

.summary-grid strong {
  font-size: 28px;
  color: #facc15;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.final-label {
  font-size: 10px;
  font-weight: 700;
  color: #15803d;
}

/* OSOBNI PLASMAN */

.personal-card {
  background: #facc15;
  border: 2px solid #181818;
  border-radius: 16px;
  padding: 24px;
  margin-top: 28px;
}

.personal-card .eyebrow {
  margin-bottom: 14px;
}

.personal-result {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 18px 0;
}

.personal-result h2,
.personal-result > strong {
  font-size: 29px;
  font-weight: 700;
}

.personal-result p {
  font-size: 13px;
}

.perfect-week {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 18px;
}

.personal-rewards {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.personal-rewards > div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 18px 8px;
  border-radius: 10px;
  background: #181818;
  color: #facc15;
}

.personal-rewards strong {
  font-size: 28px;
  font-weight: 700;
}

.personal-rewards span {
  font-size: 12px;
  color: #fffdf6;
}

.bonus-note {
  margin-top: 14px;
  font-size: 12px;
}

/* PRAZNA STANJA */

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 18px;
  padding: 44px 24px;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  margin: 24px 0;
}

.state-card h2 {
  font-size: 25px;
  font-weight: 700;
}

.state-card p {
  max-width: 420px;
  font-size: 14px;
  color: #66645d;
  line-height: 1.7;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  font-size: 13px;
  margin: 24px 0;
}

.history-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: #66645d;
  font-size: 12px;
  line-height: 1.6;
  margin-top: 24px;
}

.history-note .v-icon {
  flex-shrink: 0;
}

/* MOBITELI */

@media (max-width: 600px) {

  .history-page {
    padding: 24px 16px 40px;
  }

  .title-row h1 {
    letter-spacing: -1.6px;
  }

  .heading-icon {
    width: 48px;
    height: 48px;
  }

  .history-nav {
    gap: 6px;
  }

  .history-nav .v-btn {
    padding: 0 10px;
    font-size: 12px;
  }

  .archive-card,
  .league-summary,
  .personal-card {
    padding: 18px;
  }

  .archive-header h3 {
    font-size: 19px;
  }

  .winner-row {
    padding: 10px;
  }

  .winner-score strong {
    font-size: 20px;
  }

  .summary-grid {
    gap: 8px;
  }

  .summary-grid strong {
    font-size: 22px;
  }

  .summary-grid span {
    font-size: 10px;
  }

  .personal-result h2,
  .personal-result > strong {
    font-size: 23px;
  }

  .state-card {
    padding: 32px 18px;
  }

}
</style>
