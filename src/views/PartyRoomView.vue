<template>

  <v-container class="room-page">

    <!-- UČITAVANJE -->

    <section
      v-if="partyStore.loading && !partyStore.party"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Ulazim u party…</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="!partyStore.party"
      class="state-card"
    >

      <v-icon size="42" color="error">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Party nije dostupan.</h2>

      <p>
        {{ partyStore.errorMessage }}
      </p>

      <div class="state-actions">

        <v-btn
          color="primary"
          elevation="0"
          prepend-icon="mdi-refresh"
          @click="retry"
        >
          Pokušaj ponovno
        </v-btn>

        <v-btn
          variant="outlined"
          to="/party"
        >
          Natrag na party
        </v-btn>

      </div>

    </section>

    <template v-else>

      <!-- ZAGLAVLJE -->

      <header class="room-header" :class="{ 'lobby-header': partyStore.isLobby }">

        <div>

          <div class="eyebrow">
            ODOKATIVNO. / PARTY
          </div>

          <h1>
            {{ heading }}
          </h1>

          <p class="room-subtitle">
            {{ partyStore.players.length }}
            {{ partyStore.players.length === 1
              ? 'igrač'
              : 'igrača' }}
            · {{ questionCount }} pitanja
          </p>

        </div>

        <div
          v-if="partyStore.isLobby"
          class="code-box"
        >

          <span class="code-label">
            Kod partyja
          </span>

          <strong class="code-value">
            {{ partyStore.code }}
          </strong>

          <v-btn
            size="small"
            variant="outlined"
            prepend-icon="mdi-content-copy"
            class="copy-button"
            @click="copyInvite"
          >
            {{ copied ? 'Kopirano' : 'Kopiraj poziv' }}
          </v-btn>
          <v-btn v-if="canShare" size="small" variant="text" prepend-icon="mdi-share-variant" class="share-button" @click="shareInvite">Podijeli poveznicu</v-btn>
          <p v-if="copyError" class="copy-error" role="status">{{ copyError }}</p>
          <input v-if="copyError" class="invite-link" :value="inviteUrl" readonly aria-label="Poveznica za poziv" @focus="$event.target.select()" />

        </div>

      </header>

      <!-- LOBBY -->

      <div
        v-if="partyStore.isLobby"
        class="lobby-grid"
      >

        <section class="panel">

          <div class="lobby-panel-title"><h2>Igrači u sobi</h2><span>{{ partyStore.players.length }}</span></div>

          <ul class="lobby-players">

            <li
              v-for="player in partyStore.players"
              :key="player.userId"
              :class="{
                'is-me':
                  player.username === authStore.username
              }"
            >

              <PlayerBanner
                :banner="appearanceFor(player.username)?.banner"
                playback="paused"
                class="lobby-banner"
              />
              <div class="lobby-player-body">
                <PlayerAvatar :username="player.username" :avatar="appearanceFor(player.username)?.avatar" :frame="appearanceFor(player.username)?.frame" :size="46" />
                <div class="lobby-player-name">
                  <strong>{{ player.username }}</strong>
                  <PlayerCosmeticTitle v-if="appearanceFor(player.username)?.title" :title="appearanceFor(player.username)?.title" />
                </div>
                <small v-if="player.isHost" class="host-label"><v-icon size="14">mdi-crown</v-icon> domaćin</small>
                <small v-if="player.username === authStore.username" class="me-label">ti</small>
              </div>

            </li>

          </ul>

          <v-btn
            v-if="partyStore.isHost"
            block
            color="#facc15"
            elevation="0"
            height="50"
            class="start-button"
            :loading="partyStore.starting"
            @click="startGame"
          >
            Započni igru
          </v-btn>

          <p
            v-else
            class="waiting"
          >
            <v-icon size="18">mdi-clock-outline</v-icon> Čekamo da domaćin započne igru.
          </p>

          <p
            v-if="partyStore.errorMessage"
            class="error-text"
          >
            {{ partyStore.errorMessage }}
          </p>

        </section>

        <aside class="panel panel-info">

          <h2>Postavke partije</h2>

          <dl class="settings">

            <div>
              <dt>Pitanja</dt>
              <dd>{{ questionCount }}</dd>
            </div>

            <div>
              <dt>Kategorije</dt>
              <dd>
                {{ (partyStore.party?.categories || [])
                  .join(', ') || 'Sve kategorije' }}
              </dd>
            </div>

            <div>
              <dt>Pregled pitanja</dt>
              <dd>5 sekundi</dd>
            </div>

            <div>
              <dt>Odgovor</dt>
              <dd>20 sekundi</dd>
            </div>

          </dl>

          <v-btn
            variant="text"
            prepend-icon="mdi-exit-to-app"
            class="leave-button"
            @click="leaveRoom"
          >
            Napusti party
          </v-btn>

        </aside>

        <!-- POZIVANJE PRIJATELJA -->

        <section
          v-if="partyStore.isHost"
          class="panel invite-panel"
        >

          <div class="invite-heading">

            <h2>Pozovi prijatelje</h2>

            <span class="invite-note">
              Pozvani igrač dobije skočni
              prozor s pozivom.
            </span>

          </div>

          <p
            v-if="!partyFriends.length"
            class="waiting"
          >
            Još nemaš prijatelja na popisu.
            Dodaj ih u sekciji Prijatelji.
          </p>

          <template v-else>
            <div class="invite-tools">
              <v-text-field v-model="friendSearch" placeholder="Pronađi prijatelja…" aria-label="Pronađi prijatelja" prepend-inner-icon="mdi-magnify" variant="outlined" density="compact" hide-details clearable />
              <v-btn :variant="onlineOnly ? 'flat' : 'outlined'" :color="onlineOnly ? '#facc15' : '#181818'" size="small" :aria-pressed="onlineOnly" @click="onlineOnly = !onlineOnly">Samo online</v-btn>
            </div>
            <p v-if="!visibleFriends.length" class="waiting">Nema prijatelja koji odgovaraju filtru.</p>
          </template>

          <ul
            v-if="visibleFriends.length"
            class="invite-list"
          >

            <li
              v-for="friend in visibleFriends"
              :key="friend.username"
              class="invite-row"
            >

              <PlayerAvatar
                :username="friend.username"
                :avatar="appearanceFor(friend.username)?.avatar"
                :frame="appearanceFor(friend.username)?.frame"
                :size="36"
              />

              <div class="invite-meta">

                <strong class="invite-name">
                  {{ friend.username }}
                </strong>

                <span
                  class="invite-presence"
                  :class="presenceClass(friend)"
                >
                  <span class="dot" />
                  {{ presenceLabel(friend) }}
                </span>

              </div>

              <v-btn
                v-if="canInvite(friend)"
                size="small"
                color="#facc15"
                elevation="0"
                class="invite-button"
                :loading="inviting === friend.username"
                :disabled="Boolean(inviting)"
                @click="inviteFriend(friend)"
              >
                Pozovi
              </v-btn>

              <span
                v-else-if="inviteChip(friend)"
                class="invite-chip"
                :class="'chip-' + inviteChipTone(friend)"
              >
                {{ inviteChip(friend) }}
              </span>

            </li>

          </ul>

          <p
            v-if="inviteError"
            class="error-text"
          >
            {{ inviteError }}
          </p>

        </section>

      </div>

      <!-- ODBROJAVANJE -->

      <section
        v-else-if="partyStore.isCountdown"
        class="countdown-card"
      >

        <span class="countdown-label">
          Igra počinje za
        </span>

        <strong class="countdown-number">
          {{ partyStore.remaining }}
        </strong>

        <span class="countdown-hint">
          Pripremi se…
        </span>

      </section>

      <!-- IGRA -->

      <div
        v-else-if="partyStore.isPlaying"
        class="game-grid"
      >

        <div class="game-main">

          <div class="game-status">

            <span class="question-counter">
              Pitanje {{ partyStore.position }}
              / {{ questionCount }}
            </span>

            <span
              class="timer"
              :class="{
                'timer-urgent': partyStore.remaining <= 5
              }"
            >
              {{ partyStore.remaining }} s
            </span>

            <span class="phase-label">
              {{ phaseLabel }}
            </span>

            <span class="answer-count">
              {{ partyStore.answeredCount }}
              / {{ partyStore.players.length }}
              odgovorilo
            </span>

          </div>

          <div class="round-progress" role="progressbar" aria-label="Napredak partije" :aria-valuenow="partyStore.position" :aria-valuemin="0" :aria-valuemax="questionCount || 1">
            <span :style="{ width: roundProgress + '%' }" />
          </div>

          <p v-if="partyStore.errorMessage" class="error-text" role="alert">{{ partyStore.errorMessage }}</p>

          <PartyQuestionPanel
            v-if="partyStore.question"
            :question="partyStore.question"
            :position="partyStore.position"
            :phase="partyStore.phase"
            :has-answered="partyStore.hasAnswered"
            :my-answer="partyStore.myAnswer"
            :submitting="partyStore.submitting"
            @submit="submitAnswer"
          />

        </div>

        <aside class="panel live-panel">
          <div class="lobby-panel-title"><h2>Poredak uživo</h2><v-icon size="20">mdi-trophy-outline</v-icon></div>
          <div class="personal-score"><span>Tvoji bodovi</span><strong>{{ formatter.format(partyStore.myScore) }}</strong></div>
          <ol class="live-players">
            <li v-for="(player, index) in livePlayers" :key="player.userId" :class="{ 'is-me': player.username === authStore.username }">
              <span class="live-place">{{ index + 1 }}.</span>
              <PlayerAvatar :username="player.username" :avatar="appearanceFor(player.username)?.avatar" :frame="appearanceFor(player.username)?.frame" :size="32" />
              <span class="live-name">{{ player.username }}</span>
              <strong>{{ formatter.format(Number(player.score) || 0) }}</strong>
            </li>
          </ol>
        </aside>

      </div>

      <!-- REZULTATI -->

      <PartyResultsPanel
        v-else-if="partyStore.isFinished"
        :results="partyStore.results"
        :my-username="authStore.username || ''"
        :is-host="partyStore.isHost"
        :question-count="questionCount"
        @replay="replay"
        @new-party="newParty"
        @leave="leaveRoom"
      />

      <!-- POREDAK IZMEĐU PITANJA -->

      <Transition name="standings-fade">

        <PartyLiveStandings
          v-if="showStandings"
          :key="partyStore.position"
          :players="partyStore.players"
          :previous-order="partyStore.previousOrder"
          :my-username="authStore.username || ''"
          :position="partyStore.position"
          :question-count="questionCount"
          :correct-answer="correctAnswerLabel"
          :remaining="partyStore.remaining"
        />

      </Transition>

    </template>

  </v-container>

