<template>
  <div class="player-banner">

    <div
      v-if="solidColor"
      class="solid-banner"
      :style="{ backgroundColor: solidColor }"
      role="img"
      :aria-label="banner.name"
    ></div>

    <img
      v-else-if="imageUrl && !imageFailed"
      :src="imageUrl"
      :alt="banner.name"
      :class="{
        'pixel-banner':
          banner.collectionKey === 'pixel_art'
      }"
      loading="lazy"
      decoding="async"
      @error="imageFailed = true"
    >

    <div v-else class="default-banner">

      <span>ODOKATIVNO.</span>

    </div>

  </div>
</template>


<script setup>

import { ref, computed, watch } from 'vue'

import { getAssetUrl }

  from '@/services/assetService'

import { getSolidBannerColor }

  from '@/utils/bannerStyles'


const props = defineProps({

  banner: {

    type: Object,

    default: null,

  },

})


const imageFailed = ref(false)


const solidColor = computed(() =>

  getSolidBannerColor(props.banner)

)


const imageUrl = computed(() =>

  getAssetUrl(props.banner?.imagePath)

)


watch(imageUrl, () => {

  imageFailed.value = false

})

</script>


<style scoped>

.player-banner {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 1;

  max-height: 260px;
  min-height: 100px;

  background: #181818;
  overflow: hidden;
}


.solid-banner {
  position: absolute;
  inset: 0;
}


.player-banner img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}


.pixel-banner {
  image-rendering: pixelated;
}


.default-banner {
  display: flex;
  align-items: center;
  justify-content: flex-end;

  width: 100%;
  height: 100%;

  padding: 22px;

  background:

    repeating-linear-gradient(
      135deg,
      transparent 0 25px,
      #facc1510 25px 40px
    ),

    linear-gradient(
      135deg,
      #181818,
      #403817
    );
}


.default-banner span {
  color: #facc15;
  font-size: clamp(16px, 4vw, 28px);
  font-weight: 700;
  letter-spacing: -1px;
}

</style>
