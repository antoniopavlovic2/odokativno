<template>
  <div class="wrap">
    <!-- UČITAVANJE -->

    <section
      v-if="
        transitioning ||
        !authStore.initialized ||
        (partyStore.loading && !partyStore.party)
      "
      class="card center"
    >
      <v-progress-circular indeterminate color="primary" size="42" />

      <h2>Ulazim u party…</h2>
    </section>

    <!-- GREŠKA -->

    <section v-else-if="!partyStore.party" class="card center">
      <v-icon size="42" color="error">mdi-alert-circle-outline</v-icon>

      <h2>Party nije dostupan.</h2>

      <p>
        {{ partyStore.errorMessage }}
      </p>

      <div class="row">
        <v-btn
          color="primary"
          elevation="0"
          prepend-icon="mdi-refresh"
          @click="retry"
        >
          Pokušaj ponovno
        </v-btn>

        <v-btn variant="outlined" to="/party">Natrag na party</v-btn>
      </div>
    </section>

    <template v-else>
      <p v-if="partyStore.errorMessage" class="error-text" role="alert">
        {{ partyStore.errorMessage }}
      </p>
      <template v-if="partyStore.isLobby">
        <div class="hero">
          <div>
            <div class="eyebrow">PARTY / ČEKAONICA</div>
            <h1>Ekipa na okupu.</h1>
            <p>Podijeli kod ili pozovi prijatelje. Domaćin pokreće igru.</p>
          </div>
          <div class="big" aria-hidden="true">
            {{ partyStore.players.length }}+
          </div>
        </div>
        <div class="grid">
          <div>
            <div class="card dark">
              <div class="codehead">
                <div>
                  <div class="eyebrow">Kod sobe</div>
                  <div class="code">{{ partyStore.code }}</div>
                </div>
                <span class="pill">● Soba otvorena</span>
              </div>
              <div class="row">
                <button @click="copyInvite(false)" class="btn">
                  Kopiraj poziv
                </button>
                <button @click="copyInvite(true)" class="btn ghost">
                  Kopiraj kod
                </button>
              </div>
              <p class="muted" aria-live="polite">
                {{ copyStatus || 'Pošalji kod prijateljima.' }}
              </p>
            </div>
            <div class="spacer"></div>
            <div class="card">
              <h2>
                Igrači u sobi
                <span class="pill">{{ partyStore.players.length }}</span>
              </h2>
              <div class="players">
                <article
                  class="player"
                  v-for="player in partyStore.players"
                  :key="player.userId || player.username"
                >
                  <PlayerBanner
                    v-if="appearanceFor(player.username)?.banner"
                    class="banner"
                    :banner="appearanceFor(player.username).banner"
                  />
                  <div v-else class="banner"></div>
                  <div class="player-info">
                    <PlayerAvatar
                      class="portrait"
                      :username="player.username"
                      :avatar="appearanceFor(player.username)?.avatar"
                      :frame="appearanceFor(player.username)?.frame"
                      :size="44"
                    />
                    <div>
                      <strong>{{ player.username }}</strong>
                      <small>
                        {{ player.isHost ? '♛ Domaćin' : 'U sobi'
                        }}{{
                          player.username === authStore.username ? ' · ti' : ''
                        }}
                      </small>
                    </div>
                  </div>
                </article>
              </div>
              <button
                class="btn full"
                v-if="partyStore.isHost"
                @click="startGame"
                :disabled="partyStore.starting"
              >
                Započni igru →
              </button>
              <p class="muted">
                {{
                  partyStore.isHost
                    ? 'Ti si domaćin. Pokreni igru kad je ekipa spremna.'
                    : 'Čekaš da domaćin pokrene igru.'
                }}
              </p>
            </div>
          </div>
          <aside>
            <div class="card">
              <h2>Postavke</h2>
              <div class="settings">
                <div>
                  <span>Pitanja</span>
                  <strong>{{ questionCount }}</strong>
                </div>
                <div>
                  <span>Kategorije</span>
                  <strong>
                    {{
                      partyStore.party.categories?.join(', ') ||
                      'Sve kategorije'
                    }}
                  </strong>
                </div>
                <div>
                  <span>Pregled</span>
                  <strong>5 sekundi</strong>
                </div>
                <div>
                  <span>Odgovor</span>
                  <strong>20 sekundi</strong>
                </div>
                <div>
                  <span>Način</span>
                  <strong>Za prijatelje</strong>
                </div>
              </div>
              <button class="btn secondary full" @click="leaveRoom">
                Napusti sobu
              </button>
            </div>
            <div class="spacer"></div>
            <div class="card" v-if="partyStore.isHost">
              <h2>Pozovi prijatelje</h2>
              <p class="muted">Dostupni prijatelji na jednom mjestu.</p>
              <p v-if="friendsError" class="error-text" role="alert">
                {{ friendsError }}
              </p>
              <p v-else-if="!partyFriends.length" class="muted">
                <router-link to="/prijatelji">Dodaj prijatelje</router-link>
                ili podijeli kod sobe.
              </p>
              <div
                v-for="friend in partyFriends"
                :key="friend.username"
                class="friend"
              >
                <PlayerAvatar
                  class="portrait"
                  :username="friend.username"
                  :avatar="appearanceFor(friend.username)?.avatar"
                  :frame="appearanceFor(friend.username)?.frame"
                  :size="36"
                />
                <div>
                  <strong>{{ friend.username }}</strong>
                  <small :class="{ offline: !friend.online }">
                    ● {{ presenceLabel(friend)
                    }}{{
                      friend.inviteStatus === 'declined' ? ' · Odbio poziv' : ''
                    }}
                  </small>
                </div>
                <button
                  class="btn secondary"
                  :disabled="!!inviting || !canInvite(friend)"
                  @click="inviteFriend(friend)"
                >
                  {{
                    inviting === friend.username
                      ? 'Šaljem…'
                      : canInvite(friend)
                      ? 'Pozovi'
                      : inviteChip(friend)
                  }}
                </button>
              </div>
              <p v-if="inviteError" class="error-text" role="alert">
                {{ inviteError }}
              </p>
            </div>
          </aside>
        </div>
      </template>
      <section v-else-if="partyStore.isCountdown" class="card dark center">
        <h2>Igra počinje za</h2>
        <strong class="countdown">{{ partyStore.remaining }}</strong>
      </section>
      <template v-else-if="partyStore.isPlaying">
        <div class="game-top">
          <div>
            <div class="eyebrow">PARTY / IGRA</div>
            <h2>Pitanje {{ partyStore.position }} / {{ questionCount }}</h2>
          </div>
          <div class="timer">{{ partyStore.remaining }} s</div>
        </div>
        <div class="progress">
          <i
            :style="{
              width:
                (100 * partyStore.position) / Math.max(1, questionCount) + '%',
            }"
          ></i>
        </div>
        <div class="spacer"></div>
        <div class="grid">
          <div class="card dark">
            <span class="pill">{{ phaseLabel }}</span>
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
          <aside class="card">
            <div class="eyebrow">TRENUTAČNI POREDAK</div>
            <h2>Rezultati uživo</h2>
            <p class="muted">
              {{ partyStore.answeredCount }} /
              {{ partyStore.players.length }} odgovorilo
            </p>
            <div
              v-for="(player, index) in partyStore.players"
              :key="player.userId || player.username"
              class="score-row"
              :class="{ mine: player.username === authStore.username }"
            >
              <b>{{ player.place || index + 1 }}.</b>
              <PlayerAvatar
                class="portrait"
                :username="player.username"
                :avatar="appearanceFor(player.username)?.avatar"
                :frame="appearanceFor(player.username)?.frame"
                :size="36"
              />
              <strong>{{ player.username }}</strong>
              <strong>{{ formatter.format(player.score) }}</strong>
            </div>
          </aside>
        </div>
      </template>
      <PartyResultsPanel
        v-else-if="partyStore.isFinished"
        :results="partyStore.results"
        :my-username="authStore.username || ''"
        :is-host="partyStore.isHost"
        :question-count="questionCount"
        @replay="replay"
        @new-party="leaveRoom"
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
  </div>