</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import {
  useRoute,
  useRouter,
} from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { usePartyStore } from '@/stores/partyStore'

import PartyQuestionPanel
  from '@/components/party/PartyQuestionPanel.vue'

import PartyResultsPanel
  from '@/components/party/PartyResultsPanel.vue'

import PartyLiveStandings
  from '@/components/party/PartyLiveStandings.vue'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerBanner from '@/components/players/PlayerBanner.vue'
import PlayerCosmeticTitle from '@/components/players/PlayerCosmeticTitle.vue'

import { providePlayerAppearances }
  from '@/composables/usePlayerAppearances'

import {
  getPartyFriends,
  invitePartyFriend,
} from '@/services/partyService'

const route = useRoute()
const router = useRouter()

const authStore = useAuthStore()
const partyStore = usePartyStore()

const copied = ref(false)
const copyError = ref('')
let copyTimer = null
const canShare = typeof navigator.share === 'function'
const inviteUrl = computed(() => window.location.origin + router.resolve({ name: 'party-room', params: { code: partyStore.code } }).href)
const openedFor = ref('')

const formatter = new Intl.NumberFormat('hr-HR')

const code = computed(() =>
  String(route.params.code || '').toUpperCase()
)

const questionCount = computed(() =>
  partyStore.questionCount
)

