<template>

  <section class="results">

    <header class="results-header">

      <span class="eyebrow">
        <v-icon size="18">mdi-trophy-outline</v-icon> PARTY ZAVRŠEN
      </span>

      <h2>To je to! Odlična partija.</h2>

      <p v-if="questionCount">
        {{ questionCount }} pitanja ·
        {{ results.length }} igrača
      </p>

    </header>

    <!-- POSTOLJE -->

    <div class="podium">

      <div
        v-for="player in podium"
        :key="player.userId"
        class="podium-card"
        :class="'place-' + player.place"
      >

        <PlayerAvatar :username="player.username" :avatar="appearanceFor(player.username)?.avatar" :frame="appearanceFor(player.username)?.frame" :size="54" class="podium-avatar" />
        <span class="podium-place">
          {{ player.place }}.
        </span>

        <strong class="podium-name">
          {{ player.username }}
        </strong>

        <span class="podium-score">
          {{ formatNumber(player.score) }} bodova
        </span>

      </div>

    </div>

    <!-- TABLICA -->

    <div class="results-table">

      <div class="table-head">

        <span>#</span>
        <span>Igrač</span>
        <span>Točno</span>
        <span>Bodovi</span>
        <span>XP</span>
        <span>Coins</span>

      </div>

      <div
        v-for="player in results"
        :key="player.userId"
        class="table-row"
        :class="{ 'is-me': player.username === myUsername }"
      >

        <span class="cell-place">
          {{ player.place }}.
        </span>

        <span class="cell-name">
          <PlayerAvatar :username="player.username" :avatar="appearanceFor(player.username)?.avatar" :frame="appearanceFor(player.username)?.frame" :size="28" />
          <span>{{ player.username }}</span>
        </span>

        <span>
          {{ player.correctCount }}/{{ questionCount }}
        </span>

        <strong>
          {{ formatNumber(player.score) }}
        </strong>

        <span class="reward">
          +{{ player.xp }} XP
        </span>

        <span class="reward">
          +{{ player.coins }}
        </span>

      </div>

    </div>

    <!-- MOJE NAGRADE -->

    <div
      v-if="mine"
      class="my-reward"
    >

      <div class="my-reward-item">

        <v-icon size="20">
          mdi-star-four-points-outline
        </v-icon>

        <span>Osvojeno XP</span>

        <strong>+{{ mine.xp }}</strong>

      </div>

      <div class="my-reward-item">

        <v-icon size="20">
          mdi-circle-multiple-outline
        </v-icon>

        <span>Osvojeno O-Coinsa</span>

        <strong>+{{ mine.coins }}</strong>

      </div>

    </div>

    <p class="reward-note">
      Party nosi manje nagrada od dnevnog izazova,
      ali više pitanja znači i više XP-a i coina.
    </p>

    <!-- AKCIJE -->

    <div class="actions">

      <v-btn
        v-if="isHost"
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        class="action"
        @click="emit('replay')"
      >
        Igraj opet
      </v-btn>

      <v-btn
        variant="outlined"
        prepend-icon="mdi-account-multiple-plus-outline"
        class="action"
        @click="emit('new-party')"
      >
        Novi party
      </v-btn>

      <v-btn
        variant="text"
        prepend-icon="mdi-exit-to-app"
        class="action"
        @click="emit('leave')"
      >
        Napusti
      </v-btn>

    </div>

  </section>

</template>

<script setup>
import { computed } from 'vue'
import PlayerAvatar from '@/components/players/PlayerAvatar.vue'
import { injectPlayerAppearances } from '@/composables/usePlayerAppearances'

const { appearanceFor } = injectPlayerAppearances()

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

const emit = defineEmits([
  'replay',
  'new-party',
  'leave',
])

const formatter = new Intl.NumberFormat('hr-HR')

const podium = computed(() =>
  props.results.slice(0, 3)
)

const mine = computed(() =>
  props.results.find(
    player => player.username === props.myUsername
  ) || null
)

function formatNumber(value) {
  return formatter.format(Number(value) || 0)
}
</script>

<style scoped>
.results {
  background: #181818;
  color: #fffdf6;
  border-radius: 20px;
  padding: 26px;
}

