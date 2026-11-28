<template>
  <section class="player-achievements">

    <header class="section-heading">

      <div class="heading-icon">
        <v-icon size="25">
          mdi-medal-outline
        </v-icon>
      </div>

      <div>

        <h2>Postignuća.</h2>

        <p v-if="collection">

          {{ collection.totalUnlocked }}
          osvojenih postignuća

        </p>

        <p v-else>
          Kolekcija igrača
        </p>

      </div>

    </header>

    <!-- UČITAVANJE -->

    <div
      v-if="loading"
      class="state-box"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="25"
      />

      <span>Učitavanje postignuća...</span>

    </div>

    <!-- GREŠKA -->

    <div
      v-else-if="errorMessage"
      class="state-box"
    >

      <span>{{ errorMessage }}</span>

      <v-btn
        variant="text"
        size="small"
        prepend-icon="mdi-refresh"
        @click="loadAchievements"
      >
        Pokušaj ponovno
      </v-btn>

    </div>

    <!-- KOLEKCIJA -->

    <template v-else-if="collection">

      <div
        v-if="visibleItems.length"
        class="public-achievements-grid"
      >

        <AchievementCard
          v-for="item in visibleItems"
          :key="item.code"
          :achievement="item"
          compact
        />

      </div>

      <div v-else class="empty-collection">

        <v-icon size="38">
          mdi-medal-outline
        </v-icon>

        <strong>Kolekcija tek počinje.</strong>

        <p>
          Još nema osvojenih postignuća.
        </p>

      </div>

      <v-btn
        v-if="sortedItems.length > INITIAL_LIMIT"
        block
        variant="outlined"
        class="collection-button"
        :append-icon="
          expanded
            ? 'mdi-chevron-up'
            : 'mdi-chevron-down'
        "
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >

        {{
          expanded
            ? 'Prikaži manje'
            : 'Prikaži svih ' +
              sortedItems.length +
              ' postignuća'
        }}

      </v-btn>

    </template>

    <div v-else class="state-box">
      Kolekcija nije dostupna.
    </div>

    <!-- VLASTITI PROFIL -->

    <v-btn
      v-if="ownProfile"
      :to="{ name: 'achievements' }"
      block
      color="primary"
      elevation="0"
      class="collection-button"
      append-icon="mdi-arrow-right"
    >
      Moja kolekcija
    </v-btn>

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
  getPublicPlayerAchievements,
} from '@/services/achievementService'

import {
  getAchievementRarity,
} from '@/utils/achievementConfig'

import AchievementCard
  from '@/components/achievements/AchievementCard.vue'

const props = defineProps({

  username: {
    type: String,
    required: true,
  },

  ownProfile: {
    type: Boolean,
    default: false,
  },

})

const INITIAL_LIMIT = 6

const collection = ref(null)

const loading = ref(false)

const errorMessage = ref('')

const expanded = ref(false)

let requestId = 0

// NAJRIJETKOVNIJA POSTIGNUĆA PRVA

const sortedItems = computed(() => {

  const items = collection.value?.items || []

  return [...items]

    .filter(item => item.unlocked === true)

    .sort((a, b) =>

      getAchievementRarity(b.rarity).rank -

      getAchievementRarity(a.rarity).rank

    )

})

const visibleItems = computed(() =>

  expanded.value

    ? sortedItems.value

    : sortedItems.value.slice(0, INITIAL_LIMIT)

)

// DOHVAT JAVNE KOLEKCIJE

async function loadAchievements() {

  const request = ++requestId

  const username = props.username

  collection.value = null

  errorMessage.value = ''

  expanded.value = false

  if (!username) {

    loading.value = false

    return

  }

  loading.value = true

  try {

    const data =
      await getPublicPlayerAchievements(
        username
      )

    if (
      request !== requestId ||
      username !== props.username
    ) {
      return
    }

    if (data && !Array.isArray(data.items)) {

      throw new Error(
        'Neispravni podaci javne kolekcije.'
      )

    }

    collection.value = data || null

  } catch (error) {

    if (request !== requestId) return

    console.error(
      '[PUBLIC ACHIEVEMENTS]',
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
.player-achievements {
  padding: 22px;
  background: #fffdf6;
  color: #181818;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  min-width: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.heading-icon {
  display: grid;
  place-items: center;

  width: 44px;
  height: 44px;
  background: #facc15;
  border-radius: 10px;
  flex-shrink: 0;
}

.section-heading h2 {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.6px;
}

.section-heading p {
  margin-top: 4px;
  color: #66645d;
  font-size: 12px;
}

.public-achievements-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.empty-collection {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  padding: 24px 14px;
  background: #f8f6ed;
  border: 1px dashed #d8d5ca;
  border-radius: 10px;

  text-align: center;
  color: #66645d;
}

.empty-collection strong {
  font-size: 14px;
  color: #181818;
}

.empty-collection p {
  font-size: 12px;
}

.empty-collection .v-icon {
  color: #a16207;
}

.state-box {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;

  min-height: 90px;
  font-size: 12px;
  color: #66645d;
}

.collection-button {
  margin-top: 14px;
  text-transform: none;
  letter-spacing: 0;
  font-weight: 600;
  border-radius: 8px;
}

@media (max-width: 600px) {

  .player-achievements {
    padding: 16px;
  }

  .section-heading h2 {
    font-size: 19px;
  }

}
</style>