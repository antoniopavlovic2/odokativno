<template>
  <section>
    <div class="hero">
      <div>
        <div class="eyebrow">PARTY / REZULTATI</div>
        <h1>To je to!</h1>
        <p>Još jedna partija, još jedan pobjednik.</p>
      </div>
      <div class="big" aria-hidden="true">★</div>
    </div>
    <div class="grid">
      <div class="card">
        <h2>Pobjedničko postolje</h2>
        <div
          class="podium"
          :style="{
            gridTemplateColumns:
              'repeat(' + Math.max(podium.length, 1) + ',minmax(0,1fr))',
          }"
        >
          <article
            v-for="player in podium"
            :key="player.username"
            :class="{ winner: player.place === 1 }"
          >
            <span class="medal">
              {{ ['🥇', '🥈', '🥉'][player.place - 1] }}
            </span>
            <PlayerAvatar
              class="portrait"
              :username="player.username"
              :avatar="appearanceFor(player.username)?.avatar"
              :frame="appearanceFor(player.username)?.frame"
              :size="40"
            />
            <strong>{{ player.username }}</strong>
            <small>{{ formatNumber(player.score) }} bodova</small>
          </article>
        </div>
        <h3>Konačan poredak</h3>
        <div
          v-for="(player, index) in results"
          :key="player.userId || player.username"
          class="score-row"
          :class="{ mine: player.username === myUsername }"
        >
          <b>{{ player.place || index + 1 }}.</b>
          <PlayerAvatar
            class="portrait"
            :username="player.username"
            :avatar="appearanceFor(player.username)?.avatar"
            :frame="appearanceFor(player.username)?.frame"
            :size="36"
          />
          <strong>
            {{ player.username }}
            <small>· {{ player.correctCount }}/{{ questionCount }}</small>
          </strong>
          <strong>{{ formatNumber(player.score) }}</strong>
        </div>
      </div>
      <aside class="card dark">
        <div class="eyebrow">TVOJE NAGRADE</div>
        <h2>Dobro odigrano.</h2>
        <p class="muted">
          {{ questionCount }} pitanja · {{ results.length }} igrača
        </p>
        <div v-if="mine" class="rewards">
          <div>
            <span>XP</span>
            <strong>+{{ mine.xp }}</strong>
          </div>
          <div>
            <span>O-Coins</span>
            <strong>+{{ mine.coins }}</strong>
          </div>
        </div>
        <button v-if="isHost" @click="emit('replay')" class="btn full">
          Igraj opet ↻
        </button>
        <div class="spacer"></div>
        <button @click="emit('new-party')" class="btn ghost full">
          Novi party
        </button>
      </aside>
    </div>
  </section>
</template>
<script setup>
import { computed } from 'vue'

import PlayerAvatar from '@/components/players/PlayerAvatar.vue'
import { usePlayerAppearances } from '@/composables/usePlayerAppearances'
const props = defineProps({
  results: {
    type: Array,
    default: () => [],
  },

  myUsername: {
    type: String,
    default: '',
  },

  isHost: {
    type: Boolean,
    default: false,
  },

  questionCount: {
    type: Number,
    default: 0,
  },
})

const emit = defineEmits(['replay', 'new-party'])

const formatter = new Intl.NumberFormat('hr-HR')

const { appearanceFor } = usePlayerAppearances(() => props.results)
const podium = computed(() => {
  const top = props.results.slice(0, 3)
  return top.length === 3 ? [top[1], top[0], top[2]] : top
})

const mine = computed(
  () =>
    props.results.find((player) => player.username === props.myUsername) || null
)

function formatNumber(value) {
  return formatter.format(Number(value) || 0)
}
</script>
<style scoped src="@/styles/party.css"></style>
