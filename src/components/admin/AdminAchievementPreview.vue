<template>

  <section
    v-if="adminStore.isAdmin"
    class="achievement-preview"
  >

    <div class="preview-heading">

      <div class="preview-icon">

        <v-icon size="26">
          mdi-medal-outline
        </v-icon>

      </div>

      <div>

        <h3>Achievement Preview</h3>

        <p>
          Testiranje otključavanja postignuća.
        </p>

      </div>

    </div>

    <v-select
      v-model="selectedRarity"
      :items="scenarios"
      item-title="label"
      item-value="rarity"
      label="Rijetkost postignuća"
      variant="outlined"
      density="comfortable"
      hide-details
    />

    <v-checkbox
      v-model="includeLevelUp"
      label="Simuliraj Level Up"
      hide-details
      color="primary"
    />

    <v-btn
      block
      height="48"
      color="#181818"
      prepend-icon="mdi-play-circle-outline"
      class="preview-button"
      @click="dialogOpen = true"
    >

      Testiraj postignuće

    </v-btn>

    <p class="preview-note">
      Testni prikaz ne mijenja XP,
      O-Coinse ni kolekciju postignuća.
    </p>

    <AchievementUnlockDialog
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

import AchievementUnlockDialog
  from '@/components/achievements/AchievementUnlockDialog.vue'

const adminStore = useAdminStore()

const dialogOpen = ref(false)

const selectedRarity = ref('legendary')

const includeLevelUp = ref(false)

// TESTNI SCENARIJI

const scenarios = [

  {
    rarity: 'common',
    label: 'Common — Prvi korak',
    name: 'Prvi korak',
    description: 'Završi prvi dnevni izazov.',
    icon: 'mdi-shoe-print',
    xpAwarded: 25,
    coinsAwarded: 10,
  },

  {
    rarity: 'uncommon',
    label: 'Uncommon — Zagrijavanje',
    name: 'Zagrijavanje',
    description: 'Završi 10 dnevnih izazova.',
    icon: 'mdi-gamepad-variant-outline',
    xpAwarded: 50,
    coinsAwarded: 25,
  },

  {
    rarity: 'rare',
    label: 'Rare — Sedam od sedam',
    name: 'Sedam od sedam',
    description: 'Odgovori točno na svih 7 pitanja.',
    icon: 'mdi-target',
    xpAwarded: 75,
    coinsAwarded: 40,
  },

  {
    rarity: 'epic',
    label: 'Epic — Nezaustavljiv',
    name: 'Nezaustavljiv',
    description: 'Ostvari 5 savršenih tjedana.',
    icon: 'mdi-fire',
    xpAwarded: 100,
    coinsAwarded: 60,
  },

  {
    rarity: 'legendary',
    label: 'Legendary — Tjedni prvak',
    name: 'Tjedni prvak',
    description: 'Osvoji prvo mjesto u tjednoj ligi.',
    icon: 'mdi-trophy',
    xpAwarded: 150,
    coinsAwarded: 100,
  },

  {
    rarity: 'mythic',
    label: 'Mythic — Savršenstvo',
    name: 'Savršenstvo',
    description: 'Osvoji maksimalnih 700 PTS.',
    icon: 'mdi-star-four-points',
    xpAwarded: 250,
    coinsAwarded: 150,
  },

]

const previewReward = computed(() => {

  const scenario =

    scenarios.find(

      item =>
        item.rarity === selectedRarity.value

    ) || scenarios[0]

  const levelUpCoins =
    includeLevelUp.value ? 25 : 0

  return {

    ...scenario,

    code:
      'preview-' + scenario.rarity,

    levelBefore: 9,

    levelAfter:
      includeLevelUp.value ? 10 : 9,

    levelUpCoins,

    totalCoins:

      scenario.coinsAwarded +

      levelUpCoins,

    leveledUp: includeLevelUp.value,

  }

})
</script>

<style scoped>
.achievement-preview {
  background: #fffdf6;
  color: #181818;
  border: 1px dashed #a16207;
  border-radius: 14px;
  padding: 20px;
  margin: 20px 0;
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
  flex-shrink: 0;

  width: 46px;
  height: 46px;

  background: #facc15;
  border-radius: 10px;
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
  margin-top: 8px;
  color: #facc15 !important;
  text-transform: none;
  font-weight: 700;
  letter-spacing: 0;
  border-radius: 8px;
}

.preview-note {
  font-size: 11px;
  color: #66645d;
  line-height: 1.6;
  margin-top: 14px;
}
</style>