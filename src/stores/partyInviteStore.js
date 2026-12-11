import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { listPartyInvites, respondPartyInvite } from '@/services/partyService'

export const usePartyInviteStore = defineStore('partyInvites', () => {
  const auth = useAuthStore()
  const invites = ref([])
  const current = computed(() => invites.value[0] || null)
  const loading = ref(false)
  const responding = ref(false)
  let timer = null
  let version = 0

  async function load() {
    if (timer === null || loading.value || responding.value) return
    const request = version
    loading.value = true
    try {
      const data = await listPartyInvites()
      if (request === version) invites.value = data
    } catch (error) {
      console.warn('[Party invites]', error)
    } finally {
      if (request === version) loading.value = false
    }
  }

  async function respond(inviteId, accept) {
    if (timer === null || responding.value || current.value?.id !== inviteId) return
    // A list requested before the response must never restore a handled invite.
    const request = ++version
    const userId = auth.userId
    loading.value = false
    responding.value = true
    try {
      const result = await respondPartyInvite(inviteId, accept)
      if (request !== version || userId !== auth.userId) return
      invites.value = invites.value.filter(invite => invite.id !== inviteId)
      return result
    } finally {
      if (request === version) responding.value = false
    }
  }

  function start() {
    if (timer !== null) return
    timer = window.setInterval(() => {
      if (!document.hidden) void load()
    }, 4000)
    void load()
  }

  function reset() {
    version++
    if (timer !== null) window.clearInterval(timer)
    timer = null
    invites.value = []
    loading.value = false
    responding.value = false
  }

  return { invites, current, load, respond, start, reset }
})
