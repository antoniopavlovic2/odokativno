<template>
  <article
    class="shop-item"
    :class="{
      'shop-item--owned': item.owned
    }"
    :style="{
      '--rarity-color': rarity.color || '#A1A1AA'
    }"
  >

<!-- RARITY -->

    <div class="item-top">

      <span class="rarity-label">
        {{ rarity.label || item.rarity }}
      </span>

      <v-icon
        v-if="item.owned"
        color="success"
        size="21"
      >
        mdi-check-circle
      </v-icon>

      <v-icon
        v-else-if="item.isFeatured"
        color="#CA8A04"
        size="20"
      >
        mdi-star
      </v-icon>

    </div>


<!-- PREVIEW -->

    <div
      class="item-preview"
      :class="`preview--${item.itemType}`"
    >

      <PlayerAvatar
        v-if="item.itemType === 'frame'"
        username="OD"
        :avatar="equipmentStore.avatar"
        :frame="item"
        :size="84"
      />

      <PlayerBanner
        v-else-if="item.itemType === 'banner'"
        :banner="item"
        playback="hover"
        class="banner-preview"
      />

      <img
        v-else-if="item.itemType !== 'title' && imageUrl && !imageFailed"
        :src="imageUrl"
        :alt="item.name"
        class="item-image"
        :class="{
          'item-image--avatar':
            item.itemType === 'avatar',

          'item-image--pixel':
            item.collectionKey === 'pixel_art'
        }"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      >

      <div
        v-else-if="item.itemType === 'title'"
        class="title-preview"
      >
        <PlayerCosmeticTitle :title="item" />
      </div>

      <v-icon
        v-else
        :icon="typeIcon"
        size="64"
        color="#71717A"
      />

    </div>


<!-- DETAILS -->

    <div class="item-details">

      <h3 class="item-name">
        {{ item.name }}
      </h3>

      <div
        v-if="collectionLabel"
        class="item-collection"
      >
        {{ collectionLabel }}
      </div>

      <p
        v-if="item.description"
        class="item-description"
      >
        {{ item.description }}
      </p>

    </div>


<!-- PHOTO CREDITS -->

    <details
      v-if="item.imageCredit || item.imageLicense"
      class="item-credits"
    >

      <summary>
        Autor i licenca
      </summary>

      <div class="credit-content">

        <span v-if="item.imageCredit">
          {{ item.imageCredit }}
        </span>

        <a
          v-if="sourceUrl"
          :href="sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          Izvor fotografije
        </a>

        <a
          v-if="licenseUrl"
          :href="licenseUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ item.imageLicense }}
        </a>

        <span v-else>
          {{ item.imageLicense }}
        </span>

      </div>

    </details>


<!-- ACTION -->

    <div class="item-action">

<!-- EQUIPPED -->

  <template v-if="inventory && equipped">

    <div class="equipped-label">

      <v-icon size="16">
        mdi-check-circle
      </v-icon>

      Trenutačno opremljen

    </div>

    <v-btn
      block
      flat
      class="unequip-button"
      :disabled="disabled"
      @click="$emit('unequip', item)"
    >

      <v-icon start size="18">
        mdi-close
      </v-icon>

      Skini

    </v-btn>

  </template>


<!-- EQUIP OWNED ITEM -->

  <v-btn
    v-else-if="inventory"
    block
    flat
    class="buy-button"
    :disabled="disabled"
    @click="$emit('equip', item)"
  >

    <v-icon start size="18">
      mdi-check
    </v-icon>

    Opremi

  </v-btn>


<!-- OWNED IN SHOP -->

  <v-btn
    v-else-if="item.owned"
    block
    flat
    disabled
    class="owned-button"
  >

    <v-icon start size="18">
      mdi-check
    </v-icon>

    U inventaru

  </v-btn>


<!-- PURCHASE -->

  <v-btn
    v-else
    block
    flat
    class="buy-button"
    :disabled="disabled"
    @click="$emit('purchase', item)"
  >

    <span class="mini-coin">
      O
    </span>

    {{ formattedPrice }}

  </v-btn>

</div>

  </article>
</template>


<script setup>

import { computed, ref, watch } from 'vue'

import {
  getAssetUrl,
} from '@/services/assetService'

import {

  SHOP_ITEM_TYPES,
  getShopRarity,
  getCollectionLabel,

} from '@/utils/shopConfig'

import { useEquipmentStore }
  from '@/stores/equipmentStore'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerBanner
  from '@/components/players/PlayerBanner.vue'

import PlayerCosmeticTitle
  from '@/components/players/PlayerCosmeticTitle.vue'


const props = defineProps({

  item: {

    type: Object,
    required: true,

  },

  inventory: {

    type: Boolean,
    default: false,

  },

  disabled: {

    type: Boolean,
    default: false,

  },

  equipped: {

    type: Boolean,

    default: false,

    },

})


defineEmits([

  'purchase',

  'equip',

  'unequip',

])


const equipmentStore = useEquipmentStore()


