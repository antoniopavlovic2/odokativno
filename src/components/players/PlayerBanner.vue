<template>
  <div
    class="player-banner"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >

    <div
      v-if="solidColor"
      class="solid-banner"
      :style="{ backgroundColor: solidColor }"
      role="img"
      :aria-label="banner.name"
    ></div>

    <div
      v-else-if="animatedStyle"
      class="animated-banner"
      :class="[
        animatedStyle,
        { 'animated-banner--hover': playback === 'hover',
          'animated-banner--paused': playback === 'paused' }
      ]"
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

import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

import { getAssetUrl }

  from '@/services/assetService'

import { getSolidBannerColor, getAnimatedBannerStyle }

  from '@/utils/bannerStyles'


const props = defineProps({

  banner: {

    type: Object,

    default: null,

  },

  playback: {

    type: String,

    default: 'auto',

    validator: value => ['auto', 'hover', 'paused'].includes(value),

  },

})


const imageFailed = ref(false)

const hovered = ref(false)
const reducedMotion = ref(true)
let motionQuery = null

function syncMotion() {
  reducedMotion.value = !!motionQuery?.matches
}

onMounted(() => {
  if (typeof window.matchMedia === 'function') {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    syncMotion()
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', syncMotion)
    } else {
      motionQuery.addListener(syncMotion)
    }
  } else {
    reducedMotion.value = false
  }
})

onBeforeUnmount(() => {
  if (!motionQuery) return
  if (motionQuery.removeEventListener) {
    motionQuery.removeEventListener('change', syncMotion)
  } else {
    motionQuery.removeListener(syncMotion)
  }
})


const solidColor = computed(() =>

  getSolidBannerColor(props.banner)

)


const animatedStyle = computed(() =>

  getAnimatedBannerStyle(props.banner)

)


// Animated assets embed the poster hash in their filename.
// Both files keep independent content hashes for the existing R2 uploader.
const posterPath = computed(() => {
  const path = props.banner?.imagePath
  if (typeof path !== 'string') return null

  const match = path.match(
    /^(shop\/banners\/animated\/[a-z0-9-]+)-p([a-f0-9]{12})-[a-f0-9]{12}\.webp$/
  )

  return match ? `${match[1]}-poster-${match[2]}.webp` : null
})

const imageUrl = computed(() => {
  const play = !reducedMotion.value && (
    props.playback === 'auto' ||
    (props.playback === 'hover' && hovered.value)
  )

  return getAssetUrl(
    posterPath.value && !play
      ? posterPath.value
      : props.banner?.imagePath
  )
})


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

/* CSS animated banners: only local, allowlisted styles. */
.animated-banner {
  position: absolute;
  inset: 0;
  overflow: hidden;
  isolation: isolate;
  background-color: #181818;
}

