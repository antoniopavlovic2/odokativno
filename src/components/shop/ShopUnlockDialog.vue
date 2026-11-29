<template>
  <v-dialog
    :model-value="modelValue"
    max-width="460"
    @update:model-value="closeDialog"
  >

    <div
      v-if="modelValue && reward"
      :key="animationKey"
      class="unlock-dialog"
      :class="`unlock--${reward.rarity}`"
      :style="{
        '--glow': animation.color,
        '--reveal-duration': `${animation.duration}ms`
      }"
    >

<!-- CLOSE -->

      <v-btn
        icon="mdi-close"
        variant="text"
        size="small"
        class="close-button"
        aria-label="Zatvori"
        @click="closeDialog(false)"
      />


<!-- ADMIN PREVIEW -->

      <div
        v-if="preview"
        class="preview-label"
      >
        ADMIN PREVIEW
      </div>


<!-- HEADER -->

      <div class="unlock-eyebrow">
        NOVI PREDMET
      </div>

      <h2 class="unlock-heading">
        OTKLJUČANO<span>!</span>
      </h2>


<!-- ANIMATION STAGE -->

      <div class="unlock-stage">

        <div class="ambient-glow" />

        <div
          v-if="animation.rings >= 2"
          class="light-rays"
        />

        <div
          v-for="ring in animation.rings"
          :key="`ring-${ring}`"
          class="orbit-ring"
          :style="{
            '--ring-size': `${148 + ring * 28}px`,
            '--ring-delay': `${ring * 130}ms`,
            '--ring-rotation': `${ring * 65}deg`
          }"
        />


<!-- PARTICLES -->

        <span
          v-for="particle in particles"
          :key="particle.id"
          class="reward-particle"
          :style="particle.style"
        />


<!-- ITEM -->

        <div
          class="revealed-item"
          :class="{
            'revealed-item--frame': reward.itemType === 'frame',
            'revealed-item--title': reward.itemType === 'title',
            'revealed-item--banner': reward.itemType === 'banner'
          }"
        >

          <PlayerAvatar
            v-if="reward.itemType === 'frame'"
            username="OD"
            :avatar="equipmentStore.avatar"
            :frame="cosmeticReward"
            :size="112"
          />

          <PlayerBanner
            v-else-if="reward.itemType === 'banner'"
            :banner="cosmeticReward"
            class="revealed-banner"
          />

          <img
            v-else-if="reward.itemType !== 'title' && imageUrl && !imageFailed"
            :src="imageUrl"
            :alt="reward.name"
            class="revealed-image"
            :class="{
              'pixel-image':
                reward.collectionKey === 'pixel_art'
            }"
            @error="imageFailed = true"
          >

          <div
            v-else-if="reward.itemType === 'title'"
            class="revealed-title"
          >
            <PlayerCosmeticTitle :title="cosmeticReward" />
          </div>

          <v-icon
            v-else
            :icon="rewardIcon"
            size="70"
          />

        </div>

      </div>


<!-- ITEM DETAILS -->

      <div class="reveal-details">

        <div class="unlock-rarity">

          <span class="rarity-dot" />

          {{ rarity.label || reward.rarity }}

        </div>

        <h3 class="reward-name">
          {{ reward.name }}
        </h3>

        <p class="reward-caption">
          {{
            preview

              ? 'Ovo je testni prikaz animacije.'

              : 'Predmet je dodan u tvoj inventar.'
          }}
        </p>

      </div>


<!-- COIN BREAKDOWN -->

      <div class="unlock-summary">

        <div class="summary-row">

          <span>Potrošeno</span>

          <strong class="coins-spent">
            −{{ formatCoins(reward.pricePaid) }} O
          </strong>

        </div>

        <div class="summary-row">

          <span>Preostalo stanje</span>

          <strong>
            {{ formatCoins(reward.balanceAfter) }} O
          </strong>

        </div>

      </div>


<!-- CREDITS -->

      <div
        v-if="reward.imageCredit"
        class="reward-credits"
      >
        {{ reward.imageCredit }} ·
        {{ reward.imageLicense }}

        <a
          v-if="sourceUrl"
          :href="sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          Izvor
        </a>
      </div>


