
<template>
  <v-container class="achievements-page">

    <!-- ZAGLAVLJE -->

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / KOLEKCIJA
      </div>

      <div class="title-row">

        <h1>Postignuća.</h1>

        <div class="heading-icon">
          <v-icon size="32">
            mdi-medal-outline
          </v-icon>
        </div>

      </div>

      <p>Svaki uspjeh vrijedi nešto.</p>

    </header>

    <!-- AUTENTIFIKACIJA -->

    <section
      v-if="!authStore.initialized"
      class="state-card"
    >
      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />
      <h2>Učitavanje...</h2>
    </section>

    <section
      v-else-if="!canAccess"
      class="state-card"
    >

      <v-icon size="45">
        mdi-lock-outline
      </v-icon>

      <h2>Tvoja kolekcija čeka.</h2>

      <p>
        Prijavi se kako bi skupljao postignuća
        i osvajao dodatne nagrade.
      </p>

      <div class="actions">

        <v-btn
          v-if="authStore.isRecovery"
          to="/nova-lozinka"
          color="primary"
          elevation="0"
        >
          Postavi novu lozinku
        </v-btn>

        <template v-else>

          <v-btn
            to="/prijava"
            color="primary"
            elevation="0"
          >
            Prijava
          </v-btn>

          <v-btn
            to="/registracija"
            variant="outlined"
          >
            Registracija
          </v-btn>

        </template>

      </div>

    </section>

    <!-- UČITAVANJE -->

    <section
      v-else-if="loading && !collection"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Učitavanje kolekcije...</h2>

      <p>Provjeravamo tvoj napredak.</p>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="errorMessage && !collection"
      class="state-card"
    >

      <v-icon size="42" color="error">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Kolekcija nije dostupna.</h2>

      <p>{{ errorMessage }}</p>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        @click="loadCollection"
      >
        Pokušaj ponovno
      </v-btn>

    </section>

    <!-- NEMA KREIRANOG PROFILA -->

    <section
      v-else-if="!collection"
      class="state-card"
    >

      <v-icon size="44">
        mdi-account-outline
      </v-icon>

      <h2>Dovrši svoj profil.</h2>

      <p>
        Odaberi korisničko ime kako bi
        započeo kolekciju postignuća.
      </p>

      <v-btn
        :to="{ name: 'profile' }"
        color="primary"
        elevation="0"
      >
        Moj profil
      </v-btn>

    </section>

    <!-- KOLEKCIJA -->

    <template v-else>

      <v-alert
        v-if="errorMessage"
        type="warning"
        variant="tonal"
        class="mb-4"
      >
        {{ errorMessage }}
      </v-alert>

      <v-alert
        v-if="newlyUnlocked > 0"
        type="success"
        variant="tonal"
        class="mb-4"
      >
        Broj novih postignuća: {{ newlyUnlocked }}.
        XP i O-Coinsi dodani su tvojem računu.
      </v-alert>

      <!-- SAŽETAK -->

      <section class="collection-summary">

        <div class="summary-top">

          <div>

            <div class="summary-eyebrow">
              TVOJA KOLEKCIJA
            </div>

            <div class="summary-count">

              {{ collection.totalUnlocked }}

              <span>
                / {{ collection.totalAchievements }}
              </span>

            </div>

            <p>Otključanih postignuća</p>

          </div>

          <div class="collection-ring">

            <svg viewBox="0 0 100 100">

              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="#414141"
                stroke-width="8"
              />

              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="#facc15"
                stroke-width="8"
                stroke-linecap="round"
                :stroke-dasharray="
                  (collectionPercent / 100 * 257.61)
                  + ' 257.61'
                "
                transform="rotate(-90 50 50)"
              />

            </svg>

            <strong>{{ collectionPercent }}%</strong>

          </div>

        </div>

        <div
          class="summary-track"
          role="progressbar"
          aria-label="Napredak cijele kolekcije"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="collectionPercent"
        >

          <div
            class="summary-fill"
            :style="{
              width: collectionPercent + '%'
            }"
          />

        </div>

        <!-- BROJ OSVOJENIH RIJETKOSTI -->

        <div class="rarity-summary">

          <div
            v-for="item in raritySummary"
            :key="item.key"
            class="rarity-counter"
          >

            <v-icon
              size="22"
              :color="item.color"
            >
              mdi-shield-star-outline
            </v-icon>

            <strong>{{ item.count }}</strong>

            <span>{{ item.label }}</span>

          </div>

        </div>

      </section>

      <!-- FILTERI -->

      <section class="filter-card">

        <div class="filter-heading">

          <h2>Kolekcija.</h2>

          <v-btn
            variant="outlined"
            prepend-icon="mdi-refresh"
            :loading="loading"
            :disabled="loading"
            @click="loadCollection"
          >
            Osvježi
          </v-btn>

        </div>

        <div
          class="status-filters"
          role="group"
          aria-label="Status postignuća"
        >

          <button
            v-for="item in statusOptions"
            :key="item.value"
            type="button"
            class="status-button"
            :class="{
              'status-active': status === item.value
            }"
            :aria-pressed="status === item.value"
            @click="status = item.value"
          >

            {{ item.label }}

          </button>

        </div>

        <div class="select-filters">

          <v-select
            v-model="category"
            :items="categoryOptions"
            item-title="title"
            item-value="value"
            label="Kategorija"
            variant="outlined"
            density="comfortable"
            hide-details
          />

          <v-select
            v-model="rarity"
            :items="rarityOptions"
            item-title="title"
            item-value="value"
            label="Rijetkost"
            variant="outlined"
            density="comfortable"
            hide-details
          />

        </div>

        <div class="filter-footer">

          <span>
            Prikazano {{ filteredItems.length }}
            od {{ collection.totalAchievements }}
          </span>

          <v-btn
            v-if="hasFilters"
            variant="text"
            size="small"
            @click="resetFilters"
          >
            Poništi filtere
          </v-btn>

        </div>

      </section>

      <!-- POSTIGNUĆA -->

      <div
        v-if="filteredItems.length"
        class="achievements-grid"
      >

        <AchievementCard
          v-for="item in filteredItems"
          :key="item.key"
          :achievement="item"
        />

      </div>

      <section v-else class="state-card">

        <v-icon size="40">
          mdi-filter-off-outline
        </v-icon>

        <h2>Nema postignuća za ovaj odabir.</h2>

        <p>Promijeni kategoriju ili filtere.</p>

        <v-btn
          variant="outlined"
          @click="resetFilters"
        >
          Prikaži sva
        </v-btn>

      </section>

      <p class="collection-note">

        Postignuća donose jednokratne XP i O-Coins
        nagrade. Ne utječu na natjecateljske bodove
        na rang-listama.

      </p>

    </template>

    <v-btn
      :to="{ name: 'profile' }"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="back-button"
    >
      Moj profil
    </v-btn>

  </v-container>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import { useAuthStore }
  from '@/stores/authStore'