.eyebrow {
  display: block;
  color: #facc15;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.results-header h2 {
  font-size: clamp(26px, 4vw, 36px);
  font-weight: 700;
  letter-spacing: -1px;
  line-height: 1.15;
}

.results-header p {
  color: #b9b6ac;
  font-size: 13px;
  margin-top: 8px;
}

/* POSTOLJE */

.podium {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 24px;
}

.podium-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  border-radius: 12px;
  background: #242424;
  border: 1px solid #3a3a3a;
  min-width: 0;
}

.podium-card.place-1 {
  background: #2b2a1d;
  border-color: #facc15;
}

.podium-place {
  color: #d4d4d4;
  font-size: 11px;
  font-weight: 700;
}

.place-1 .podium-place {
  color: #facc15;
}

.podium-name {
  font-size: 15px;
  overflow-wrap: anywhere;
}

.podium-score {
  color: #b9b6ac;
  font-size: 12px;
}

/* TABLICA */

.results-table {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.table-head,
.table-row {
  display: grid;
  grid-template-columns:
    34px minmax(0, 2fr) 60px 80px 76px 60px;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
}

.table-head {
  color: #9a978c;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.table-row {
  background: #242424;
  border-radius: 8px;
  font-size: 13px;
}

.table-row.is-me {
  outline: 1.5px solid #facc15;
}

.cell-place {
  color: #b9b6ac;
  font-weight: 700;
}

.cell-name {
  overflow-wrap: anywhere;
}

.reward {
  color: #facc15;
  font-weight: 700;
}

/* MOJE NAGRADE */

.my-reward {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 20px;
}

.my-reward-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border-radius: 12px;
  background: #242424;
  color: #facc15;
  font-size: 12px;
}

.my-reward-item span {
  flex: 1;
  color: #d4d4d4;
}

.my-reward-item strong {
  font-size: 16px;
}

.reward-note {
  color: #9a978c;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 12px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.action {
  letter-spacing: 0;
  text-transform: none;
  font-weight: 700;
  border-radius: 9px;
}

@media (max-width: 599px) {
  .results {
    padding: 20px;
    border-radius: 16px;
  }

  .podium {
    grid-template-columns: minmax(0, 1fr);
  }

  .table-head {
    display: none;
  }

  .table-row {
    grid-template-columns:
      28px minmax(0, 1fr) 58px 54px;
    font-size: 12px;
  }

  .table-row .reward:last-child,
  .table-row > span:nth-child(3) {
    display: none;
  }

  .my-reward {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* PARTY 2.0 */
.results { border: 2px solid #181818; box-shadow: 0 4px 0 #d4a72c; }
.results-header { background: #facc15; border-radius: 14px; padding: 20px; color: #181818; }
.results-header .eyebrow, .results-header p { color: #45350c; }
.podium { align-items: end; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); }
.podium-card { align-items: center; text-align: center; min-height: 154px; padding: 12px 6px; background: #303030; }
.podium-card.place-1 { background: #facc15; color: #181818; min-height: 202px; order: 2; border-color: #facc15; }
.podium-card.place-2 { background: #d6d6d6; color: #181818; min-height: 180px; order: 1; }
.podium-card.place-3 { background: #deb38a; color: #181818; order: 3; }
.podium-card .podium-place { color: #181818; font-size: 24px; }
.podium-card .podium-score { color: #3d342d; font-weight: 700; }
.podium-avatar { margin-bottom: 4px; }
.cell-name { display: flex; align-items: center; gap: 7px; min-width: 0; }
.cell-name > span { min-width: 0; overflow-wrap: anywhere; }
.my-reward-item { border: 1px solid #555; }
.actions .action:first-child { background: #facc15 !important; color: #181818 !important; }
@media (max-width: 599px) { .results-header { padding: 16px; } .podium { gap: 6px; } .podium-name { font-size: 12px; } .podium-score { font-size: 11px; } .table-row { grid-template-columns: 22px minmax(0, 1fr) 54px 58px; gap: 5px; padding: 8px 6px; } .actions .action { width: 100%; } }
@media (max-width: 360px) { .podium-card { padding: 8px 4px; } .cell-name :deep(.player-avatar) { display: none; } }
</style>