<!-- ACTIONS -->

      <v-btn
        block
        flat
        class="unlock-button"
        @click="closeDialog(false)"
      >
        {{ preview ? 'Zatvori preview' : 'Odlično!' }}
      </v-btn>

      <v-btn
        v-if="!preview"
        block
        variant="text"
        class="inventory-button mt-2"
        @click="$emit('inventory')"
      >
        <v-icon start size="18">
          mdi-package-variant
        </v-icon>

        Otvori moj inventar

      </v-btn>

    </div>

  </v-dialog>
</template>


<script setup>

import { computed, ref, watch } from 'vue'

import { useSettingsStore }
  from '@/stores/settingsStore'

import { getAssetUrl }
  from '@/services/assetService'

import { playRewardSound }
  from '@/services/rewardSoundService'

import { getShopRarity }
  from '@/utils/shopConfig'

import { getShopAnimation }
  from '@/utils/shopAnimationConfig'

import { useEquipmentStore }
  from '@/stores/equipmentStore'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerBanner
  from '@/components/players/PlayerBanner.vue'

import PlayerCosmeticTitle
  from '@/components/players/PlayerCosmeticTitle.vue'


const props = defineProps({

  modelValue: {
    type: Boolean,
    default: false,
  },

  reward: {
    type: Object,
    default: null,
  },

  preview: {
    type: Boolean,
    default: false,
  },

})


const emit = defineEmits([

  'update:modelValue',
  'inventory',

])


const settingsStore = useSettingsStore()

const equipmentStore = useEquipmentStore()


// PURCHASE RESPONSE USES itemCode INSTEAD OF code

const cosmeticReward = computed(() => {

  if (!props.reward) return null

  const code = props.reward.code || props.reward.itemCode

  let collectionKey = props.reward.collectionKey

  // PURCHASE RESPONSE MAY NOT INCLUDE collectionKey

  if (!collectionKey && props.reward.itemType === 'banner') {

    if (code?.startsWith('banner_solid_')) {

      collectionKey = 'solid_colors'

    } else if (props.reward.imagePath?.startsWith('shop/banners/pixel-art/')) {

      collectionKey = 'pixel_art'

    } else if (props.reward.imagePath?.startsWith('shop/banners/animated/')) {

      collectionKey = 'animated'

    }

  }

  return {
    ...props.reward,
    code,
    collectionKey,
  }

})

const animationKey = ref(0)
const imageFailed = ref(false)


const animation = computed(() =>

  getShopAnimation(props.reward?.rarity)

)


const rarity = computed(() =>

  getShopRarity(props.reward?.rarity) || {}

)


const imageUrl = computed(() =>

  getAssetUrl(props.reward?.imagePath)

)


const rewardIcon = computed(() => {

const icons = {

    avatar: 'mdi-account-circle-outline',
    banner: 'mdi-image-outline',
    frame: 'mdi-image-frame',
    title: 'mdi-format-title',

  }

  return props.reward?.icon ||

    icons[props.reward?.itemType] ||

    'mdi-gift-outline'

})


const sourceUrl = computed(() => {

  try {

const url = new URL(
      props.reward?.imageSourceUrl
    )

    return url.protocol === 'https:'
      ? url.href
      : ''

  } catch {

    return ''

  }

})


// PARTICLES

const particles = computed(() => {

  return Array.from({

    length: animation.value.particles,

  }, (_, index) => {

const angle = index * 2.399963

const distance = 70 + (index % 5) * 17

const x = Math.cos(angle) * distance
const y = Math.sin(angle) * distance

    return {

      id: index,

      style: {

        '--particle-x': `${x}px`,
        '--particle-y': `${y}px`,

        '--particle-size':
          `${3 + index % 5}px`,

        '--particle-delay':
          `${index % 8 * 40}ms`,

        '--particle-color':

          index % 4 === 0

            ? '#FFFFFF'

            : animation.value.color,

      },

    }

  })

})


// HELPERS

function formatCoins(value) {

  return Number(value || 0)
    .toLocaleString('hr-HR')

}


