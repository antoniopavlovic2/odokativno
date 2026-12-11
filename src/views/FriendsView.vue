<template>

  <v-container class="friends-page">

    <!-- ZAGLAVLJE -->

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / PRIJATELJI
      </div>

      <div class="title-row">

        <h1>Prijatelji.</h1>

        <span class="count-chip">
          {{ friendStore.friendCount }}
        </span>

      </div>

      <p>
        Dodaj igrače, prihvati zahtjeve i
        okupi ekipu za party kviz.
      </p>

    </header>

    <!-- NEPRIJAVLJENI -->

    <section
      v-if="!friendStore.canLoad && authStore.initialized"
      class="state-card"
    >

      <v-icon size="42">
        mdi-account-multiple-outline
      </v-icon>

      <h2>Prijatelji su dostupni prijavljenim igračima.</h2>

      <div class="state-actions">

        <v-btn
          to="/prijava"
          color="primary"
          elevation="0"
        >
          Prijava
        </v-btn>

        <v-btn
          to="/registracija"
          variant="outlined"
        >
          Registracija
        </v-btn>

      </div>

    </section>

    <template v-else>

      <div class="friends-grid">

        <div class="main-column">

          <!-- ZAHTJEVI -->

          <section class="panel">

            <div class="panel-heading">

              <h2>Zahtjevi</h2>

              <span
                v-if="friendStore.requests.length"
                class="badge"
              >
                {{ friendStore.requests.length }}
              </span>

            </div>

            <p
              v-if="!friendStore.requests.length"
              class="empty-text"
            >
              Nema novih zahtjeva.
            </p>

            <div
              v-else
              class="request-list"
            >

              <div
                v-for="request in friendStore.requests"
                :key="request.id"
                class="request-row"
              >

                <router-link
                  :to="'/igrac/' +
                    encodeURIComponent(request.username)"
                  class="friend-name"
                >
                  {{ request.username }}
                </router-link>

                <div class="request-actions">

                  <v-btn
                    size="small"
                    color="primary"
                    elevation="0"
                    class="mini-button"
                    @click="accept(request.id)"
                  >
                    Prihvati
                  </v-btn>

                  <v-btn
                    size="small"
                    variant="text"
                    class="mini-button ghost"
                    @click="decline(request.id)"
                  >
                    Odbij
                  </v-btn>

                </div>

              </div>

            </div>

          </section>

          <!-- POPIS -->

          <section class="panel">

            <div class="panel-heading">

              <h2>Moji prijatelji</h2>

              <span class="muted">
                {{ friendStore.friendCount }}
              </span>

            </div>

            <p
              v-if="friendStore.loading && !friendStore.friends.length"
              class="empty-text"
            >
              Učitavanje…
            </p>

            <p
              v-else-if="!friendStore.friends.length"
              class="empty-text"
            >
              Još nemaš prijatelja. Pretraži igrače
              i pošalji prvi zahtjev.
            </p>

            <div
              v-else
              class="friend-list"
            >

              <div
                v-for="friend in friendStore.friends"
                :key="friend.username"
                class="friend-row"
              >

                <router-link
                  :to="{ name: 'public-player', params: { username: friend.username } }"
                  :aria-label="'Otvori profil igrača ' + friend.username"
                  class="friend-profile"
                >
                  <PlayerAvatar
                    :username="friend.username"
                    :avatar="appearanceFor(friend.username)?.avatar"
                    :frame="appearanceFor(friend.username)?.frame"
                    :size="42"
                  />
                  <span class="friend-details">
                    <strong>{{ friend.username }}</strong>
                    <small class="friend-status" :class="{ online: friend.online }">
                      ● {{ presenceLabel(friend) }}
                    </small>
                  </span>
                  <v-icon icon="mdi-chevron-right" size="18" aria-hidden="true" />
                </router-link>

                <v-btn
                  size="small"
                  variant="text"
                  class="mini-button ghost"
                  @click="remove(friend.username)"
                >
                  Ukloni
                </v-btn>

              </div>

            </div>

          </section>

        </div>

        <!-- PRETRAGA -->

        <aside class="side-column">

          <section class="panel">

            <div class="panel-heading">

              <h2>Nađi igrača</h2>

            </div>

            <v-text-field
              v-model="query"
              label="Ime igrača"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-magnify"
              hide-details
              @keyup.enter="search"
              @input="scheduleSearch"
            />

            <p
              v-if="searchLoading"
              class="empty-text"
            >
              Tražim…
            </p>

            <div
              v-else-if="searchResults.length"
              class="search-list"
            >

              <div
                v-for="result in searchResults"
                :key="result.username"
                class="search-row"
              >

                <router-link
                  :to="'/igrac/' +
                    encodeURIComponent(result.username)"
                  class="friend-name"
                >
                  {{ result.username }}
                </router-link>

                <span
                  v-if="result.status === 'friends'"
                  class="status-label"
                >
                  prijatelj
                </span>

                <span
                  v-else-if="result.status === 'pending_out'"
                  class="status-label"
                >
                  poslano
                </span>

                <v-btn
                  v-else-if="result.status === 'pending_in'"
                  size="small"
                  color="primary"
                  elevation="0"
                  class="mini-button"
                  @click="acceptFromSearch(result.username)"
                >
                  Prihvati
                </v-btn>

                <v-btn
                  v-else
                  size="small"
                  variant="outlined"
                  class="mini-button"
                  @click="add(result.username)"
                >
                  Dodaj
                </v-btn>

              </div>

            </div>

            <p
              v-else-if="query.trim().length >= 2"
              class="empty-text"
            >
              Nema rezultata za „{{ query.trim() }}”.
            </p>

          </section>

          <!-- PARTY -->

          <section class="cta-card">

            <v-icon size="24">
              mdi-account-group-outline
            </v-icon>

            <h2>Party kviz</h2>

            <p>
              S prijateljima odigraj friendly kviz
              u stvarnom vremenu.
            </p>

            <v-btn
              to="/party"
              color="#facc15"
              elevation="0"
              block
              class="cta-button"
            >
              Otvori party
            </v-btn>

          </section>

        </aside>

      </div>

    </template>

    <p
      v-if="message"
      class="toast"
    >
      {{ message }}
    </p>

  </v-container>