</template>
<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { usePartyStore } from '@/stores/partyStore'
import { useSettingsStore } from '@/stores/settingsStore'

import PartyQuestionPanel from '@/components/party/PartyQuestionPanel.vue'

import PartyResultsPanel from '@/components/party/PartyResultsPanel.vue'

import PartyLiveStandings from '@/components/party/PartyLiveStandings.vue'

import PlayerBanner from '@/components/players/PlayerBanner.vue'
import { presenceLabel } from '@/services/presenceService'
import PlayerAvatar from '@/components/players/PlayerAvatar.vue'

import { usePlayerAppearances } from '@/composables/usePlayerAppearances'
import { usePartyCountdownSound } from '@/composables/usePartyCountdownSound'

import {
  createParty,
  getPartyFriends,
  invitePartyFriend,
} from '@/services/partyService'

const route = useRoute()
const router = useRouter()

const authStore = useAuthStore()
const partyStore = usePartyStore()
const settingsStore = useSettingsStore()

const transitioning = ref(false)
const copyStatus = ref('')
const friendsError = ref('')
const openedFor = ref('')

const formatter = new Intl.NumberFormat('hr-HR')

const code = computed(() => String(route.params.code || '').toUpperCase())

const questionCount = computed(() => partyStore.questionCount)

const phaseLabel = computed(
  () =>
    ({
      review: 'Pregled pitanja',
      answer: 'Vrijeme za odgovor',
      reveal: 'Točan odgovor',
    }[partyStore.phase] || '')
)

// Animirani poredak prikazujemo samo u fazi
// otkrivanja odgovora, a nestaje čim krene
// sljedeće pitanje (pregled i odbrojavanje).

const showStandings = computed(
  () => partyStore.phase === 'reveal' && partyStore.players.length > 0
)