const roundProgress = computed(() => Math.max(0, Math.min(100, 100 * partyStore.position / (questionCount.value || 1))))
const livePlayers = computed(() => [...partyStore.players].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0)))

const heading = computed(() => {

  if (partyStore.isLobby) return 'Ekipa na okupu.'
  if (partyStore.isCountdown) return 'Spremni?'
  if (partyStore.isFinished) return 'Odlična igra.'

  return 'Party u tijeku.'
})

const phaseLabel = computed(() => ({

  review: 'Pregled pitanja',
  answer: 'Vrijeme za odgovor',
  reveal: 'Točan odgovor',

}[partyStore.phase] || ''))

// Animirani poredak prikazujemo samo u fazi
// otkrivanja odgovora, a nestaje čim krene
// sljedeće pitanje (pregled i odbrojavanje).

const showStandings = computed(() =>

  partyStore.phase === 'reveal' &&
  partyStore.players.length > 0

)

const correctAnswerLabel = computed(() => {

  const question = partyStore.question

  if (!question) return ''

  if (
    question.type === 'choice' ||
    question.type === 'odd'
  ) {

    return question.options?.[question.correct] || ''
  }

  if (question.type === 'range') {

    const value = formatter.format(
      Number(question.answer) || 0
    )

    return question.unit
      ? value + ' ' + question.unit
      : value
  }

  const accepted = Array.isArray(question.accepted)
    ? question.accepted
    : []

  return accepted.slice(0, 2).join(' / ')
})