function closeDialog(value) {

  emit('update:modelValue', value)

}


// START ANIMATION

watch(

  () => props.modelValue,

async (opened) => {

    if (!opened || !props.reward) return

    animationKey.value++
    imageFailed.value = false

    if (!settingsStore.soundEnabled) return

    try {

      await playRewardSound(

        animation.value.sound,

        settingsStore.soundEnabled

      )

    } catch (error) {

      console.warn(
        '[SHOP REWARD SOUND]',
        error
      )

    }

  },

  {
    immediate: true,
    flush: 'post',
  }

)

</script>


<style scoped>

.unlock-dialog {
  position: relative;
  overflow: hidden;

  padding: 28px 24px 20px;

  background: #121216;
  color: #fffdf6;

  border: 2px solid var(--glow);
  border-radius: 24px;

  box-shadow:
    0 0 45px color-mix(
      in srgb,
      var(--glow) 20%,
      transparent
    );

  text-align: center;
}


/* HEADER */

.close-button {
  position: absolute;
  top: 9px;
  right: 9px;
  z-index: 5;
  color: #d4d4d8;
}


.preview-label {
  display: inline-block;
  padding: 4px 10px;
  margin-bottom: 12px;

  background: #27272a;
  color: #facc15;

  border-radius: 6px;

  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}


.unlock-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;

  color: var(--glow);
}


.unlock-heading {
  margin-top: 5px;

  font-size: clamp(27px, 7vw, 38px);
  font-weight: 700;
  letter-spacing: -1px;
}


.unlock-heading span {
  color: var(--glow);
}


/* STAGE */

.unlock-stage {
  position: relative;
  isolation: isolate;

  display: flex;
  align-items: center;
  justify-content: center;

  height: 225px;

  margin: 8px 0;

  overflow: hidden;
}


.ambient-glow {
  position: absolute;
  z-index: -1;

  width: 260px;
  height: 260px;

  background: radial-gradient(
    circle,
    var(--glow),
    transparent 68%
  );

  opacity: 0.28;

  animation:
    glow-reveal var(--reveal-duration) ease-out both;
}


.light-rays {
  position: absolute;
  z-index: -1;

  width: 300px;
  height: 300px;

  background: repeating-conic-gradient(
    from 15deg,
    transparent 0deg 15deg,
    var(--glow) 15deg 17deg,
    transparent 17deg 30deg
  );

  mask-image: radial-gradient(
    circle,
    transparent 15%,
    #000 45%,
    transparent 72%
  );

  opacity: 0.18;

  animation:
    rays-reveal var(--reveal-duration) ease-out both;
}


.orbit-ring {
  position: absolute;

  width: var(--ring-size);
  height: var(--ring-size);

  border: 1px solid var(--glow);
  border-radius: 50%;

  opacity: 0.35;

  animation:
    ring-reveal var(--reveal-duration)
    ease-out var(--ring-delay) both;
}


/* PARTICLES */

.reward-particle {
  position: absolute;
  top: 50%;
  left: 50%;

  width: var(--particle-size);
  height: var(--particle-size);

  border-radius: 2px;

  background: var(--particle-color);

  box-shadow:
    0 0 7px var(--particle-color);

  pointer-events: none;

  opacity: 0;

  animation:
    particle-burst var(--reveal-duration)
    ease-out var(--particle-delay) both;
}


/* REVEALED ITEM */

.revealed-item {
  position: relative;
  z-index: 2;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 132px;
  height: 132px;

  background: #18181b;
  color: var(--glow);

  border: 3px solid var(--glow);
  border-radius: 50%;

  box-shadow:
    0 0 28px var(--glow),
    inset 0 0 16px #00000060;

  overflow: hidden;

  animation:
    item-reveal var(--reveal-duration)
    cubic-bezier(0.16, 1, 0.3, 1) both;
}


.revealed-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}


.pixel-image {
  image-rendering: pixelated;
}


.revealed-title {
  padding: 12px;
  font-size: 17px;
  font-weight: 700;
}


/* DETAILS */

.reveal-details {
  animation:
    details-reveal 450ms ease-out both;
}