import { useProgressionStore }
  from '@/stores/progressionStore'

import { useWalletStore }
  from '@/stores/walletStore'

import {
  syncMyAchievements,
  getMyAchievements,
} from '@/services/achievementService'

import {
  ACHIEVEMENT_RARITIES,
  ACHIEVEMENT_CATEGORIES,
} from '@/utils/achievementConfig'

import AchievementCard
  from '@/components/achievements/AchievementCard.vue'

const authStore = useAuthStore()

const progressionStore = useProgressionStore()

const walletStore = useWalletStore()

// STANJE

const collection = ref(null)

const loading = ref(false)

const errorMessage = ref('')

const newlyUnlocked = ref(0)

let requestId = 0

const canAccess = computed(() =>

  authStore.initialized &&
  authStore.isAuthenticated &&
  Boolean(authStore.userId) &&
  !authStore.isRecovery &&
  !authStore.user?.is_anonymous

)

// FILTERI

const status = ref('all')

const category = ref('all')

const rarity = ref('all')

const statusOptions = [
  { title: 'Sva', label: 'Sva', value: 'all' },
  { label: 'Otključana', value: 'unlocked' },
  { label: 'Zaključana', value: 'locked' },
]

const categoryOptions = [

  { title: 'Sve kategorije', value: 'all' },

  ...Object.entries(
    ACHIEVEMENT_CATEGORIES
  ).map(([value, title]) => ({
    title,
    value,
  })),

]