// =====================================
// POZIVANJE PRIJATELJA
// =====================================

const partyFriends = ref([])

const inviting = ref('')
const inviteError = ref('')

const friendSearch = ref('')
const onlineOnly = ref(false)
const visibleFriends = computed(() => {
  const query = String(friendSearch.value || '').trim().toLowerCase()
  return partyFriends.value.filter(friend =>
    (!onlineOnly.value || friend.online) &&
    String(friend.username || '').toLowerCase().includes(query)
  ).sort((a, b) => Number(canInvite(b)) - Number(canInvite(a)) ||
    Number(b.online) - Number(a.online) || a.username.localeCompare(b.username))
})

const { appearanceFor } = providePlayerAppearances(
  () => [...partyFriends.value, ...partyStore.players, ...partyStore.results]
)

let inviteTimer = null

async function loadPartyFriends() {

  if (
    !partyStore.isHost ||
    !partyStore.isLobby ||
    !partyStore.partyId
  ) {
    return
  }

  try {

    partyFriends.value =
      await getPartyFriends(partyStore.partyId)

  } catch (error) {

    console.warn('[Party]', error)
  }
}

function startInvitePolling() {

  stopInvitePolling()

  void loadPartyFriends()

  inviteTimer = window.setInterval(() => {

    if (document.visibilityState === 'visible') {
      void loadPartyFriends()
    }

  }, 4000)
}

function stopInvitePolling() {

  if (inviteTimer !== null) {
    window.clearInterval(inviteTimer)
    inviteTimer = null
  }
}

function presenceLabel(friend) {

  if (friend.activity === 'game') return 'U igri'
  if (friend.inParty) return 'U partyju'

  return friend.online ? 'Online' : 'Offline'
}

function presenceClass(friend) {

  if (friend.activity === 'game' || friend.inParty) {
    return 'is-busy'
  }

  return friend.online ? 'is-online' : 'is-offline'
}

function canInvite(friend) {

  return friend.online &&
    !friend.inParty &&
    friend.activity !== 'game' &&
    friend.inviteStatus !== 'pending' &&
    friend.inviteStatus !== 'accepted'
}

