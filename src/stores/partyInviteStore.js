import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import { useAuthStore } from '@/stores/authStore'

import {
  listPartyInvites,
  respondPartyInvite,
} from '@/services/partyService'

const POLL_INTERVAL = 4000

export const usePartyInviteStore = defineStore(
  'partyInvites',
  () => {

    const authStore = useAuthStore()

    const invites = ref([])
    const loading = ref(false)

    let timer = null
    let requestId = 0

    const canLoad = computed(() =>

      authStore.initialized &&
      authStore.isAuthenticated &&
      !authStore.isRecovery &&
      !authStore.user?.is_anonymous

    )

    const current = computed(() =>
      invites.value[0] || null
    )

    // =====================================
    // DOHVAT
    // =====================================

    async function load() {

      if (!canLoad.value) {

        invites.value = []
        return []
      }

      const request = ++requestId

      try {

        const data = await listPartyInvites()

        if (request !== requestId) return []

        invites.value = data

        return data

      } catch (error) {

        console.warn('[Party invites]', error)

        return []
      }
    }

    // =====================================
    // ODGOVOR
    // =====================================

    async function respond(inviteId, accept) {

      const result = await respondPartyInvite(
        inviteId,
        accept
      )

      invites.value = invites.value.filter(
        invite => invite.id !== inviteId
      )

      return result
    }

    // =====================================
    // POLLING
    // =====================================

    function startPolling() {

      stopPolling()

      timer = window.setInterval(() => {

        if (document.visibilityState === 'visible') {
          void load()
        }

      }, POLL_INTERVAL)
    }

    function stopPolling() {

      if (timer !== null) {
        window.clearInterval(timer)
        timer = null
      }
    }

    function reset() {

      requestId++

      stopPolling()

      invites.value = []
      loading.value = false
    }

    watch(
      canLoad,

      allowed => {

        if (!allowed) {
          reset()
          return
        }

        void load()
        startPolling()
      },

      { immediate: true }
    )

    return {

      invites,
      current,
      loading,
      canLoad,

      load,
      respond,
      stopPolling,
      reset,

    }
  }
)
