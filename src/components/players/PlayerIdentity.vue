<template>
  <v-overlay
    v-model="hoverOpen"
    :open-on-hover="canHover && enableHover"
    :open-on-click="false"
    :open-on-focus="false"
    :open-delay="350"
    :close-delay="200"
    :close-on-back="false"
    :scrim="false"
    :offset="8"
    location="bottom start"
    location-strategy="connected"
    scroll-strategy="reposition"
  >

    <!-- AKTIVATOR HOVER KARTICE -->

    <template #activator="{ props: activatorProps }">

      <router-link
        v-bind="activatorProps"
        :to="{
          name: 'public-player',
          params: {
            username,
          },
        }"
        class="player-identity"
        :class="[
          'identity-' + variant,
          'identity-place-' + player.placement,
        ]"
        :aria-label="profileLabel"
        @click="hoverOpen = false"
        @keydown.esc="hoverOpen = false"
      >

        <!-- AVATAR -->

        <div
          v-if="showAvatar"
          class="identity-avatar"
          :class="{
            'identity-avatar--custom':
              cosmeticAppearance?.avatar || cosmeticAppearance?.frame
          }"
          aria-hidden="true"
        >

          <PlayerAvatar
            v-if="cosmeticAppearance?.avatar || cosmeticAppearance?.frame"
            :username="username"
            :avatar="cosmeticAppearance?.avatar"
            :frame="cosmeticAppearance?.frame"
            :size="avatarSize"
          />

          <span v-else>{{ initial }}</span>

        </div>

        <!-- IDENTITET -->

        <div class="identity-details">

          <div class="identity-name-row">

            <strong class="identity-name">

              {{ username }}

            </strong>

            <span
              v-if="isMe"
              class="me-label"
            >

              TI

            </span>

          </div>

          <PlayerCosmeticTitle
            v-if="cosmeticAppearance?.title"
            :title="cosmeticAppearance.title"
          />

          <!-- LEVEL -->

          <div class="identity-level">

            <LevelBadge
              v-if="level !== null"
              :level="level"
              :size="
                variant === 'podium'
                  ? 'normal'
                  : 'small'
              "
            />

            <span
              v-else
              class="unknown-level"
            >

              LVL —

            </span>

          </div>

        </div>

      </router-link>

    </template>

    <!-- HOVER KARTICA -->

    <PlayerHoverCard
      v-if="hoverOpen"
      :player="player"
      @navigate="hoverOpen = false"
    />

  </v-overlay>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue'

import LevelBadge
  from '@/components/progression/LevelBadge.vue'

import PlayerHoverCard
  from './PlayerHoverCard.vue'

import PlayerAvatar from './PlayerAvatar.vue'
import PlayerCosmeticTitle from './PlayerCosmeticTitle.vue'
import { injectPlayerAppearances } from '@/composables/usePlayerAppearances'

// =========================================
// PROPS
// =========================================

const props = defineProps({

  player: {
    type: Object,
    required: true,
  },

  variant: {
    type: String,
    default: 'row',

    validator: value =>
      ['row', 'podium'].includes(value),
  },

  isMe: {
    type: Boolean,
    default: false,
  },

  showAvatar: {
    type: Boolean,
    default: true,
  },

  enableHover: {
    type: Boolean,
    default: true,
  },

})

// =========================================
// KOZMETIČKI PREDMETI
// =========================================

const appearanceBatch = injectPlayerAppearances()

const cosmeticAppearance = computed(() =>
  appearanceBatch.appearanceFor(props.player?.username)
)

const avatarSize = computed(() => {
  if (props.variant !== 'podium') return 40
  return Number(props.player.placement) === 1 ? 78 : 64
})

// =========================================
// HOVER STANJE
// =========================================

const hoverOpen = ref(false)

const canHover = ref(false)

let hoverMediaQuery = null

// =========================================
// KORISNIČKO IME
// =========================================

const username = computed(() =>

  props.player?.username || 'Igrač'

)

const initial = computed(() =>

  Array.from(username.value)[0]
    .toUpperCase()

)

// =========================================
// STVARNI LEVEL
// =========================================

const level = computed(() => {

  const value = Number(
    props.player?.level
  )

  if (
    !Number.isInteger(value) ||
    value < 1
  ) {

    return null

  }

  return value

})

// =========================================
// PRISTUPAČNOST
// =========================================

const profileLabel = computed(() =>

  'Pogledaj profil igrača ' +

  username.value +

  (
    level.value !== null

      ? ', level ' + level.value

      : ''
  )

)

// =========================================
// DETEKCIJA MIŠA I TOUCH EKRANA
// =========================================

function updateHoverCapability() {

  canHover.value = Boolean(
    hoverMediaQuery?.matches
  )

  if (!canHover.value) {

    hoverOpen.value = false

  }

}

onMounted(() => {

  hoverMediaQuery = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  )

  updateHoverCapability()

  if (hoverMediaQuery.addEventListener) {

    hoverMediaQuery.addEventListener(
      'change',
      updateHoverCapability
    )

  } else {

    hoverMediaQuery.addListener(
      updateHoverCapability
    )

  }

})