const rarityOptions = [

  { title: 'Sve rijetkosti', value: 'all' },

  ...Object.entries(
    ACHIEVEMENT_RARITIES
  ).map(([value, item]) => ({
    title: item.label,
    value,
  })),

  {
    title: 'Skrivena rijetkost',
    value: 'hidden',
  },

]

const hasFilters = computed(() =>

  status.value !== 'all' ||
  category.value !== 'all' ||
  rarity.value !== 'all'

)

function resetFilters() {
  status.value = 'all'
  category.value = 'all'
  rarity.value = 'all'
}

// PODACI KOLEKCIJE

const items = computed(() =>

  collection.value?.items || []

)

const filteredItems = computed(() =>

  items.value.filter(item => {

    if (
      status.value === 'unlocked' &&
      !item.unlocked
    ) return false

    if (
      status.value === 'locked' &&
      item.unlocked
    ) return false

    if (
      category.value !== 'all' &&
      item.category !== category.value
    ) return false

    if (
      rarity.value === 'hidden' &&
      item.rarity
    ) return false

    if (
      rarity.value !== 'all' &&
      rarity.value !== 'hidden' &&
      item.rarity !== rarity.value
    ) return false

    return true

  })

)

const collectionPercent = computed(() => {

  const total = Number(
    collection.value?.totalAchievements || 0
  )

  const unlocked = Number(
    collection.value?.totalUnlocked || 0
  )

  if (!total) return 0

  return Math.max(
    0,
    Math.min(
      100,
      Math.round(unlocked / total * 100)
    )
  )

})

const raritySummary = computed(() =>

  Object.entries(
    ACHIEVEMENT_RARITIES
  ).map(([key, item]) => ({

    key,

    label: item.label,

    color: item.color,

    count: items.value.filter(

      a => a.unlocked && a.rarity === key

    ).length,

  }))

)

// ZAŠTITA OD STARIH ZAHTJEVA

function isCurrent(request, userId) {

  return (

    request === requestId &&
    userId === authStore.userId &&
    canAccess.value

  )

}

// DOHVAT I SINKRONIZACIJA

async function loadCollection() {

  if (!canAccess.value || loading.value) {
    return
  }

  const request = ++requestId

  const userId = authStore.userId

  loading.value = true

  errorMessage.value = ''

  newlyUnlocked.value = 0

  let syncFailed = false

  try {

    // Server provjerava stvarne uvjete.

    try {

      const count = await syncMyAchievements()

      if (!isCurrent(request, userId)) return

      newlyUnlocked.value = count

      // Stvarni XP i O-Coinsi osvježavaju se
      // nakon serverske dodjele.

      if (count > 0) {

        void Promise.allSettled([

          progressionStore.loadProgress(),

          walletStore.refresh(),

        ])

      }

    } catch (error) {

      if (!isCurrent(request, userId)) return

      syncFailed = true

      console.error(
        '[ACHIEVEMENT SYNC]',
        error
      )

    }

    // Kolekciju pokušavamo prikazati čak
    // i ako provjera novih nagrada ne uspije.

    const data = await getMyAchievements()

    if (!isCurrent(request, userId)) return

    if (data && !Array.isArray(data.items)) {

      throw new Error(
        'Neispravni podaci kolekcije.'
      )

    }

    collection.value = data || null

    if (syncFailed) {

      errorMessage.value =
        'Provjera novih postignuća nije uspjela. ' +
        'Pokušaj ponovno osvježiti kolekciju.'

    }

  } catch (error) {

    if (!isCurrent(request, userId)) return

    console.error(
      '[ACHIEVEMENTS]',
      error
    )

    errorMessage.value =
      'Kolekciju trenutačno nije moguće učitati.'

  } finally {

    if (request === requestId) {
      loading.value = false
    }

  }

}

// PROMJENA KORISNIČKOG RAČUNA

