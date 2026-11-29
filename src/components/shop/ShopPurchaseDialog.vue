<template>
  <v-dialog
    :model-value="modelValue"
    :persistent="loading"
    max-width="420"
    @update:model-value="closeDialog"
  >

    <div
      v-if="item"
      class="purchase-dialog"
    >

      <div class="dialog-header">

        <h2>Potvrdi kupovinu</h2>

        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          :disabled="loading"
          aria-label="Zatvori"
          @click="closeDialog(false)"
        />

      </div>


      <!-- ITEM PREVIEW -->

      <div class="purchase-preview">

        <div
          v-if="item.itemType === 'frame'"
          class="cosmetic-frame-preview"
        >

          <PlayerAvatar
            username="OD"
            :avatar="equipmentStore.avatar"
            :frame="item"
            :size="112"
          />

        </div>

        <div
          v-else-if="item.itemType === 'title'"
          class="cosmetic-title-preview"
        >

          <PlayerCosmeticTitle
            :title="item"
          />

        </div>

        <PlayerBanner
          v-else-if="item.itemType === 'banner'"
          :banner="item"
          class="cosmetic-banner-preview"
        />

        <img
          v-else-if="imageUrl && !imageFailed"
          :src="imageUrl"
          :alt="item.name"
          :class="{
            'avatar-preview':
              item.itemType === 'avatar'
          }"
          @error="imageFailed = true"
        >

        <v-icon
          v-else
          size="64"
          color="#71717a"
        >
          mdi-shopping-outline
        </v-icon>

        <span
          class="purchase-rarity"
          :style="{
            borderColor: rarity.color
          }"
        >
          {{ rarity.label || item.rarity }}
        </span>

        <h3>
          {{ item.name }}
        </h3>

      </div>


      <!-- PRICE BREAKDOWN -->

      <div class="price-breakdown">

        <div class="price-row">

          <span>Trenutno stanje</span>

          <strong>
            {{ formatCoins(balance) }} O
          </strong>

        </div>

        <div class="price-row">

          <span>Cijena predmeta</span>

          <strong class="price-negative">
            −{{ formatCoins(item.price) }} O
          </strong>

        </div>

        <div class="price-divider" />

        <div class="price-row">

          <strong>Preostalo stanje</strong>

          <strong
            :class="
              canAfford
                ? 'price-positive'
                : 'price-negative'
            "
          >

            {{ formatCoins(remainingBalance) }} O

          </strong>

        </div>

      </div>


      <!-- WARNINGS -->

      <v-alert
        v-if="!walletReady"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-4"
      >
        Stanje novčanika nije dostupno.
      </v-alert>

      <v-alert
        v-else-if="!canAfford"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-4"
      >
        Nedostaje ti
        {{ formatCoins(missingCoins) }}
        O-Coinsa.
      </v-alert>

      <v-alert
        v-if="errorMessage"
        type="error"
        variant="tonal"
        density="compact"
        class="mt-4"
      >
        {{ errorMessage }}
      </v-alert>


      <!-- ACTIONS -->

      <v-btn
        block
        flat
        class="confirm-button mt-5"
        :loading="loading"
        :disabled="
          loading ||
          !walletReady ||
          !canAfford ||
          owned
        "
        @click="$emit('confirm')"
      >
        {{
          owned

            ? 'Već posjeduješ predmet'

            : `Kupi za ${formatCoins(item.price)} O`
        }}
      </v-btn>

      <v-btn
        block
        variant="text"
        class="cancel-button mt-2"
        :disabled="loading"
        @click="closeDialog(false)"
      >
        Odustani
      </v-btn>

    </div>

  </v-dialog>
</template>


<script setup>

import { computed, ref, watch } from 'vue'

import {
  getAssetUrl,
} from '@/services/assetService'

import {
  getShopRarity,
} from '@/utils/shopConfig'

import { useEquipmentStore }
  from '@/stores/equipmentStore'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerCosmeticTitle
  from '@/components/players/PlayerCosmeticTitle.vue'

import PlayerBanner
  from '@/components/players/PlayerBanner.vue'


const props = defineProps({

  modelValue: Boolean,

  item: {

    type: Object,
    default: null,

  },

  balance: {

    type: Number,
    default: 0,

  },

  walletReady: Boolean,

  loading: Boolean,

  owned: Boolean,

  errorMessage: {

    type: String,
    default: '',

  },

})


const emit = defineEmits([

  'update:modelValue',
  'confirm',

])


const equipmentStore = useEquipmentStore()


const imageFailed = ref(false)


const imageUrl = computed(() =>

  getAssetUrl(props.item?.imagePath)

)


watch(imageUrl, () => {

  imageFailed.value = false

})


const rarity = computed(() =>

  getShopRarity(props.item?.rarity) || {}

)


const price = computed(() =>

  Number(props.item?.price || 0)

)


const canAfford = computed(() =>

  price.value > 0 &&
  props.balance >= price.value

)


const remainingBalance = computed(() =>

  props.balance - price.value

)


const missingCoins = computed(() =>

  Math.max(
    0,
    price.value - props.balance
  )

)


function formatCoins(value) {

  return Number(value || 0)
    .toLocaleString('hr-HR')

}


function closeDialog(value) {

  if (!props.loading) {

    emit('update:modelValue', value)

  }

}

</script>


<style scoped>

.purchase-dialog {
  padding: 24px;

  background: #fffdf6;
  color: #181818;

  border: 2px solid #181818;
  border-radius: 22px;
}


.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}


.dialog-header h2 {
  font-size: 22px;
  font-weight: 700;
}


.purchase-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
}


.purchase-preview img {
  display: block;

  width: 100%;
  max-width: 220px;
  max-height: 150px;

  object-fit: cover;
  border-radius: 12px;
}


.purchase-preview .avatar-preview {
  width: 124px;
  height: 124px;
  border-radius: 50%;
}


.purchase-preview h3 {
  font-size: 22px;
  font-weight: 700;
}


.purchase-rarity {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  border-bottom: 3px solid;
  padding-bottom: 3px;
}


.price-breakdown {
  padding: 16px;
  border-radius: 12px;
  background: #f0eee5;
}


.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  font-size: 14px;
  margin: 8px 0;
}


.price-divider {
  border-top: 1px solid #d4d4d4;
  margin: 14px 0;
}


.price-negative {
  color: #dc2626;
}


.price-positive {
  color: #16a34a;
}


.confirm-button {
  min-height: 48px;

  background: #facc15 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 10px;

  font-weight: 700;
  letter-spacing: 0;
}


.cancel-button {
  color: #71717a;
  letter-spacing: 0;
}


/* =========================================
   COSMETIC FRAME PREVIEW
   ========================================= */

.cosmetic-frame-preview {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  min-height: 156px;

  padding: 22px;

  background: #181818;

  border-radius: 14px;

  overflow: hidden;
}


/* =========================================
   COSMETIC TITLE PREVIEW
   ========================================= */

.cosmetic-title-preview {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  min-height: 100px;

  padding: 20px;

  background: #181818;

  border-radius: 14px;

  text-align: center;
}


.cosmetic-title-preview :deep(.cosmetic-title) {
  font-size: 16px;
  padding: 8px 12px;
}


/* =========================================
   COSMETIC BANNER PREVIEW
   ========================================= */

.cosmetic-banner-preview {
  width: 100%;
  min-height: 0;
  aspect-ratio: 3 / 1;
  border: 1px solid #d4d4d4;
  border-radius: 12px;
  overflow: hidden;
}

</style>
