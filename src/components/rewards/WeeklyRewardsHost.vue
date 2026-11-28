<template>

  <WeeklyRewardsDialog
    v-if="canLoad && reward && !deferred"
    :model-value="true"
    :reward="reward"
    :saving="saving"
    :error-message="errorMessage"
    @confirm="confirmReward"
    @later="showLater"
  />

</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from 'vue'

import { useRoute } from 'vue-router'

import { useAuthStore }
  from '@/stores/authStore'

import { useProgressionStore }
  from '@/stores/progressionStore'

import { useWalletStore }
  from '@/stores/walletStore'

import {
  getMyPendingWeeklyReward,
  acknowledgeWeeklyReward,
} from '@/services/weeklyRewardService'

import WeeklyRewardsDialog
  from './WeeklyRewardsDialog.vue'

const route = useRoute()

const authStore = useAuthStore()

const progressionStore =
  useProgressionStore()

const walletStore = useWalletStore()

// =========================================
// STANJE
// =========================================

const reward = ref(null)

const loading = ref(false)

const saving = ref(false)

const deferred = ref(false)

const errorMessage = ref('')

let requestId = 0

let refreshTimer = null

// =========================================
// PROVJERA PRISTUPA
// =========================================

const canLoad = computed(() =>

  route.path === '/' &&

  authStore.initialized &&

  authStore.isAuthenticated &&

  Boolean(authStore.userId) &&

  !authStore.isRecovery &&

  !authStore.user?.is_anonymous

)

// =========================================
// PROVJERA AKTUALNOG ZAHTJEVA
// =========================================

function isCurrent(request, userId) {

  return (

    request === requestId &&

    userId === authStore.userId &&

    canLoad.value

  )

}

// =========================================
// DOHVAT NEVIĐENE NAGRADE
// =========================================

async function loadPendingReward() {

  if (

    !canLoad.value ||

    document.hidden ||

    loading.value ||

    saving.value ||

    reward.value ||

    deferred.value

  ) {

    return

  }

  const request = ++requestId

  const userId = authStore.userId

  loading.value = true

  errorMessage.value = ''

  try {

    const data =
      await getMyPendingWeeklyReward()

    if (!isCurrent(request, userId)) {
      return
    }

    if (!data) return

    if (

      !data.weekStart ||

      !data.weekEnd ||

      !Number.isFinite(
        Number(data.xpAwarded)
      ) ||

      !Number.isFinite(
        Number(data.totalCoins)
      )

    ) {

      throw new Error(
        'Neispravni podaci tjedne nagrade.'
      )

    }

    reward.value = data

    // XP i O-Coinsi već su dodijeljeni.
    // Osvježavamo prikaz stvarnog stanja.

    void Promise.allSettled([

      progressionStore.loadProgress(),

      walletStore.refresh(),

    ])

  } catch (error) {

    if (!isCurrent(request, userId)) {
      return
    }

    console.error(
      '[WEEKLY REWARDS]',
      error
    )

  } finally {

    if (request === requestId) {

      loading.value = false

    }

  }

}

// =========================================
// POTVRDA PREGLEDA
// =========================================

async function confirmReward() {

  if (

    !reward.value ||

    !canLoad.value ||

    saving.value

  ) {

    return

  }

  const request = requestId

  const userId = authStore.userId

  const weekStart = reward.value.weekStart

  saving.value = true

  errorMessage.value = ''

  let acknowledged = false

  try {

    await acknowledgeWeeklyReward(
      weekStart
    )

    if (!isCurrent(request, userId)) {
      return
    }

    reward.value = null

    acknowledged = true

  } catch (error) {

    if (!isCurrent(request, userId)) {
      return
    }

    console.error(
      '[WEEKLY REWARD ACKNOWLEDGE]',
      error
    )

    errorMessage.value =

      'Potvrda nije uspjela. ' +
      'Pokušaj ponovno.'

  } finally {

    if (request === requestId) {

      saving.value = false

    }

  }

  // Ako postoji još neviđenih nagrada,
  // dohvaćamo sljedeću.

  if (

    acknowledged &&

    isCurrent(request, userId)

  ) {

    void loadPendingReward()

  }

}

// =========================================
// PRIKAŽI KASNIJE
// =========================================

function showLater() {

  if (saving.value) return

  deferred.value = true

}

// =========================================
// RESET STANJA
// =========================================

function reset() {

  requestId++

  reward.value = null

  loading.value = false

  saving.value = false

  deferred.value = false

  errorMessage.value = ''

}

// =========================================
// PROMJENA RUTE ILI KORISNIKA
// =========================================

watch(

  [

    canLoad,

    () => authStore.userId,

  ],

  () => {

    reset()

    if (canLoad.value) {

      void loadPendingReward()

    }

  },

  {

    immediate: true,

    flush: 'sync',

  }

)

// =========================================
// POVREMENA PROVJERA
// =========================================

function handleVisibilityChange() {

  if (!document.hidden) {

    void loadPendingReward()

  }

}

onMounted(() => {

  refreshTimer = window.setInterval(

    () => {

      if (!document.hidden) {

        void loadPendingReward()

      }

    },

    60000

  )

  document.addEventListener(

    'visibilitychange',

    handleVisibilityChange

  )

})

onBeforeUnmount(() => {

  reset()

  window.clearInterval(refreshTimer)

  document.removeEventListener(

    'visibilitychange',

    handleVisibilityChange

  )

})
</script>