</template>

<script setup>
import {
  ref,
  watch,
  onBeforeUnmount,
} from 'vue'

import { useAuthStore } from '@/stores/authStore'
import PlayerAvatar from '@/components/players/PlayerAvatar.vue'
import { usePlayerAppearances } from '@/composables/usePlayerAppearances'
import { useFriendStore } from '@/stores/friendStore'

import {
  searchPlayers,
} from '@/services/friendService'

import { getFriendsOverview, presenceLabel } from '@/services/presenceService'

const authStore = useAuthStore()
const friendStore = useFriendStore()
const { appearanceFor } = usePlayerAppearances(() => friendStore.friends)

const query = ref('')
const searchResults = ref([])
const searchLoading = ref(false)

const message = ref('')

let searchTimer = null

// =====================================
// PORUKE
// =====================================

function notify(text) {

  message.value = text

  window.setTimeout(() => {
    message.value = ''
  }, 2500)
}

// =====================================
// ZAHTJEVI
// =====================================

async function accept(id) {

  try {

    await friendStore.accept(id)

    syncSearchStatuses()

    notify('Zahtjev prihvaćen.')

  } catch (error) {

    notify(error.message || 'Zahtjev nije prošao.')
  }
}

async function decline(id) {

  try {

    await friendStore.decline(id)
  } catch (error) {

    notify(error.message || 'Zahtjev nije prošao.')
  }
}

async function remove(username) {

  try {

    await friendStore.remove(username)

    syncSearchStatuses()
  } catch (error) {

    notify(error.message || 'Uklanjanje nije prošlo.')
  }
}

async function add(username) {

  try {

    await friendStore.add(username)

    await friendStore.loadCounts()

    applyStatus(username, 'pending_out')

    notify('Zahtjev je poslan.')

  } catch (error) {

    notify(error.message || 'Zahtjev nije poslan.')
  }
}

async function acceptFromSearch(username) {

  try {

    await friendStore.add(username)

    applyStatus(username, 'friends')

    await friendStore.loadAll()

    syncSearchStatuses()

    notify('Sada ste prijatelji.')

  } catch (error) {

    notify(error.message || 'Zahtjev nije prošao.')
  }
}

// =====================================
// PRETRAGA
// =====================================

function applyStatus(username, status) {

  searchResults.value = searchResults.value.map(
    result => result.username === username
      ? { ...result, status }
      : result
  )
}

function syncSearchStatuses() {

  const friendNames = new Set(
    friendStore.friends.map(friend => friend.username)
  )

  searchResults.value = searchResults.value.map(
    result => friendNames.has(result.username)
      ? { ...result, status: 'friends' }
      : result
  )
}

async function search() {

  const value = query.value.trim()

  if (value.length < 2) {

    searchResults.value = []
    return
  }

  searchLoading.value = true

  try {

    searchResults.value =
      await searchPlayers(value)

  } catch (error) {

    console.warn('[Friends]', error)
    searchResults.value = []

  } finally {

    searchLoading.value = false
  }
}