function inviteChip(friend) {

  if (!canInvite(friend)) {

    if (friend.inviteStatus === 'pending') return 'Pozvan'
    if (friend.inviteStatus === 'accepted') return 'Prihvatio'
    if (friend.inviteStatus === 'declined') return 'Odbio'

    if (friend.activity === 'game') return 'U igri'
    if (friend.inParty) return 'U partyju'

    return 'Offline'
  }

  return ''
}

function inviteChipTone(friend) {

  if (friend.inviteStatus === 'accepted') return 'ok'
  if (friend.inviteStatus === 'declined') return 'bad'

  return 'muted'
}

async function inviteFriend(friend) {

  if (inviting.value) return

  inviting.value = friend.username
  inviteError.value = ''

  try {

    await invitePartyFriend(
      partyStore.partyId,
      friend.username
    )

    friend.inviteStatus = 'pending'

    await loadPartyFriends()

  } catch (error) {

    inviteError.value =
      error.message || 'Poziv nije poslan.'

  } finally {

    inviting.value = ''
  }
}

watch(
  () => [
    partyStore.partyId,
    partyStore.isHost,
    partyStore.isLobby,
  ],
  () => {

    if (partyStore.isHost && partyStore.isLobby) {
      startInvitePolling()
      return
    }

    stopInvitePolling()
    partyFriends.value = []
  },
  { immediate: true }
)

// =====================================
// ULAZ U SOBU
// =====================================

watch(
  () => [
    authStore.initialized,
    authStore.userId,
    code.value,
  ],
  () => {

    if (!authStore.initialized) return

    if (
      !authStore.isAuthenticated ||
      authStore.user?.is_anonymous ||
      authStore.isRecovery
    ) {

      router.replace({ name: 'login' })
      return
    }

    const key = code.value + authStore.userId

    if (openedFor.value === key) return

    openedFor.value = key

    void partyStore.open(code.value)
  },
  { immediate: true }
)

// =====================================
// AKCIJE
// =====================================

async function retry() {

  openedFor.value = ''

  await partyStore.open(code.value)
}

async function startGame() {

  await partyStore.start()
}

async function submitAnswer(answer) {

  await partyStore.submit(answer)
}

async function copyInvite() {

  copyError.value = ''
  try {
    await navigator.clipboard.writeText(inviteUrl.value)
    copied.value = true
    if (copyTimer !== null) window.clearTimeout(copyTimer)
    copyTimer = window.setTimeout(() => { copied.value = false }, 2000)
  } catch {
    copied.value = false
    copyError.value = 'Kopiranje nije dostupno. Kopiraj poveznicu ručno.'
  }
}

async function shareInvite() {
  try {
    await navigator.share({ title: 'Odokativno — Party', text: 'Pridruži mi se u partyju! Kod: ' + partyStore.code, url: inviteUrl.value })
  } catch (error) {
    if (error.name !== 'AbortError') await copyInvite()
  }
}

async function replay() {

  const categories = [
    ...(partyStore.party?.categories || []),
  ]

  const count = questionCount.value

  await partyStore.leave()

  try {

    const created = await partyStore.create(
      categories,
      count
    )

    router.replace({
      name: 'party-room',
      params: { code: created.code },
    })

  } catch {

    router.push({ name: 'party' })
  }
}

async function newParty() {

  await partyStore.leave()

  router.push({ name: 'party' })
}

async function leaveRoom() {

  await partyStore.leave()

  router.push({ name: 'party' })
}

onBeforeUnmount(() => {

  if (copyTimer !== null) window.clearTimeout(copyTimer)
  stopInvitePolling()

  if (partyStore.isLobby) {
    void partyStore.leave()
  } else {
    partyStore.stop()
  }
})
</script>

<style scoped>
.room-page {
  max-width: 1120px;
  margin: 0 auto;
  padding-top: 36px;
  padding-bottom: 64px;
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
  padding: 44px 24px;
}

.state-card h2 {
  font-size: 20px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
  max-width: 440px;
}

.state-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

/* ZAGLAVLJE */

.room-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 24px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.room-header h1 {
  font-size: clamp(30px, 5vw, 46px);
  font-weight: 700;
  letter-spacing: -1.6px;
  line-height: 1.1;
}