.animated-banner::before,
.animated-banner::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.animated_aurora_flow {
  background: linear-gradient(150deg, #07162a, #123b4a, #24173e, #07162a);
}
.animated_aurora_flow::before {
  inset: -55%;
  background: radial-gradient(ellipse at 25% 35%, #39edb5b3, transparent 38%),
    radial-gradient(ellipse at 70% 60%, #775effcc, transparent 42%),
    radial-gradient(ellipse at 50% 15%, #23b8e6aa, transparent 35%);
  filter: blur(12px);
  animation: banner-aurora 12s ease-in-out infinite;
}
.animated_aurora_flow::after {
  background: radial-gradient(circle, #ffffffa0 0 1px, transparent 1.5px) 0 0 / 43px 37px;
  opacity: .42;
}

.animated_soft_waves {
  background: linear-gradient(180deg, #a7dce4, #5188a9 45%, #173854);
}
.animated_soft_waves::before {
  inset: 20% -100% -70% -100%;
  background: repeating-radial-gradient(ellipse at center, #398aadc9 0 9%, #9fd6dccc 10% 13%, #155477bd 14% 19%);
  animation: banner-wave 10s ease-in-out infinite;
}
.animated_soft_waves::after {
  background: linear-gradient(0deg, #0c273c66, transparent 60%);
}

.animated_neon_flow {
  background: #080e20;
}
.animated_neon_flow::before {
  inset: -55%;
  background: repeating-linear-gradient(120deg, transparent 0 26px, #12d5e622 29px, #36e4f5bb 31px, transparent 35px 70px);
  animation: banner-neon 9s linear infinite;
}
.animated_neon_flow::after {
  background: radial-gradient(ellipse at 75% 80%, #8e37e76b, transparent 65%);
}

.animated_pastel_shift {
  background: linear-gradient(115deg, #ffd5c2, #c8b5fa, #99e7e0, #f9d3f2, #ffd5c2);
  background-size: 300% 300%;
  animation: banner-gradient 10s ease-in-out infinite;
}

.animated_silk {
  background: linear-gradient(125deg, #1c1024, #642e56, #281629, #10101d);
}
.animated_silk::before {
  inset: -80%;
  background: repeating-linear-gradient(115deg, transparent 0 11%, #f7acb83b 15%, #ffdfd58c 18%, #85427444 23%, transparent 28%);
  filter: blur(5px);
  animation: banner-silk 10s ease-in-out infinite;
}

.animated_rain {
  background: linear-gradient(180deg, #18253a, #293f55 55%, #102033);
}
.animated_rain::before {
  background-image: repeating-linear-gradient(0deg, transparent 0 36px, #c2e7f575 37px 49px, transparent 50px 72px);
  background-size: 100% 72px;
  mask-image: repeating-linear-gradient(90deg, transparent 0 21px, #000 22px 23px, transparent 24px 43px);
  animation: banner-rain 1.8s linear infinite;
}
.animated_rain::after {
  background: radial-gradient(ellipse at 70% 100%, #82b8d04d, transparent 60%);
}

.animated_floating_lights {
  background: radial-gradient(ellipse at 55% 90%, #4d3658, #192434 65%, #101724);
}
.animated_floating_lights::before {
  inset: -20%;
  background: radial-gradient(circle at 15% 20%, #ffe49dcc 0 2px, #f8cd8455 4px, transparent 10px),
    radial-gradient(circle at 70% 60%, #c5f9d7bb 0 2px, transparent 9px),
    radial-gradient(circle at 42% 85%, #edc3ffcc 0 2px, transparent 8px);
  background-size: 127px 97px, 151px 113px, 93px 87px;
  animation: banner-float 9s ease-in-out infinite;
}

.animated_gradient {
  background: linear-gradient(130deg, #0d254b, #1749a3, #7a2caa, #bb536e, #1a8e9f, #0d254b);
  background-size: 350% 350%;
  animation: banner-gradient 13s ease-in-out infinite;
}

@keyframes banner-aurora {
  0%, 100% { transform: translate(-8%, -3%) rotate(-9deg); }
  50% { transform: translate(8%, 4%) rotate(9deg); }
}
@keyframes banner-wave {
  0%, 100% { transform: translateX(-5%) rotate(-3deg); }
  50% { transform: translateX(5%) rotate(3deg); }
}
@keyframes banner-neon {
  0%, 100% { transform: translate(-9%, 0); }
  50% { transform: translate(9%, 0); }
}
@keyframes banner-gradient {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
@keyframes banner-silk {
  0%, 100% { transform: translate(-8%, 0) rotate(-7deg); }
  50% { transform: translate(8%, 0) rotate(7deg); }
}
@keyframes banner-rain {
  from { background-position: 0 0; }
  to { background-position: 0 72px; }
}
@keyframes banner-float {
  0%, 100% { transform: translate(-2%, 3%); opacity: .75; }
  50% { transform: translate(2%, -3%); opacity: 1; }
}

.animated-banner--hover,
.animated-banner--hover::before,
.animated-banner--hover::after,
.animated-banner--paused,
.animated-banner--paused::before,
.animated-banner--paused::after {
  animation-play-state: paused;
}

@media (hover: hover) and (pointer: fine) {
  .player-banner:hover .animated-banner--hover,
  .player-banner:hover .animated-banner--hover::before,
  .player-banner:hover .animated-banner--hover::after {
    animation-play-state: running;
  }
}

@media (prefers-reduced-motion: reduce) {
  .animated-banner,
  .animated-banner::before,
  .animated-banner::after {
    animation: none !important;
  }
}

</style>