function scheduleSearch() {

  if (searchTimer !== null) {
    window.clearTimeout(searchTimer)
  }

  searchTimer = window.setTimeout(() => {
    void search()
  }, 350)
}

watch(() => friendStore.canLoad ? authStore.userId : null, (id, _, cleanup) => {
  if (!id) return
  let active = true
  let pending = false
  async function refresh() {
    if (!active || pending || document.hidden) return
    pending = true
    try {
      const overview = await getFriendsOverview()
      if (!active) return
      const byName = new Map(friendStore.friends.map(friend => [friend.username, friend]))
      friendStore.friends = overview.map(friend => ({ ...byName.get(friend.username), ...friend }))
    } catch (error) {
      console.warn('[Friends]', error)
    } finally {
      pending = false
    }
  }
  void friendStore.loadAll().then(refresh)
  const timer = window.setInterval(refresh, 15000)
  document.addEventListener('visibilitychange', refresh)
  cleanup(() => {
    active = false
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', refresh)
  })
}, { immediate: true })

onBeforeUnmount(() => {

  if (searchTimer !== null) {
    window.clearTimeout(searchTimer)
  }
})
</script>

<style scoped>
.friend-status { display: block; font-size: 12px; color: #706e65; }
.friend-status.online { color: #166534; }
.friends-page {
  max-width: 1000px;
  margin: 0 auto;
  padding-top: 40px;
  padding-bottom: 64px;
}

.page-heading {
  margin-bottom: 26px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-heading h1 {
  font-size: clamp(34px, 6vw, 52px);
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1.1;
}

.count-chip {
  display: inline-grid;
  place-items: center;
  min-width: 38px;
  height: 30px;
  padding: 0 10px;
  background: #facc15;
  border: 1.5px solid #181818;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 700;
}

.page-heading p {
  margin-top: 10px;
  color: #66645d;
  font-size: 14px;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 40px 24px;
}

.state-card h2 {
  font-size: 19px;
  font-weight: 700;
}

.state-actions {
  display: flex;
  gap: 10px;
}

.friends-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.main-column,
.side-column {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.panel {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 20px;
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.panel-heading h2 {
  font-size: 16px;
  font-weight: 700;
}

.badge {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  height: 22px;
  padding: 0 7px;
  background: #181818;
  color: #facc15;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.muted {
  color: #8a8778;
  font-size: 12px;
}

.empty-text {
  color: #66645d;
  font-size: 13px;
  line-height: 1.6;
}

.request-list,
.friend-list,
.search-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.request-row,
.friend-row,
.search-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #f4f1e7;
  border-radius: 10px;
}

.friend-row {
  background: #fffdf6;
  border: 1px solid #e6e1d3;
  border-radius: 14px;
  padding: 6px 8px;
  gap: 4px;
}

.friend-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  padding: 5px;
  color: #181818;
  text-decoration: none;
  border-radius: 9px;
}

.friend-profile:hover,
.friend-profile:focus-visible {
  background: #fff4bf;
}

.friend-details {
  flex: 1;
  min-width: 0;
  font-size: 15px;
}

.friend-details strong {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.friend-name {
  flex: 1;
  min-width: 0;
  color: #181818;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.friend-name:hover {
  text-decoration: underline;
}

.request-actions {
  display: flex;
  gap: 4px;
}

.mini-button {
  text-transform: none;
  letter-spacing: 0;
  font-size: 12px;
  font-weight: 700;
  border-radius: 8px;
}

.mini-button.ghost {
  color: #66645d !important;
}

.status-label {
  font-size: 11px;
  color: #8a8778;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

/* PARTY CTA */

.cta-card {
  background: #181818;
  color: #fffdf6;
  border-radius: 14px;
  padding: 22px;
}

.cta-card :deep(.v-icon) {
  color: #facc15;
}

.cta-card h2 {
  font-size: 18px;
  font-weight: 700;
  margin-top: 8px;
}

.cta-card p {
  color: #b9b6ac;
  font-size: 13px;
  line-height: 1.6;
  margin: 8px 0 16px;
}

.cta-button {
  color: #181818 !important;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
  border-radius: 9px;
}

/* TOAST */

.toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  background: #181818;
  color: #fffdf6;
  font-size: 13px;
  padding: 11px 18px;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(24, 24, 24, 0.24);
  z-index: 10;
}

@media (max-width: 900px) {
  .friends-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .friends-page {
    padding-top: 24px;
  }

  .panel {
    padding: 16px;
  }
}
</style>