.room-subtitle {
  color: #66645d;
  font-size: 13px;
  margin-top: 8px;
}

.code-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #181818;
  color: #fffdf6;
  border-radius: 14px;
  padding: 14px 18px;
}

.code-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #b9b6ac;
}

.code-value {
  font-size: 24px;
  letter-spacing: 4px;
  color: #facc15;
}

.copy-button {
  margin-top: 6px;
  color: #fffdf6 !important;
  border-color: #555 !important;
  text-transform: none;
  letter-spacing: 0;
}

/* LOBBY */

.lobby-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.panel {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 24px;
  min-width: 0;
}

.panel h2 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 14px;
}

.lobby-players {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
}

.lobby-players li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f4f1e7;
  font-size: 14px;
}

.lobby-players li.is-me {
  outline: 1.5px solid #d4a72c;
}

.lobby-players small {
  margin-left: auto;
  color: #8a8778;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.me-label {
  background: #181818;
  color: #facc15 !important;
  padding: 2px 7px;
  border-radius: 20px;
}

.start-button {
  color: #181818 !important;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
  border-radius: 10px;
}

.waiting {
  color: #66645d;
  font-size: 13px;
}

.leave-button {
  text-transform: none;
  letter-spacing: 0;
  color: #66645d !important;
}

.settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0 0 18px;
}

.settings div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.settings dt {
  color: #66645d;
}

.settings dd {
  margin: 0;
  text-align: right;
  font-weight: 600;
}

/* POZIVANJE PRIJATELJA */

.invite-panel {
  grid-column: 1 / -1;
}

.invite-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.invite-heading h2 {
  margin-bottom: 0;
}

.invite-note {
  color: #8a8778;
  font-size: 11px;
}

.invite-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.invite-row {
  display: flex;
  align-items: center;
  gap: 10px;

  padding: 9px 12px;

  background: #f4f1e7;
  border-radius: 10px;
}

.invite-meta {
  flex: 1;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: 2px;
}

.invite-name {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.invite-presence {
  display: inline-flex;
  align-items: center;
  gap: 5px;

  color: #8a8778;
  font-size: 11px;
}

.invite-presence .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #b3b0a4;
}

.invite-presence.is-online {
  color: #15803d;
}

.invite-presence.is-online .dot {
  background: #22c55e;
}

.invite-presence.is-busy {
  color: #a16207;
}

.invite-presence.is-busy .dot {
  background: #facc15;
}

.invite-button {
  color: #181818 !important;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0;
  border-radius: 8px;
  flex-shrink: 0;
}

.invite-chip {
  flex-shrink: 0;

  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;

  padding: 4px 9px;
  border-radius: 20px;

  background: #e7e4d8;
  color: #6b6a63;
}

.invite-chip.chip-ok {
  background: #dcfce7;
  color: #15803d;
}

.invite-chip.chip-bad {
  background: #fee2e2;
  color: #b91c1c;
}

/* ODBROJAVANJE */

.countdown-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: #181818;
  color: #fffdf6;
  border-radius: 20px;
  padding: 56px 24px;
}

.countdown-label,
.countdown-hint {
  font-size: 12px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #b9b6ac;
}

.countdown-number {
  color: #facc15;
  font-size: clamp(96px, 22vw, 160px);
  font-weight: 700;
  line-height: 1;
}

/* IGRA */

.game-grid {
  display: block;
}

.game-main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  max-width: 860px;
  margin: 0 auto;
  width: 100%;
}

.game-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.question-counter {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: #66645d;
}

.phase-label {
  font-size: 12px;
  color: #66645d;
}

.timer {
  background: #181818;
  color: #facc15;
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 5px 12px;
  border-radius: 20px;
}

.timer-urgent {
  background: #b91c1c;
  color: #fff;
}

.answer-count {
  font-size: 11px;
  color: #66645d;
  font-variant-numeric: tabular-nums;
}

