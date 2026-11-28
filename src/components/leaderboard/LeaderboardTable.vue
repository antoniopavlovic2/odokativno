<template>
  <div class="table-card">
    <div class="table-scroll">

      <table
        class="leaderboard-table"
        :class="{ 'weekly-table': weekly }"
        :aria-label="
          weekly
            ? 'Tjedna rang-lista'
            : 'Dnevna rang-lista'
        "
      >

        <thead>
          <tr>
            <th scope="col">Mjesto</th>
            <th scope="col">Igrač</th>

            <th
              v-if="weekly"
              scope="col"
              class="center"
            >
              Izazovi
            </th>

            <th
              scope="col"
              class="center correct-column"
            >
              Točno
            </th>

            <th
              scope="col"
              class="center time-column"
            >
              Vrijeme
            </th>

            <th scope="col" class="right">
              Bodovi
            </th>
          </tr>
        </thead>

        <tbody>

          <tr
            v-for="player in players"
            :key="player.username"
            :class="{ 'my-row': isMe(player) }"
          >

            <!-- PLASMAN -->

            <td class="rank-cell">
              <span
                class="rank-number"
                :class="'rank-' + player.placement"
              >
                {{ player.placement }}.
              </span>
            </td>

            <!-- IDENTITET IGRAČA -->

            <td class="identity-cell">

              <PlayerIdentity
                :player="player"
                :is-me="isMe(player)"
              />

            </td>

            <!-- TJEDNI NAPREDAK -->

            <td
              v-if="weekly"
              class="center games-cell"
            >

              <div
                class="games-count"
                :class="{
                  'perfect-week':
                    Number(player.games_played) === 7
                }"
              >

                <v-icon
                  v-if="Number(player.games_played) === 7"
                  size="16"
                >
                  mdi-fire
                </v-icon>

                {{ player.games_played }}/7

              </div>

              <div
                class="games-dots"
                aria-hidden="true"
              >

                <span
                  v-for="day in 7"
                  :key="day"
                  :class="{
                    'dot-completed':
                      day <= Number(player.games_played)
                  }"
                />

              </div>

            </td>

            <!-- TOČNI ODGOVORI -->

            <td class="center correct-cell correct-column">
              {{ player.correct_answers }}/{{ questionCount(player) }}
            </td>

            <!-- VRIJEME -->

            <td class="center time-column">
              {{ formatTime(player.response_time_ms) }}
            </td>

            <!-- BODOVI -->

            <td class="right score-cell">
              {{ formatNumber(player.score) }}
            </td>

          </tr>

        </tbody>

      </table>

    </div>
  </div>
</template>

<script setup>
import PlayerIdentity
  from '@/components/players/PlayerIdentity.vue'

import { providePlayerAppearances }
  from '@/composables/usePlayerAppearances'

const props = defineProps({

  players: {
    type: Array,
    default: () => [],
  },

  myUsername: {
    type: String,
    default: '',
  },

  totalQuestions: {
    type: Number,
    default: 7,
  },

  weekly: {
    type: Boolean,
    default: false,
  },

})

// Grupni dohvat izgleda svih igrača
providePlayerAppearances(() => props.players || [])

function isMe(player) {
  return (
    Boolean(props.myUsername) &&
    player.username === props.myUsername
  )
}

function questionCount(player) {

  if (props.weekly) {
    return Number(player.games_played || 0) * 7
  }

  return props.totalQuestions
}

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {
  return numberFormatter.format(value)
}

function formatTime(milliseconds) {

  const seconds = Math.floor(
    Math.max(
      0,
      Number(milliseconds) || 0
    ) / 1000
  )

  const minutes = Math.floor(seconds / 60)

  const remaining = seconds % 60

  return (
    String(minutes).padStart(2, '0') +
    ':' +
    String(remaining).padStart(2, '0')
  )
}
</script>

<style scoped>
.table-card {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  overflow: hidden;
  min-width: 0;
}

.table-scroll {
  overflow-x: auto;
}

.leaderboard-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 14px;
}

.leaderboard-table thead {
  background: #181818;
  color: #fffdf6;
}

.leaderboard-table th {
  padding: 16px 14px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.leaderboard-table td {
  padding: 14px;
  border-bottom: 1px solid #e5e2d8;
  vertical-align: middle;
}

.leaderboard-table tbody tr:last-child td {
  border-bottom: 0;
}

.leaderboard-table tbody tr {
  transition: background 150ms ease;
}

.leaderboard-table tbody tr:hover {
  background: #f4f1e7;
}

.leaderboard-table tbody tr.my-row {
  background: #fef3c7;
}

/* PLASMAN */

.rank-cell {
  width: 80px;
}

.rank-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 4px;
  border-radius: 8px;
  font-weight: 700;
  color: #66645d;
}

.rank-1 {
  color: #181818;
  background: #facc15;
}

.rank-2 {
  color: #181818;
  background: #d8d8d8;
}

.rank-3 {
  color: #181818;
  background: #deb38a;
}

/* IDENTITET */

.identity-cell {
  min-width: 0;
}

/* TJEDNI NAPREDAK */

.games-cell {
  white-space: nowrap;
}

.games-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.perfect-week {
  color: #15803d;
}

.games-dots {
  display: flex;
  justify-content: center;
  gap: 3px;
  margin-top: 6px;
}

.games-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d8d5ca;
}

.games-dots .dot-completed {
  background: #ca8a04;
}

/* OSTALI STUPCI */

.center {
  text-align: center;
}

.right {
  text-align: right;
}

.correct-cell {
  color: #15803d;
  font-weight: 600;
  white-space: nowrap;
}

.score-cell {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.time-column {
  white-space: nowrap;
}

/* MOBITELI */

@media (max-width: 600px) {

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 12px 8px;
  }

  .leaderboard-table th {
    font-size: 10px;
  }

  .rank-cell {
    width: 46px;
  }

  .rank-number {
    font-size: 12px;
    min-width: 28px;
    min-height: 28px;
  }

  .time-column {
    display: none;
  }

  .score-cell {
    font-size: 16px;
  }

  .correct-cell,
  .games-count {
    font-size: 12px;
  }

  .games-dots {
    gap: 2px;
  }

  .games-dots span {
    width: 5px;
    height: 5px;
  }
}

@media (max-width: 480px) {

  .weekly-table .correct-column {
    display: none;
  }

  .weekly-table :deep(.identity-avatar) {
    display: none;
  }
}

@media (max-width: 380px) {

  .leaderboard-table th,
  .leaderboard-table td {
    padding: 10px 6px;
  }
}

@media (prefers-reduced-motion: reduce) {

  .leaderboard-table tbody tr {
    transition: none;
  }
}
</style>