// =========================================
// PROMJENA IGRAČA
// =========================================

watch(

  [
    username,
    () => props.enableHover,
  ],

  () => {

    hoverOpen.value = false

  }

)

// =========================================
// CLEANUP
// =========================================

onBeforeUnmount(() => {

  hoverOpen.value = false

  if (!hoverMediaQuery) return

  if (hoverMediaQuery.removeEventListener) {

    hoverMediaQuery.removeEventListener(
      'change',
      updateHoverCapability
    )

  } else {

    hoverMediaQuery.removeListener(
      updateHoverCapability
    )

  }

  hoverMediaQuery = null

})
</script>

<style scoped>
/* =========================================
   IDENTITET IGRAČA
========================================= */

.player-identity {
  display: flex;
  align-items: center;
  gap: 10px;

  min-width: 0;

  color: #181818;
  text-decoration: none;

  border-radius: 8px;
  cursor: pointer;
}

/* =========================================
   AVATAR
========================================= */

.identity-avatar {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 40px;
  height: 40px;

  background: #edeae0;

  border: 1px solid #d8d5ca;
  border-radius: 50%;

  font-size: 17px;
  font-weight: 700;

  flex-shrink: 0;

  transition:
    transform 180ms ease,
    border-color 180ms ease;
}

/* =========================================
   DETALJI IGRAČA
========================================= */

.identity-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 5px;

  min-width: 0;
  max-width: 100%;
}

.identity-name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;

  gap: 5px;
  max-width: 100%;
}

.identity-name {
  font-size: 14px;
  font-weight: 700;

  overflow-wrap: anywhere;

  transition: color 150ms ease;
}

/* =========================================
   LEVEL
========================================= */

.identity-level {
  display: flex;
  align-items: center;
}

.unknown-level {
  color: #66645d;
  font-size: 10px;
  font-weight: 700;
}

/* =========================================
   VLASTITI IGRAČ
========================================= */

.me-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 2px 6px;

  background: #facc15;
  color: #181818;

  border-radius: 4px;

  font-size: 9px;
  font-weight: 700;
}

/* =========================================
   HOVER EFEKT
========================================= */

@media (hover: hover) and (pointer: fine) {

  .player-identity:hover .identity-name {
    color: #a16207;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .player-identity:hover .identity-avatar {
    transform: scale(1.06);
    border-color: #a16207;
  }

}

/* =========================================
   NAVIGACIJA TIPKOVNICOM
========================================= */

.player-identity:focus-visible {
  outline: 2px solid #a16207;
  outline-offset: 4px;
}

/* =========================================
   PODIUM
========================================= */

.identity-podium {
  flex-direction: column;
  align-items: center;

  gap: 10px;
  width: 100%;

  text-align: center;
}

.identity-podium .identity-details {
  align-items: center;
}

.identity-podium .identity-name-row {
  justify-content: center;
}

.identity-podium .identity-avatar {
  width: 64px;
  height: 64px;

  border: 2px solid #181818;

  font-size: 28px;
}

.identity-podium .identity-name {
  font-size: 17px;
}

/* =========================================
   MEDALJE
========================================= */

.identity-podium.identity-place-1
.identity-avatar {
  width: 78px;
  height: 78px;

  background: #facc15;
  font-size: 36px;
}

.identity-podium.identity-place-2
.identity-avatar {
  background: #d8d8d8;
}

.identity-podium.identity-place-3
.identity-avatar {
  background: #deb38a;
}

/* =========================================
   PERSONALIZIRANI AVATAR
========================================= */

.player-identity .identity-avatar.identity-avatar--custom {
  background: transparent;
  border: 0;
}

.identity-avatar--custom :deep(.player-avatar) {
  width: 100%;
  height: 100%;
}

/* =========================================
   MOBITELI
========================================= */

@media (max-width: 600px) {

  .identity-row {
    gap: 6px;
  }

  .identity-row .identity-avatar {
    width: 28px;
    height: 28px;

    font-size: 12px;
  }

  .identity-name {
    font-size: 12px;
  }

  .identity-podium .identity-avatar {
    width: 48px;
    height: 48px;

    font-size: 21px;
  }

  .identity-podium.identity-place-1
  .identity-avatar {
    width: 60px;
    height: 60px;

    font-size: 28px;
  }

  .identity-podium .identity-name {
    font-size: 12px;
  }

  .identity-podium :deep(.level-badge) {
    font-size: 10px;
    padding: 3px 6px;
  }

}

/* =========================================
   VRLO USKI MOBITELI
========================================= */

@media (max-width: 380px) {

  .identity-row .identity-avatar {
    display: none;
  }

}

/* =========================================
   SMANJENE ANIMACIJE
========================================= */

@media (prefers-reduced-motion: reduce) {

  .identity-avatar,
  .identity-name {
    transition: none;
  }

  .player-identity:hover .identity-avatar {
    transform: none;
  }

}
</style>