.error-text {
  color: #b91c1c;
  font-size: 12px;
  margin-top: 10px;
}

.standings-fade-enter-active,
.standings-fade-leave-active {
  transition: opacity 200ms ease;
}

.standings-fade-enter-from,
.standings-fade-leave-to {
  opacity: 0;
}

@media (max-width: 960px) {
  .lobby-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .room-page {
    padding-top: 22px;
  }

  .panel {
    padding: 18px;
  }

  .code-value {
    font-size: 20px;
  }
}

/* PARTY 2.0 */
.lobby-header { background: #facc15; color: #181818; border: 2px solid #181818; border-radius: 18px; padding: 22px; box-shadow: 0 4px 0 #181818; align-items: center; }
.lobby-header .eyebrow, .lobby-header .room-subtitle { color: #3e3415; }
.code-box { min-width: 190px; text-align: center; }
.code-value { font-size: clamp(26px, 6vw, 38px); line-height: 1.3; }
.share-button { color: #facc15 !important; text-transform: none; letter-spacing: 0; }
.copy-error { color: #fda4af; font-size: 12px; }
.invite-link { width: 100%; color: #fffdf6; background: #333; font-size: 11px; padding: 6px; border-radius: 4px; }
.panel { border: 2px solid #181818; box-shadow: 0 3px 0 #181818; }
.lobby-panel-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.lobby-panel-title h2 { margin: 0; }
.lobby-panel-title > span { background: #181818; color: #facc15; font-size: 13px; font-weight: 700; padding: 4px 10px; border-radius: 20px; }
.lobby-players { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.lobby-players li { display: block; padding: 0; overflow: hidden; border: 1px solid #dedbd0; background: #f4f1e7; }
.lobby-banner { height: 66px; min-height: 0 !important; aspect-ratio: auto !important; }
.lobby-banner :deep(.default-banner span) { font-size: 12px; }
.lobby-player-body { display: flex; align-items: center; flex-wrap: wrap; padding: 10px; gap: 7px; }
.lobby-player-name { flex: 1 1 80px; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; overflow-wrap: anywhere; }
.lobby-player-name strong { font-size: 13px; }
.lobby-players .host-label { display: inline-flex; align-items: center; gap: 3px; color: #8a6400; margin-left: 0; }
.lobby-players .me-label { margin-left: 0; }
.invite-tools { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.invite-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.game-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 20px; align-items: start; }
.game-status { background: #fffdf6; border: 1px solid #d8d5ca; padding: 12px; border-radius: 12px; }
.timer { font-size: 22px; border-radius: 10px; }
.round-progress { height: 8px; background: #dedbd0; border-radius: 20px; overflow: hidden; }
.round-progress span { display: block; height: 100%; background: #facc15; border-radius: inherit; transition: width 180ms ease; }
.personal-score { display: flex; justify-content: space-between; align-items: center; background: #181818; color: #fffdf6; padding: 12px; border-radius: 10px; font-size: 12px; margin-bottom: 12px; }
.personal-score strong { font-size: 23px; color: #facc15; }
.live-players { display: flex; flex-direction: column; gap: 6px; padding: 0; list-style: none; }
.live-players li { display: flex; align-items: center; gap: 8px; padding: 8px; border: 1px solid #e3e0d4; border-radius: 8px; font-size: 12px; }
.live-players li.is-me { border-color: #d4a72c; background: #fef3c7; }
.live-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.live-place { font-weight: 700; color: #66645d; }
@media (max-width: 960px) { .game-grid { grid-template-columns: minmax(0, 1fr); } .live-panel { width: 100%; max-width: 860px; margin: 0 auto; } }
@media (max-width: 599px) { .lobby-header { padding: 16px; } .code-box { width: 100%; } .lobby-players, .invite-list { grid-template-columns: minmax(0, 1fr); } .invite-tools { flex-wrap: wrap; } .invite-tools :deep(.v-input) { min-width: 160px; } }
@media (prefers-reduced-motion: reduce) { .round-progress span { transition: none; } }
</style>
