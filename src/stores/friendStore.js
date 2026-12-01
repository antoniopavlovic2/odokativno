import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import { useAuthStore } from '@/stores/authStore'

import * as friendService
  from '@/services/friendService'

export const useFriendStore = defineStore(
  'friends',
  () => {

    const authStore = useAuthStore()

    const friendCount = ref(0)
    const pendingCount = ref(0)

    const friends = ref([])
    const requests = ref([])

    const loading = ref(false)
    const errorMessage = ref('')

    const canLoad = computed(() =>

      authStore.initialized &&
      authStore.isAuthenticated &&
      !authStore.isRecovery &&
      !authStore.user?.is_anonymous

    )

    // =====================================
    // BROJEVI ZA PROFIL
    // =====================================

    async function loadCounts() {

      if (!canLoad.value) {
        friendCount.value = 0
        pendingCount.value = 0
        return
      }

      try {

        const counts =
          await friendService.getMyFriendCounts()

        friendCount.value = counts.friendCount
        pendingCount.value = counts.pendingCount

      } catch (error) {

        console.warn('[Friends]', error)
      }
    }

    // =====================================
    // ZAHTJEVI I POPIS
    // =====================================

    async function loadAll() {

      if (!canLoad.value) {

        friends.value = []
        requests.value = []

        return
      }

      loading.value = true
      errorMessage.value = ''

      try {

        const [friendList, requestList] =
          await Promise.all([

            friendService.listFriends(
              authStore.username
            ),

            friendService.listFriendRequests(),

            loadCounts(),

          ])

        friends.value = friendList
        requests.value = requestList

      } catch (error) {

        errorMessage.value =
          'Popis prijatelja nije moguće učitati.'

        console.error('[Friends]', error)

      } finally {

        loading.value = false
      }
    }

    // =====================================
    // AKCIJE
    // =====================================

    async function add(username) {

      await friendService.sendFriendRequest(
        username
      )

      await loadCounts()
    }

    async function accept(id) {

      await friendService.respondFriendRequest(
        id,
        true
      )

      await loadAll()
    }

    async function decline(id) {

      await friendService.respondFriendRequest(
        id,
        false
      )

      await loadAll()
    }

    async function remove(username) {

      await friendService.removeFriend(username)

      await loadAll()
    }

    function reset() {

      friendCount.value = 0
      pendingCount.value = 0

      friends.value = []
      requests.value = []

      errorMessage.value = ''
      loading.value = false
    }

    watch(

      () => authStore.userId,

      () => {

        reset()

        if (canLoad.value) {
          void loadCounts()
        }
      },

      { immediate: true }
    )

    return {

      friendCount,
      pendingCount,

      friends,
      requests,

      loading,
      errorMessage,
      canLoad,

      loadCounts,
      loadAll,

      add,
      accept,
      decline,
      remove,
      reset,

    }
  }
)
