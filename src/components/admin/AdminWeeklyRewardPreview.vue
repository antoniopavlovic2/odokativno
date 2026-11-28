
<template>
  <section
    v-if="adminStore.isAdmin"
    class="admin-weekly-preview"
  >

    <div class="preview-heading">

      <div class="preview-icon">

        <v-icon size="26">
          mdi-trophy-outline
        </v-icon>

      </div>

      <div>

        <h3>Weekly Rewards Preview</h3>

        <p>
          Testiranje animacija tjednih nagrada.
        </p>

      </div>

    </div>

    <v-select
      v-model="selectedScenario"
      :items="scenarios"
      item-title="label"
      item-value="id"
      label="Vrsta nagrade"
      variant="outlined"
      density="comfortable"
      hide-details
    />

    <v-btn
      block
      color="#181818"
      height="48"
      prepend-icon="mdi-play-circle-outline"
      class="preview-button"
      @click="dialogOpen = true"
    >

      Testiraj tjednu nagradu

    </v-btn>

    <p class="preview-note">

      Ovaj alat ne dodjeljuje stvarni XP,
      O-Coinse niti mijenja rezultate u bazi.

    </p>

    <WeeklyRewardsDialog
      :model-value="dialogOpen"
      :reward="previewReward"
      preview
      @confirm="dialogOpen = false"
      @later="dialogOpen = false"
    />

  </section>
</template>

<script setup>
import {
  ref,
  computed,
} from 'vue'

import { useAdminStore }
  from '@/stores/adminStore'

import WeeklyRewardsDialog
  from '@/components/rewards/WeeklyRewardsDialog.vue'

const adminStore = useAdminStore()

const dialogOpen = ref(false)

const selectedScenario = ref('first')

// =========================================
// TESTNI SCENARIJI
// =========================================

const scenarios = [

  {

    id: 'first',

    label: '1. mjesto + 7/7 + Level Up',

    placement: 1,

    score: 4280,

    gamesPlayed: 7,

    correctAnswers: 42,

    xpAwarded: 400,

    coinsAwarded: 350,

    levelUpCoins: 25,

    levelBefore: 9,

    levelAfter: 10,

  },

  {

    id: 'second',

    label: '2. mjesto',

    placement: 2,

    score: 3650,

    gamesPlayed: 6,

    correctAnswers: 36,

    xpAwarded: 200,

    coinsAwarded: 150,

    levelUpCoins: 0,

    levelBefore: 12,

    levelAfter: 12,

  },

  {

    id: 'third',

    label: '3. mjesto + Level Up',

    placement: 3,

    score: 2910,

    gamesPlayed: 5,

    correctAnswers: 29,

    xpAwarded: 150,

    coinsAwarded: 100,

    levelUpCoins: 25,

    levelBefore: 4,

    levelAfter: 5,

  },

  {

    id: 'top10',

    label: 'Top 10',

    placement: 8,

    score: 2240,

    gamesPlayed: 5,

    correctAnswers: 25,

    xpAwarded: 75,

    coinsAwarded: 50,

    levelUpCoins: 0,

    levelBefore: 8,

    levelAfter: 8,

  },

  {

    id: 'perfect',

    label: 'Savršeni tjedan bez Top 10',

    placement: 14,

    score: 1750,

    gamesPlayed: 7,

    correctAnswers: 30,

    xpAwarded: 100,

    coinsAwarded: 100,

    levelUpCoins: 0,

    levelBefore: 6,

    levelAfter: 6,

  },

]

// =========================================
// TESTNA NAGRADA
// =========================================

const previewReward = computed(() => {

  const scenario =

    scenarios.find(

      item => item.id ===
        selectedScenario.value

    ) || scenarios[0]

  return {

    ...scenario,

    weekStart: '2026-11-30',

    weekEnd: '2026-12-06',

    perfectWeek:
      scenario.gamesPlayed === 7,

    totalCoins:

      scenario.coinsAwarded +

      scenario.levelUpCoins,

    leveledUp:

      scenario.levelAfter >

      scenario.levelBefore,

  }

})
</script>

<style scoped>
.admin-weekly-preview {
  background: #fffdf6;
  border: 1px dashed #a16207;
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
  color: #181818;
}

.preview-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.preview-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  background: #facc15;
  border-radius: 10px;
  flex-shrink: 0;
}

.preview-heading h3 {
  font-size: 18px;
  font-weight: 700;
}

.preview-heading p {
  color: #66645d;
  font-size: 12px;
  margin-top: 4px;
}

.preview-button {
  margin-top: 16px;
  color: #facc15 !important;
  text-transform: none;
  letter-spacing: 0;
  font-weight: 700;
  border-radius: 8px;
}

.preview-note {
  color: #66645d;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 14px;
}
</style>
