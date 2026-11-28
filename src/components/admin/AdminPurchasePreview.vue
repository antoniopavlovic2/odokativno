<template>
  <section class="admin-preview">

    <div class="preview-header">

      <div class="preview-icon">

        <v-icon size="27">
          mdi-shopping-outline
        </v-icon>

      </div>

      <div>

        <h3>Shop Purchase Preview</h3>

        <p>
          Testiranje animacija svih rijetkosti.
        </p>

      </div>

    </div>


    <div class="rarity-grid">

      <button
        v-for="(item, key) in examples"
        :key="key"
        type="button"
        class="rarity-option"
        :class="{
          active: selectedRarity === key
        }"
        :style="{
          '--rarity-color':
            getShopAnimation(key).color
        }"
        @click="selectedRarity = key"
      >

        <v-icon
          :icon="item.icon"
          size="27"
        />

        <strong>
          {{ getShopRarity(key)?.label || key }}
        </strong>

      </button>

    </div>


    <!-- SELECTED PREVIEW -->

    <div class="selected-preview">

      <div>

        <span>Testni predmet</span>

        <strong>
          {{ selectedExample.name }}
        </strong>

      </div>

      <strong>
        {{ formatCoins(selectedExample.pricePaid) }} O
      </strong>

    </div>


    <v-btn
      block
      flat
      class="preview-button"
      @click="openPreview"
    >

      <v-icon start>
        mdi-play-circle-outline
      </v-icon>

      Pokreni animaciju

    </v-btn>


    <div class="preview-note">

      <v-icon size="16">
        mdi-information-outline
      </v-icon>

      Preview ne troši O-Coinse i ne mijenja bazu.

    </div>


    <ShopUnlockDialog
      v-model="previewDialog"
      :reward="previewReward"
      preview
    />

  </section>
</template>


<script setup>

import { ref, computed } from 'vue'

import ShopUnlockDialog
  from '@/components/shop/ShopUnlockDialog.vue'

import { unlockRewardSound }
  from '@/services/rewardSoundService'

import { getShopAnimation }
  from '@/utils/shopAnimationConfig'

import { getShopRarity }
  from '@/utils/shopConfig'


const selectedRarity = ref('common')

const previewDialog = ref(false)

const previewReward = ref(null)


const examples = {

  common: {
    name: 'Sleepy Cat',
    pricePaid: 100,
    icon: 'mdi-cat',
  },

  uncommon: {
    name: 'Side Eye Dog',
    pricePaid: 250,
    icon: 'mdi-dog',
  },

  rare: {
    name: 'Pixel Knight',
    pricePaid: 500,
    icon: 'mdi-shield-sword-outline',
  },

  epic: {
    name: 'Pixel Wizard',
    pricePaid: 950,
    icon: 'mdi-auto-fix',
  },

  legendary: {
    name: 'Pixel Phoenix',
    pricePaid: 2000,
    icon: 'mdi-fire',
  },

  mythic: {
    name: 'Pixel Void',
    pricePaid: 4000,
    icon: 'mdi-orbit',
  },

}


const selectedExample = computed(() =>

  examples[selectedRarity.value]

)


function formatCoins(value) {

  return Number(value || 0)
    .toLocaleString('hr-HR')

}


function openPreview() {

  unlockRewardSound().catch(error => {

    console.warn(
      '[ADMIN SHOP AUDIO]',
      error
    )

  })


  const example = selectedExample.value

  previewReward.value = {

    ...example,

    rarity: selectedRarity.value,

    itemType: 'avatar',

    balanceBefore: 10000,

    balanceAfter: 10000 - example.pricePaid,

  }

  previewDialog.value = true

}

</script>


<style scoped>

.admin-preview {
  padding: 20px;

  background: #fffdf6;
  color: #181818;

  border: 2px solid #181818;
  border-radius: 16px;
}


.preview-header {
  display: flex;
  align-items: center;
  gap: 12px;

  margin-bottom: 20px;
}


.preview-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 46px;
  height: 46px;

  background: #181818;
  color: #facc15;

  border-radius: 10px;
}


.preview-header h3 {
  font-size: 19px;
  font-weight: 700;
}


.preview-header p {
  font-size: 12px;
  color: #71717a;
}


.rarity-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));

  gap: 10px;
}


.rarity-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;

  padding: 15px 6px;

  background: #181818;
  color: var(--rarity-color);

  border: 2px solid var(--rarity-color);
  border-radius: 12px;

  opacity: 0.75;
}


.rarity-option strong {
  font-size: 11px;
  text-transform: uppercase;
}


.rarity-option.active {
  opacity: 1;

  box-shadow:
    0 0 0 2px #fffdf6,
    0 0 0 4px var(--rarity-color);
}


.selected-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 14px;

  margin: 18px 0;

  background: #f0eee5;
  border-radius: 10px;
}


.selected-preview > div {
  display: flex;
  flex-direction: column;
}


.selected-preview span {
  font-size: 11px;
  color: #71717a;
}


.preview-button {
  background: #facc15 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 9px;

  min-height: 44px;

  font-weight: 700;
  letter-spacing: 0;
}


.preview-note {
  display: flex;
  align-items: center;
  gap: 7px;

  color: #71717a;

  margin-top: 12px;

  font-size: 11px;
}


@media (max-width: 400px) {

  .rarity-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

}

</style>