const imageFailed = ref(false)


const imageUrl = computed(() =>

  getAssetUrl(props.item.imagePath)

)


watch(imageUrl, () => {

  imageFailed.value = false

})


const rarity = computed(() =>

  getShopRarity(props.item.rarity) || {}

)


const collectionLabel = computed(() =>

  getCollectionLabel(

    props.item.itemType,
    props.item.collectionKey

  )

)


const typeIcon = computed(() =>

  SHOP_ITEM_TYPES[props.item.itemType]?.icon ||

  'mdi-image-outline'

)


const formattedPrice = computed(() =>

  Number(props.item.price || 0)
    .toLocaleString('hr-HR')

)


const sourceUrl = computed(() => {

  try {

const url = new URL(
      props.item.imageSourceUrl
    )

    return url.protocol === 'https:'
      ? url.href
      : ''

  } catch {

    return ''

  }

})


const licenseUrl = computed(() => {

const urls = {

    'CC-BY-SA-4.0':
      'https://creativecommons.org/licenses/by-sa/4.0/',

    'CC-BY-2.0':
      'https://creativecommons.org/licenses/by/2.0/',

    'CC-BY-4.0':
      'https://creativecommons.org/licenses/by/4.0/',

    'CC0-1.0':
      'https://creativecommons.org/publicdomain/zero/1.0/',

  }

  return urls[props.item.imageLicense] || ''

})

</script>


<style scoped>

.equipped-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;

  margin-bottom: 9px;

  color: #15803d;

  font-size: 10px;
  font-weight: 700;

  text-transform: uppercase;
  letter-spacing: 0.3px;
}


.unequip-button {
  min-height: 42px;

  background: #fffdf6 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 9px;

  font-weight: 700;
  letter-spacing: 0;
}


.unequip-button:hover {
  background: #f0eee5 !important;
}
.shop-item {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  padding: 14px;

  background: #fffdf6;

  border: 2px solid var(--rarity-color);
  border-radius: 18px;

  box-shadow: 0 3px 0 #181818;

  transition:
    transform 180ms ease,
    box-shadow 180ms ease;
}

@media (hover: hover) {

  .shop-item:hover {

    transform: translateY(-4px);

    box-shadow: 0 7px 0 #181818;

  }

}


.item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
  margin-bottom: 12px;
}


.rarity-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: #181818;
  border-left: 4px solid var(--rarity-color);
  padding-left: 7px;
}


.item-preview {
  display: flex;
  align-items: center;
  justify-content: center;

  height: 155px;

  margin-bottom: 14px;

  border-radius: 12px;

  background:
    radial-gradient(
      circle,
      #ffffff,
      #eeece3
    );

  overflow: hidden;
}


.banner-preview {
  min-height: 0;
  max-height: 155px;
}


.preview--frame {
  background: #181818;
}


.item-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}


.item-image--avatar {
  width: 124px;
  height: 124px;

  border-radius: 50%;

  box-shadow:
    0 0 0 3px var(--rarity-color),
    0 5px 12px #00000020;
}


.item-image--pixel {
  image-rendering: pixelated;
}


.title-preview {
  min-width: 0;
  max-width: 100%;

  font-size: 20px;
  font-weight: 700;
  text-align: center;
  padding: 10px;
  color: #181818;
}


.item-details {
  flex: 1;
  min-width: 0;
}


.item-name {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.25;
  color: #181818;
  overflow-wrap: anywhere;
}


.item-collection {
  font-size: 11px;
  color: #71717a;
  margin-top: 4px;
}


.item-description {
  font-size: 12px;
  line-height: 1.5;
  color: #52525b;
  margin-top: 8px;
}


.item-credits {
  margin-top: 10px;
  font-size: 10px;
  color: #71717a;
}


.item-credits summary {
  cursor: pointer;
}


.credit-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
  overflow-wrap: anywhere;
}


.credit-content a {
  color: #181818;
  text-decoration: underline;
}


.item-action {
  margin-top: 14px;
}


.buy-button {
  background: #facc15 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 9px;

  min-height: 42px;

  font-weight: 700;
  letter-spacing: 0;
}


.mini-coin {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 19px;
  height: 19px;

  border: 2px solid currentColor;
  border-radius: 50%;

  font-size: 12px;
  font-weight: 700;

  margin-right: 7px;
}


.owned-button {
  background: #dcfce7 !important;
  color: #166534 !important;
  border-radius: 9px;
  letter-spacing: 0;
}


.owned-button:disabled {
  opacity: 1;
}


@media (max-width: 600px) {

  .shop-item {
    padding: 10px;
    border-radius: 14px;
  }

  .item-preview {
    height: 120px;
  }

  .item-image--avatar {
    width: 94px;
    height: 94px;
  }

  .item-name {
    font-size: 14px;
  }

  .item-collection {
    font-size: 10px;
  }

}


@media (prefers-reduced-motion: reduce) {

  .shop-item {
    transition: none;
  }

  .shop-item:hover {
    transform: none;
  }

}

</style>