.unlock-rarity {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;

  color: var(--glow);
}


.rarity-dot {
  width: 7px;
  height: 7px;

  border-radius: 50%;
  background: var(--glow);
}


.reward-name {
  margin-top: 8px;
  font-size: 27px;
  font-weight: 700;
}


.reward-caption {
  margin-top: 5px;
  font-size: 13px;
  color: #a1a1aa;
}


/* SUMMARY */

.unlock-summary {
  margin: 22px 0 16px;
  padding: 13px 15px;

  background: #27272a;

  border: 1px solid #3f3f46;
  border-radius: 12px;
}


.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 5px 0;

  font-size: 13px;
}


.summary-row span {
  color: #d4d4d8;
}


.coins-spent {
  color: #facc15;
}


.reward-credits {
  color: #a1a1aa;
  font-size: 10px;

  margin-bottom: 12px;
}


.reward-credits a {
  color: #d4d4d8;
}


/* ACTIONS */

.unlock-button {
  min-height: 48px;

  background: #facc15 !important;
  color: #181818 !important;

  border-radius: 10px;

  font-weight: 700;
  letter-spacing: 0;
}


.inventory-button {
  color: #d4d4d8;
  letter-spacing: 0;
}


/* ANIMATIONS */

@keyframes item-reveal {

  0% {
    transform: scale(0.3) rotate(-12deg);
    opacity: 0;
  }

  55% {
    transform: scale(1.12) rotate(3deg);
    opacity: 1;
  }

  100% {
    transform: scale(1) rotate(0);
    opacity: 1;
  }

}


@keyframes glow-reveal {

  0% {
    transform: scale(0.4);
    opacity: 0;
  }

  60% {
    transform: scale(1.25);
    opacity: 0.55;
  }

  100% {
    transform: scale(1);
    opacity: 0.28;
  }

}


@keyframes rays-reveal {

  from {
    transform: rotate(-40deg) scale(0.5);
    opacity: 0;
  }

  to {
    transform: rotate(30deg) scale(1);
    opacity: 0.18;
  }

}


@keyframes ring-reveal {

  from {
    transform: scale(0.45)
      rotate(var(--ring-rotation));

    opacity: 0;
  }

  to {
    transform: scale(1)
      rotate(var(--ring-rotation));

    opacity: 0.35;
  }

}


@keyframes particle-burst {

  0% {
    transform:
      translate(-50%, -50%) scale(0);

    opacity: 0;
  }

  20% {
    opacity: 1;
  }

  75% {
    opacity: 0.8;
  }

  100% {
    transform:
      translate(
        var(--particle-x),
        var(--particle-y)
      )
      rotate(180deg);

    opacity: 0;
  }

}


@keyframes details-reveal {

  from {
    transform: translateY(8px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }

}


/* MOBILE */

@media (max-width: 600px) {

  .unlock-dialog {
    padding: 24px 18px 18px;
  }

  .unlock-stage {
    height: 200px;
  }

  .reward-name {
    font-size: 23px;
  }

}


/* ACCESSIBILITY */

@media (prefers-reduced-motion: reduce) {

  .revealed-item,
  .ambient-glow,
  .orbit-ring,
  .light-rays,
  .reveal-details {
    animation: none !important;
  }

  .reward-particle {
    display: none;
  }

}

/* COSMETIC REVEAL PREVIEWS */

.revealed-item--frame {
  background: transparent;
  border: 0;
  box-shadow: none;
  overflow: visible;
}

.revealed-item--banner {
  width: 100%;
  max-width: 300px;
  height: auto;
  border-radius: 12px;
}

.revealed-banner {
  min-height: 0;
  max-height: none;
}

.revealed-item--title {
  width: 100%;
  max-width: 280px;
  height: auto;
  min-height: 68px;
  background: transparent;
  border: 0;
  border-radius: 12px;
  box-shadow: none;
  overflow: visible;
}

.revealed-item--title .revealed-title {
  min-width: 0;
  max-width: 100%;
}

.revealed-item--title :deep(.cosmetic-title) {
  font-size: 17px;
  padding: 8px 12px;
}

</style>
