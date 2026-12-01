<template>

  <section
    class="leaderboard"
    :class="{ 'leaderboard-full': full }"
  >

    <header class="leaderboard-header">

      <h3>{{ title }}</h3>

      <span class="counter">
        {{ answeredLabel }}
      </span>

    </header>

    <ol class="leaderboard-list">

      <li
        v-for="(player, index) in rows"
        :key="player.userId"
        class="leaderboard-row"
        :class="{
          'is-me': player.username === myUsername,
          'is-correct': phase === 'reveal' && player.answeredCorrect,
        }"
      >

        <span class="place">
          {{ index + 1 }}.
        </span>

        <div class="player-block">

          <div class="player-line">

            <strong>{{ player.username }}</strong>

            <span
              v-if="player.username === myUsername"
              class="you"
            >
              ti
            </span>

            <v-icon
              v-if="player.isHost"
              size="14"
              class="host-icon"
            >
              mdi-crown-outline
            </v-icon>

          </div>

          <span class="player-status">

            <template v-if="phase === 'reveal'">

              <span
                v-if="player.answeredCorrect"
                class="status-correct"
              >
                točno
              </span>

              <span
                v-else-if="player.answered"
                class="status-wrong"
              >
                netočno
              </span>

              <span
                v-else
                class="status-muted"
              >
                bez odgovora
              </span>

            </template>

            <span
              v-else-if="player.answered"
              class="status-ready"
            >
              odgovorio
            </span>

            <span
              v-else
              class="status-muted"
            >
              razmišlja…
            </span>

          </span>

        </div>

        <span class="movement">

          <template v-if="movementFor(player.username) > 0">

            <v-icon
              size="15"
              class="up"
            >
              mdi-arrow-up-bold
            </v-icon>

            {{ movementFor(player.username) }}

          </template>

          <template v-else-if="movementFor(player.username) < 0">

            <v-icon
              size="15"
              class="down"
            >
              mdi-arrow-down-bold
            </v-icon>

            {{ Math.abs(movementFor(player.username)) }}

          </template>

        </span>

        <strong class="score">
          {{ formatNumber(player.score) }}
        </strong>

      </li>

    </ol>

  </section>

</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({

  players: {
    type: Array,
    default: () => [],
  },

  phase: {
    type: String,
    default: 'lobby',
  },

  previousOrder: {
    type: Array,
    default: () => [],
  },

  myUsername: {
    type: String,
    default: '',
  },

  title: {
    type: String,
    default: 'Poredak',
  },

  full: {
    type: Boolean,
    default: false,
  },
})

const formatter = new Intl.NumberFormat('hr-HR')

const rows = computed(() => props.players)

const answeredLabel = computed(() => {

  const answered = props.players.filter(
    player => player.answered
  ).length

  if (!props.players.length) return ''

  return answered + '/' + props.players.length
    + ' odgovorilo'
})

function formatNumber(value) {
  return formatter.format(Number(value) || 0)
}

// Koliko je mjesta igrač dobio ili izgubio
// u odnosu na prethodno pitanje.

function movementFor(username) {

  if (!props.previousOrder.length) return 0

  const before = props.previousOrder.indexOf(username)

  if (before < 0) return 0

  const after = rows.value.findIndex(
    player => player.username === username
  )

  if (after < 0) return 0

  return before - after
}
</script>

<style scoped>
.leaderboard {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 18px;
}

.leaderboard-full {
  padding: 22px;
}

.leaderboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.leaderboard-header h3 {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.counter {
  font-size: 11px;
  color: #66645d;
}

.leaderboard-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.leaderboard-row {
  display: flex;
  align-items: center;
  gap: 10px;

  padding: 10px;
  border-radius: 10px;
  background: #f4f1e7;

  transition: background 150ms ease;
}

.leaderboard-row.is-me {
  outline: 1.5px solid #d4a72c;
}

.leaderboard-row.is-correct {
  background: #e8f7ec;
}

.place {
  width: 26px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  color: #66645d;
}

.player-block {
  flex: 1;
  min-width: 0;
}

.player-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.player-line strong {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.you {
  background: #181818;
  color: #facc15;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 20px;
}

.host-icon {
  color: #a16207;
}

.player-status {
  display: block;
  font-size: 10px;
  margin-top: 2px;
}

.status-ready {
  color: #a16207;
  font-weight: 600;
}

.status-correct {
  color: #15803d;
  font-weight: 700;
}

.status-wrong {
  color: #b91c1c;
  font-weight: 600;
}

.status-muted {
  color: #8a8778;
}

.movement {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
}

.movement .up {
  color: #15803d;
}

.movement .down {
  color: #b91c1c;
}

.score {
  flex-shrink: 0;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 599px) {
  .leaderboard {
    padding: 14px;
  }

  .player-line strong {
    font-size: 13px;
  }
}
</style>
