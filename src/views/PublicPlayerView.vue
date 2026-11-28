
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

            <div
              class="player-banner"
              aria-hidden="true"
            >

              <span class="banner-decoration">
                ?
              </span>

              <span class="banner-brand">
                ODOKATIVNO.
              </span>

            </div>

            <!-- IDENTITET -->

            <div class="player-content">

              <div class="player-avatar">
                {{ playerInitial }}
              </div>

              <div class="player-heading">

                <h2>
                  {{ player.username }}
                </h2>

                <div class="player-meta">

                  <LevelBadge
                    :level="player.level"
                  />

                  <span class="player-title">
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

          <PlayerLeagueMedals
            :username="player.username"
            />

          <!-- POSTIGNUĆA -->

          <section class="feature-card">

            <div class="feature-heading">

              <div class="feature-icon">

                <v-icon size="24">
                  mdi-trophy-outline
                </v-icon>

              </div>

              <div>

                <h2>Postignuća.</h2>

                <p>
                  Posebne medalje i priznanja.
                </p>

              </div>

            </div>

            <div class="achievement-placeholder">

              <div
                v-for="icon in achievementIcons"
                :key="icon"
                class="locked-achievement"
                aria-hidden="true"
              >

                <v-icon size="26">
                  {{ icon }}
                </v-icon>

              </div>

            </div>

            <p class="feature-note">

              Sustav postignuća stiže uskoro.

            </p>

          </section>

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


const route = useRoute()

// =========================================
// STANJE
// =========================================

const player = ref(null)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

// =========================================
// IDENTITET IGRAČA
// =========================================

const playerInitial = computed(() =>

  Array.from(
    player.value?.username || '?'
  )[0].toUpperCase()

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
// BUDUĆA POSTIGNUĆA
// =========================================

const achievementIcons = [

  'mdi-trophy-outline',
  'mdi-medal-outline',
  'mdi-fire',
  'mdi-star-outline',
  'mdi-target',
  'mdi-crown-outline',

]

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

/* BANNER */

.player-banner {
  position: relative;
  height: 158px;
  overflow: hidden;

  background: repeating-linear-gradient(
    -45deg,
    #242424,
    #242424 24px,
    #2c2a21 24px,
    #2c2a21 42px
  );
}

.banner-decoration {
  position: absolute;
  right: 24px;
  bottom: -68px;
  font-size: 240px;
  font-weight: 700;
  color: rgba(250, 204, 21, 0.15);
  line-height: 1;
}

.banner-brand {
  position: absolute;
  top: 24px;
  left: 24px;
  font-size: 12px;
  font-weight: 700;
  color: #facc15;
  letter-spacing: 2px;
}

/* SADRŽAJ PROFILA */

.player-content {
  position: relative;
  padding: 0 28px 28px;
}

/* AVATAR */

.player-avatar {
  position: relative;

  display: grid;
  place-items: center;

  width: 96px;
  height: 96px;

  background: #facc15;
  color: #181818;

  border: 5px solid #181818;
  border-radius: 50%;

  font-size: 42px;
  font-weight: 700;

  margin-top: -48px;
  margin-bottom: 18px;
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

  .player-banner {
    height: 120px;
  }

  .player-content {
    padding: 0 20px 22px;
  }

  .player-avatar {
    width: 82px;
    height: 82px;
    margin-top: -41px;
    font-size: 36px;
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