watch(

  [
    canAccess,
    () => authStore.userId,
  ],

  () => {

    requestId++

    collection.value = null

    loading.value = false

    errorMessage.value = ''

    newlyUnlocked.value = 0

    resetFilters()

    if (canAccess.value) {

      void loadCollection()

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
.achievements-page {
  max-width: 1100px;
  padding: 48px 24px 64px;
  color: #181818;
}

.page-heading {
  margin-bottom: 28px;
}

.eyebrow,
.summary-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 10px;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.title-row h1 {
  font-size: clamp(34px, 7vw, 64px);
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -2px;
}

.heading-icon {
  display: grid;
  place-items: center;

  width: 60px;
  height: 60px;
  border: 2px solid #181818;
  border-radius: 14px;
  background: #facc15;
  flex-shrink: 0;
}

.page-heading p {
  color: #66645d;
  margin-top: 12px;
}

/* SAŽETAK KOLEKCIJE */

.collection-summary {
  background: #181818;
  color: #fffdf6;
  border-radius: 16px;
  padding: 28px;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.summary-eyebrow {
  color: #facc15;
}

.summary-count {
  font-size: clamp(38px, 7vw, 64px);
  font-weight: 700;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.summary-count span {
  color: #bdbdbd;
  font-size: 0.55em;
}

.summary-top p {
  color: #bdbdbd;
  font-size: 13px;
  margin-top: 5px;
}

.collection-ring {
  display: grid;
  place-items: center;
  position: relative;
  width: 102px;
  flex-shrink: 0;
}

.collection-ring svg {
  display: block;
  width: 100%;
}

.collection-ring strong {
  position: absolute;
  color: #facc15;
  font-size: 24px;
}

.summary-track {
  height: 10px;
  background: #414141;
  border-radius: 20px;
  overflow: hidden;
  margin: 24px 0;
}

.summary-fill {
  height: 100%;
  border-radius: 20px;
  background: #facc15;
  transition: width 500ms ease;
}

.rarity-summary {
  display: grid;
  grid-template-columns:
    repeat(6, minmax(0, 1fr));
  gap: 10px;
}

.rarity-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 4px;

  background: #303030;
  border-radius: 9px;
  text-align: center;
  min-width: 0;
}

.rarity-counter strong {
  font-size: 23px;
}

.rarity-counter span {
  color: #d4d4d4;
  font-size: 10px;
}

/* FILTERI */

.filter-card {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 20px;
  margin: 24px 0;
}

.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.filter-heading h2 {
  font-size: 24px;
  font-weight: 700;
}

.status-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.status-button {
  background: #f8f6ed;
  color: #181818;
  border: 1px solid #d8d5ca;
  border-radius: 8px;
  padding: 10px 16px;
  min-height: 42px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.status-active {
  background: #181818;
  color: #facc15;
  border-color: #181818;
}

.status-button:focus-visible {
  outline: 2px solid #a16207;
  outline-offset: 3px;
}

.select-filters {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.filter-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  color: #66645d;
  font-size: 12px;
}

/* KOLEKCIJA */

.achievements-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 16px;
}

/* STANJA */

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;

  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;

  padding: 42px 24px;
  text-align: center;
}

.state-card h2 {
  font-size: 24px;
  font-weight: 700;
}

.state-card p {
  max-width: 420px;
  color: #66645d;
  font-size: 14px;
  line-height: 1.6;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.collection-note {
  margin: 24px 0;
  color: #66645d;
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}

.back-button {
  margin-top: 20px;
}

.achievements-page .v-btn {
  text-transform: none;
  letter-spacing: 0;
  font-weight: 600;
  border-radius: 8px;
}

@media (max-width: 950px) {

  .achievements-grid {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }

}

@media (max-width: 650px) {

  .achievements-page {
    padding: 24px 16px 40px;
  }

  .heading-icon {
    width: 48px;
    height: 48px;
  }

  .collection-summary {
    padding: 20px 16px;
  }

  .collection-ring {
    width: 78px;
  }

  .collection-ring strong {
    font-size: 20px;
  }

  .rarity-summary {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }

  .filter-card {
    padding: 16px;
  }

  .achievements-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .status-button {
    padding: 8px 12px;
    font-size: 12px;
  }

  .select-filters {
    grid-template-columns: minmax(0, 1fr);
  }

}

@media (prefers-reduced-motion: reduce) {

  .summary-fill {
    transition: none;
  }

}
</style>
