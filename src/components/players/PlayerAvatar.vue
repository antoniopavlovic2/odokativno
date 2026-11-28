<template>
  <div
    class="player-avatar"
    :class="frameClass"
    :style="avatarStyle"
    :title="avatar?.name || username"
  >

    <div class="avatar-inner">

      <img
        v-if="imageUrl && !imageFailed"
        :src="imageUrl"
        :alt="`Avatar igrača ${username}`"
        :class="{
          'pixel-avatar':
            avatar?.collectionKey === 'pixel_art'
        }"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      >

      <span v-else-if="initials">
        {{ initials }}
      </span>

      <v-icon
        v-else
        icon="mdi-account-outline"
        :size="Math.round(size * 0.55)"
      />

    </div>

  </div>
</template>


<script setup>

import { ref, computed, watch } from 'vue'

import { getAssetUrl }

  from '@/services/assetService'

import { getShopRarity }

  from '@/utils/shopConfig'


const props = defineProps({

  username: {

    type: String,

    default: '',

  },

  avatar: {

    type: Object,

    default: null,

  },

  frame: {

    type: Object,

    default: null,

  },

  size: {

    type: Number,

    default: 42,

  },

})


const imageFailed = ref(false)


const imageUrl = computed(() =>

  getAssetUrl(props.avatar?.imagePath)

)


watch(imageUrl, () => {

  imageFailed.value = false

})


const initials = computed(() =>

  Array.from(props.username.trim())

    .slice(0, 2)

    .join('')

    .toUpperCase()

)


const frameClass = computed(() =>

  props.frame

    ? `frame--${props.frame.styleKey}`

    : 'frame--default'

)


const avatarStyle = computed(() => {

  const color = props.frame

    ? getShopRarity(props.frame.rarity)?.color

    : '#181818'


  return {

    '--avatar-size': `${props.size}px`,

    '--frame-color': color || '#181818',

    '--frame-width':

      `${Math.max(
        1,
        Math.round(props.size * 0.035)
      )}px`,

    '--initial-size':

      `${Math.round(props.size * 0.32)}px`,

  }

})

</script>


<style scoped>

.player-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  width: var(--avatar-size);
  height: var(--avatar-size);

  padding: var(--frame-width);

  background: var(--frame-color);
  border-radius: 50%;

  box-sizing: border-box;
  vertical-align: middle;
}


.avatar-inner {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  height: 100%;

  overflow: hidden;
  border-radius: 50%;

  background: #facc15;
  color: #181818;

  font-size: var(--initial-size);
  font-weight: 700;
}


.avatar-inner img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}


.pixel-avatar {
  image-rendering: pixelated;
}


/* INITIAL FRAME STYLES */

.frame--graphite {
  background: #52525b;
}


.frame--mint {
  background: #6ee7b7;
}


.frame--blue_neon {
  background: #60a5fa;

  box-shadow: 0 0 8px #3b82f6;
}


.frame--purple_aura {
  background: #c084fc;

  box-shadow:
    0 0 8px #a855f7,
    0 0 15px #a855f760;
}


.frame--royal_gold {
  background: linear-gradient(
    135deg,
    #a16207,
    #fef08a,
    #facc15,
    #a16207
  );
}


.frame--infinity {
  background: conic-gradient(
    #fb7185,
    #a855f7,
    #60a5fa,
    #facc15,
    #fb7185
  );

  box-shadow:
    0 0 12px #a855f780;
}

</style>