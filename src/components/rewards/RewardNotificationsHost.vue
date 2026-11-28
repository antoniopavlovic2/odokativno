<template>

  <!-- TJEDNA NAGRADA -->

  <WeeklyRewardsDialog
    v-if="
      canShow &&
      notification?.type === 'weekly' &&
      !deferred
    "
    :key="notification.reward.weekStart"
    :model-value="true"
    :reward="notification.reward"
    :saving="saving"
    :error-message="errorMessage"
    @confirm="confirmReward"
    @later="showLater"
  />

  <!-- ACHIEVEMENT -->

  <AchievementUnlockDialog
    v-else-if="
      canShow &&
      notification?.type === 'achievement' &&
      !deferred
    "
    :key="notification.reward.code"
    :model-value="true"
    :reward="notification.reward"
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

import {
  syncMyAchievements,
  getMyPendingAchievement,
  acknowledgeAchievement,
} from '@/services/achievementService'

import WeeklyRewardsDialog
  from '@/components/rewards/WeeklyRewardsDialog.vue'

import AchievementUnlockDialog
  from '@/components/achievements/AchievementUnlockDialog.vue'

const route = useRoute()

const authStore = useAuthStore()

const progressionStore =
  useProgressionStore()

const walletStore = useWalletStore()

// STANJE

const notification = ref(null)

const loading = ref(false)

const saving = ref(false)

const deferred = ref(false)

const errorMessage = ref('')

let requestId = 0

let refreshTimer = null

let disposed = false

// AUTENTIFIKACIJA

const canSync = computed(() =>

  authStore.initialized &&

  authStore.isAuthenticated &&

  Boolean(authStore.userId) &&

  !authStore.isRecovery &&

  !authStore.user?.is_anonymous

)

const canShow = computed(() =>

  canSync.value && route.path === '/'

)

function isCurrent(request, userId) {

  return (

    !disposed &&

    request === requestId &&

    userId === authStore.userId &&

    canShow.value

  )

}

// OSVJEŽAVANJE XP-a I NOVČANIKA

function refreshBalances(userId) {

  if (

    disposed ||

    !canSync.value ||

    authStore.userId !== userId

  ) {
    return
  }

  void Promise.allSettled([

    progressionStore.loadProgress(),

    walletStore.refresh(),

  ])

}

// PROVJERA POSTIGNUĆA

async function synchronizeAchievements() {

  if (!canSync.value || disposed) {
    return
  }

  const userId = authStore.userId

  try {

    const count = await syncMyAchievements()

    if (count > 0) {

      refreshBalances(userId)

    }

  } catch (error) {

    console.error(
      '[ACHIEVEMENT SYNC]',
      error
    )

  }

}

// DOHVAT NAGRADA

async function checkRewards(sync = true) {

  if (

    !canShow.value ||

    disposed ||

    document.hidden ||

    loading.value ||

    saving.value ||

    deferred.value ||

    notification.value

  ) {
    return
  }

  const request = ++requestId

  const userId = authStore.userId

  loading.value = true

  errorMessage.value = ''

  try {

    // Provjeravamo stvarne achievement uvjete.

    if (sync) {

      await synchronizeAchievements()

    }

    if (!isCurrent(request, userId)) {
      return
    }

    // TJEDNE NAGRADE IMAJU PREDNOST

    const weeklyReward =
      await getMyPendingWeeklyReward()

    if (!isCurrent(request, userId)) {
      return
    }

    if (weeklyReward) {

      notification.value = {

        type: 'weekly',

        reward: weeklyReward,

      }

      refreshBalances(userId)

      return

    }

    // POSTIGNUĆA

    const achievement =
      await getMyPendingAchievement()

    if (!isCurrent(request, userId)) {
      return
    }

    if (achievement) {

      notification.value = {

        type: 'achievement',

        reward: achievement,

      }

      refreshBalances(userId)

    }

  } catch (error) {

    if (!isCurrent(request, userId)) {
      return
    }

    console.error(
      '[REWARD NOTIFICATIONS]',
      error
    )

  } finally {

    if (request === requestId) {

      loading.value = false

    }

  }

}

// POTVRDA PREGLEDA

async function confirmReward() {

  if (

    !notification.value ||

    saving.value ||

    !canShow.value

  ) {
    return
  }

  const request = requestId

  const userId = authStore.userId

  const current = notification.value

  saving.value = true

  errorMessage.value = ''

  let acknowledged = false

  try {

    if (current.type === 'weekly') {

      await acknowledgeWeeklyReward(
        current.reward.weekStart
      )

    } else {

      await acknowledgeAchievement(
        current.reward.code
      )

    }

    if (!isCurrent(request, userId)) {
      return
    }

    notification.value = null

    acknowledged = true

  } catch (error) {

    if (!isCurrent(request, userId)) {
      return
    }

    console.error(
      '[REWARD ACKNOWLEDGE]',
      error
    )

    errorMessage.value =
      'Potvrda nije uspjela. Pokušaj ponovno.'

  } finally {

    if (request === requestId) {

      saving.value = false

    }

  }

  // Dohvaćamo sljedeću neviđenu nagradu.

  if (

    acknowledged &&

    isCurrent(request, userId)

  ) {

    void checkRewards(false)

  }

}

// ODGODA

function showLater() {

  if (saving.value) return

  deferred.value = true

}

// RESET

function reset() {

  requestId++

  notification.value = null

  loading.value = false

  saving.value = false

  deferred.value = false

  errorMessage.value = ''

}

// POČETNA STRANICA I PROMJENA KORISNIKA

watch(

  [
    canShow,
    () => authStore.userId,
  ],

  () => {

    reset()

    if (canShow.value) {

      void checkRewards()

    }

  },

  {
    immediate: true,
    flush: 'sync',
  }

)

// NAKON NAPUŠTANJA DNEVNIH REZULTATA

watch(

  () => route.path,

  (path, previousPath) => {

    if (

      previousPath === '/rezultati' &&

      path !== '/' &&

      canSync.value

    ) {

      // Ako igrač ode na rang-listu, profil
      // ili drugu stranicu, svejedno
      // provjeravamo njegova postignuća.

      // Povratak na početnu već obrađuje
      // prethodni watcher.

      void synchronizeAchievements()

    }

  }

)

// POVREMENO OSVJEŽAVANJE

function handleVisibilityChange() {

  if (!document.hidden) {

    void checkRewards()

  }

}

onMounted(() => {

  refreshTimer = window.setInterval(

    () => {
      void checkRewards()
    },

    60000

  )

  document.addEventListener(
    'visibilitychange',
    handleVisibilityChange
  )

})

onBeforeUnmount(() => {

  disposed = true

  reset()

  window.clearInterval(refreshTimer)

  document.removeEventListener(
    'visibilitychange',
    handleVisibilityChange
  )

})
</script>