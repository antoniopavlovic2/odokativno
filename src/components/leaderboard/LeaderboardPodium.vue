<template>
  <section
    v-if="players.length"
    class="podium-section"
    aria-label="Najbolje plasirani igrači"
  >

    <div class="podium-heading">

      <v-icon size="22">
        mdi-trophy-outline
      </v-icon>

      <h2>{{ title }}</h2>

    </div>

    <div
      class="podium"
      :class="{
        'podium-classic': classicPodium
      }"
    >

      <article
        v-for="player in orderedPlayers"
        :key="player.username"
        class="podium-player"
        :class="
          'place-' + player.placement
        "
      >

        <!-- KRUNA -->

        <div class="player-crown">

          <v-icon
            v-if="Number(player.placement) === 1"
            size="28"
          >
            mdi-crown
          </v-icon>

        </div>

        <!-- IDENTITET IGRAČA -->

        <PlayerIdentity
          :player="player"
          variant="podium"
        />

        <!-- BODOVI -->

        <div class="player-score">

          {{ formatNumber(player.score) }}

          <span>PTS</span>

        </div>

        <!-- POSTOLJE -->

        <div class="podium-base">

          <v-icon size="20">
            mdi-medal-outline
          </v-icon>

          <strong>
            {{ player.placement }}
          </strong>

          <span>MJESTO</span>

        </div>

      </article>

    </div>

  </section>
</template>

<script setup>
import { computed } from 'vue'

import PlayerIdentity
  from '@/components/players/PlayerIdentity.vue'

import { providePlayerAppearances }
  from '@/composables/usePlayerAppearances'

const props = defineProps({

  players: {
    type: Array,
    default: () => [],
  },

  title: {
    type: String,
    default: 'Najbolji danas',
  },

})

// Grupni dohvat izgleda igrača na podiju
providePlayerAppearances(() => props.players || [])

// =========================================
// KLASIČNO POSTOLJE
// =========================================

const classicPodium = computed(() => {

  const places = props.players.map(
    player => Number(player.placement)
  )

  return (

    places.length === 3 &&

    places[0] === 1 &&

    places[1] === 2 &&

    places[2] === 3

  )

})

// =========================================
// REDOSLIJED IGRAČA
// =========================================

const orderedPlayers = computed(() => {

  if (classicPodium.value) {

    return [
      props.players[1],
      props.players[0],
      props.players[2],
    ]

  }

  return props.players

})

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {

  return numberFormatter.format(value)

}
</script>

<style scoped>
.podium-section {
  margin: 36px 0;
}

.podium-heading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 24px;
}

.podium-heading h2 {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

/* POSTOLJE */

.podium {
  display: flex;
  justify-content: center;
  align-items: flex-end;

  gap: 12px;

  max-width: 650px;
  margin: 0 auto;
}

.podium-player {
  display: flex;
  flex-direction: column;
  align-items: center;

  flex: 1;
  max-width: 210px;
  min-width: 0;

  text-align: center;
}

/* KRUNA */

.player-crown {
  height: 34px;
  color: #a16207;
}

/* BODOVI */

.player-score {
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;

  margin: 12px 0 14px;
}

.player-score span {
  color: #66645d;
  font-size: 12px;
  font-weight: 500;
}

/* BAZA POSTOLJA */

.podium-base {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  width: 100%;
  height: 100px;

  background: #edeae0;
  border: 1px solid #181818;
  border-radius: 12px 12px 0 0;
}

.podium-base strong {
  font-size: 38px;
  line-height: 1.1;
}

.podium-base span {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-top: 4px;
}

/* MEDALJE */

.place-1 .podium-base {
  background: #facc15;
}

.place-2 .podium-base {
  background: #d8d8d8;
}

.place-3 .podium-base {
  background: #deb38a;
}

/* VISINE POSTOLJA */

.podium-classic .place-1 .podium-base {
  height: 130px;
}

.podium-classic .place-2 .podium-base {
  height: 100px;
}

.podium-classic .place-3 .podium-base {
  height: 80px;
}

/* MOBITELI */

@media (max-width: 600px) {

  .podium {
    gap: 7px;
  }

  .podium-section {
    margin: 28px 0;
  }

  .podium-heading h2 {
    font-size: 20px;
  }

  .player-score {
    font-size: 18px;
    margin-top: 10px;
  }

  .player-score span {
    font-size: 10px;
  }

  .podium-base strong {
    font-size: 30px;
  }

  .podium-classic .place-1 .podium-base {
    height: 110px;
  }

  .podium-classic .place-2 .podium-base {
    height: 85px;
  }

  .podium-classic .place-3 .podium-base {
    height: 70px;
  }

}
</style>