const correctAnswerLabel = computed(() => {
  const question = partyStore.question

  if (!question) return ''

  if (question.type === 'choice' || question.type === 'odd') {
    return question.options?.[question.correct] || ''
  }

  if (question.type === 'range') {
    const value = formatter.format(Number(question.answer) || 0)

    return question.unit ? value + ' ' + question.unit : value
  }

  const accepted = Array.isArray(question.accepted) ? question.accepted : []

  return accepted.slice(0, 2).join(' / ')
})

// =====================================
// POZIVANJE PRIJATELJA
// =====================================

const partyFriends = ref([])

const inviting = ref('')
const inviteError = ref('')

const { appearanceFor } = usePlayerAppearances(() =>
  partyStore.isFinished ? [] : [...partyFriends.value, ...partyStore.players]
)

let inviteTimer = null
let friendRequest = 0
let loadingFriends = false

async function loadPartyFriends() {
  if (!partyStore.isHost || !partyStore.isLobby || !partyStore.partyId) {
    return
  }

  loadingFriends = true
  const request = ++friendRequest
  try {
    const rows = await getPartyFriends(partyStore.partyId)
    if (request !== friendRequest) return
    partyFriends.value = rows
    friendsError.value = ''
  } catch {
    if (request === friendRequest)
      friendsError.value = 'Popis prijatelja trenutno nije dostupan.'
  } finally {
    if (request === friendRequest) loadingFriends = false
  }
}

function startInvitePolling() {
  stopInvitePolling()

  void loadPartyFriends()
  inviteTimer = window.setInterval(refreshVisibleFriends, 4000)
  window.addEventListener('focus', refreshVisibleFriends)
  document.addEventListener('visibilitychange', refreshVisibleFriends)
}

function refreshVisibleFriends() {
  if (!loadingFriends && !document.hidden) void loadPartyFriends()
}

function stopInvitePolling() {
  friendRequest++
  loadingFriends = false
  window.removeEventListener('focus', refreshVisibleFriends)
  document.removeEventListener('visibilitychange', refreshVisibleFriends)

  if (inviteTimer !== null) {
    window.clearInterval(inviteTimer)
    inviteTimer = null
  }
}

function canInvite(friend) {
  return friend.online && friend.activity === 'idle' && friend.inviteStatus !== 'pending'
}

function inviteChip(friend) {
  if (friend.inviteStatus === 'pending') return 'Pozvan'
  if (friend.inParty && friend.inviteStatus === 'accepted') return 'Prihvatio'
  return presenceLabel(friend)
}

async function inviteFriend(friend) {
  if (inviting.value || !canInvite(friend)) return

  inviting.value = friend.username
  inviteError.value = ''

  try {
    const id = partyStore.partyId
    await invitePartyFriend(id, friend.username)
    if (partyStore.partyId !== id || !partyStore.isLobby) return

    friend.inviteStatus = 'pending'

    await loadPartyFriends()
  } catch (error) {
    inviteError.value = error.message || 'Poziv nije poslan.'
  } finally {
    inviting.value = ''
  }
}

watch(
  () => [partyStore.partyId, partyStore.isHost, partyStore.isLobby],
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
    authStore.isRecovery,
    authStore.isAuthenticated,
    authStore.userId,
    code.value,
  ],
  () => {
    if (!authStore.initialized || !code.value) return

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

    transitioning.value = false
    openedFor.value = key
    copyStatus.value = ''
    inviteError.value = ''
    friendsError.value = ''

    void partyStore.open(code.value)
  },
  { immediate: true }
)

// =====================================
// AKCIJE
// =====================================

usePartyCountdownSound(partyStore, settingsStore.playSound)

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

async function copyInvite(onlyCode) {
  const url = new URL(
    router.resolve({
      name: 'party-room',
      params: { code: partyStore.code },
    }).href,
    window.location.href
  )
  const text = onlyCode
    ? partyStore.code
    : 'Pridruži mi se u partyju na Odokativno! Kod: ' +
      partyStore.code +
      (url.protocol === 'file:' ? '' : ' — ' + url.href)
  try {
    await navigator.clipboard.writeText(text)
    copyStatus.value = onlyCode ? 'Kod kopiran!' : 'Poziv kopiran!'
  } catch {
    copyStatus.value = text
  }
}

async function replay() {
  if (transitioning.value) return
  transitioning.value = true
  const categories = [...(partyStore.party?.categories || [])]

  const count = questionCount.value

  await partyStore.leave()

  try {
    const created = await createParty(categories, count)

    router.replace({
      name: 'party-room',
      params: { code: created.code },
    })
  } catch {
    router.push({ name: 'party' })
  }
}

async function leaveRoom() {
  if (transitioning.value) return
  transitioning.value = true
  await partyStore.leave()

  router.push({ name: 'party' })
}

onBeforeUnmount(() => {
  stopInvitePolling()

  if (partyStore.isLobby) {
    void partyStore.leave()
  } else {
    partyStore.reset()
  }
})
</script>
<style scoped src="@/styles/party.css"></style>
