
<template>
  <section class="hover-achievements">

    <!-- ZAGLAVLJE -->

    <div class="achievements-heading">

      <span>NAJRIJEĐA POSTIGNUĆA</span>

      <span
        v-if="collection"
        class="achievement-count"
      >
        {{ collection.totalUnlocked }} osvojeno
      </span>

    </div>

    <!-- UČITAVANJE -->

    <div
      v-if="loading"
      class="achievement-state"
    >

      <v-progress-circular
        indeterminate
        size="18"
        width="2"
        color="primary"
      />

      Učitavanje postignuća...

    </div>

    <!-- GREŠKA -->

    <div
      v-else-if="errorMessage"
      class="achievement-state"
    >
      {{ errorMessage }}
    </div>

    <!-- POSTIGNUĆA -->

    <div
      v-else-if="topAchievements.length"
      class="mini-achievements-grid"
    >

      <div
        v-for="achievement in topAchievements"
        :key="achievement.code"
        class="mini-achievement"
        :style="{
          '--rarity-color':
            getAchievementRarity(
              achievement.rarity
            ).color
        }"
        :title="achievement.description"
      >

        <!-- EMBLEM -->

        <div
          class="mini-emblem"
          aria-hidden="true"
        >

          <div class="mini-emblem-inner">

            <v-icon size="25">
              {{ achievement.icon }}
            </v-icon>

          </div>

        </div>

        <!-- RIJETKOST -->

        <span class="mini-rarity">

          {{
            getAchievementRarity(
              achievement.rarity
            ).label
          }}

        </span>

        <!-- NAZIV -->

        <strong class="mini-name">
          {{ achievement.name }}
        </strong>

      </div>

    </div>

    <!-- PRAZNA KOLEKCIJA -->

    <div
      v-else-if="collection"
      class="empty-achievements"
    >

      <v-icon size="22">
        mdi-medal-outline
      </v-icon>

      <span>
        Još nema osvojenih postignuća.
      </span>

    </div>

    <div
      v-else
      class="achievement-state"
    >
      Kolekcija nije dostupna.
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

import {
  getCachedPublicPlayerAchievements,
} from '@/services/achievementService'

import {
  getAchievementRarity,
} from '@/utils/achievementConfig'

const props = defineProps({

  username: {
    type: String,
    required: true,
  },

})

const collection = ref(null)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

// =========================================
// TRI NAJRIJEĐA POSTIGNUĆA
// =========================================

const topAchievements = computed(() => {

  const items =
    collection.value?.items || []

  return [...items]

    .filter(item => item.unlocked === true)

    .sort((a, b) =>

      getAchievementRarity(b.rarity).rank -

      getAchievementRarity(a.rarity).rank

    )

    .slice(0, 3)

})

// =========================================
// DOHVAT POSTIGNUĆA
// =========================================

async function loadAchievements() {

  const request = ++requestId

  const username = props.username

  collection.value = null

  errorMessage.value = ''

  if (!username) {

    loading.value = false

    return

  }

  loading.value = true

  try {

    const data =
      await getCachedPublicPlayerAchievements(
        username
      )

    // IGNORIRAMO STARE ZAHTJEVE

    if (
      request !== requestId ||
      username !== props.username
    ) {
      return
    }

    if (data && !Array.isArray(data.items)) {

      throw new Error(
        'Neispravni podaci postignuća.'
      )

    }

    collection.value = data || null

  } catch (error) {

    if (request !== requestId) return

    console.warn(
      '[HOVER ACHIEVEMENTS]',
      error
    )

    errorMessage.value =
      'Postignuća trenutačno nisu dostupna.'

  } finally {

    if (request === requestId) {

      loading.value = false

    }

  }

}

// =========================================
// PROMJENA IGRAČA
// =========================================

watch(

  () => props.username,

  () => {

    void loadAchievements()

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
.hover-achievements {
  padding-top: 14px;
  margin-top: 14px;
  border-top: 1px solid #e5e2d8;
}

.achievements-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;

  margin-bottom: 12px;
}

.achievements-heading > span:first-child {
  color: #181818;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.6px;
}

.achievement-count {
  color: #66645d;
  font-size: 10px;
}

/* MINI POSTIGNUĆA */

.mini-achievements-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.mini-achievement {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;

  padding: 12px 5px;

  background: #181818;
  color: #fffdf6;
  border: 1px solid var(--rarity-color);
  border-radius: 9px;

  text-align: center;
  min-width: 0;
}

.mini-emblem {
  position: relative;

  width: 44px;
  height: 48px;

  background: var(--rarity-color);

  clip-path: polygon(
    50% 0,
    96% 25%,
    96% 75%,
    50% 100%,
    4% 75%,
    4% 25%
  );
}

.mini-emblem-inner {
  position: absolute;
  inset: 2px;

  display: grid;
  place-items: center;

  background: #282828;
  color: var(--rarity-color);

  clip-path: inherit;
}

.mini-rarity {
  color: var(--rarity-color);
  font-weight: 700;
  font-size: 8px;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  overflow-wrap: anywhere;
}

.mini-name {
  color: #fffdf6;
  font-weight: 600;
  font-size: 10px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

/* PRAZNO STANJE */

.achievement-state,
.empty-achievements {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  min-height: 50px;
  padding: 12px 8px;

  background: #f8f6ed;
  border: 1px dashed #d8d5ca;
  border-radius: 8px;

  color: #66645d;
  font-size: 11px;
  text-align: center;
}

.empty-achievements .v-icon {
  color: #a16207;
  flex-shrink: 0;
}
</style>
