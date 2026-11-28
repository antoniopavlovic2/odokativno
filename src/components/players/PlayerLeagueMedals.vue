
<template>
  <section class="medals-card">

    <header class="medals-heading">

      <div class="heading-icon">
        <v-icon size="25">
          mdi-medal-outline
        </v-icon>
      </div>

      <div>

        <h2>Medalje i priznanja.</h2>

        <p>
          Osvojeno u službenim tjednim ligama.
        </p>

      </div>

    </header>

    <!-- UČITAVANJE -->

    <div
      v-if="loading"
      class="medals-state"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="25"
      />

      <span>Učitavanje medalja...</span>

    </div>

    <!-- GREŠKA -->

    <div
      v-else-if="errorMessage"
      class="medals-state"
    >

      <span>{{ errorMessage }}</span>

      <v-btn
        size="small"
        variant="text"
        prepend-icon="mdi-refresh"
        @click="loadMedals"
      >
        Pokušaj ponovno
      </v-btn>

    </div>

    <template v-else-if="medals">

      <!-- MEDALJE -->

      <div class="medals-grid">

        <div
          v-for="item in medalItems"
          :key="item.label"
          class="medal-tile"
          :class="{
            'medal-empty': item.count === 0
          }"
        >

          <svg
            viewBox="0 0 64 76"
            class="medal-svg"
            aria-hidden="true"
          >

            <path
              d="M14 2 H30 L39 38 H22 Z"
              fill="#262626"
            />

            <path
              d="M34 2 H50 L42 38 H25 Z"
              fill="#555555"
            />

            <circle
              cx="32"
              cy="48"
              r="23"
              :fill="item.color"
              stroke="#181818"
              stroke-width="2"
            />

            <circle
              cx="32"
              cy="48"
              r="17.5"
              fill="none"
              stroke="#181818"
              stroke-opacity="0.3"
              stroke-width="1.5"
            />

            <text
              x="32"
              y="55"
              text-anchor="middle"
              font-size="22"
              font-weight="700"
              fill="#181818"
            >

              {{ item.rank }}

            </text>

          </svg>

          <strong>
            {{ formatNumber(item.count) }}
          </strong>

          <span>{{ item.label }}</span>

        </div>

      </div>

      <!-- OSTALA PRIZNANJA -->

      <div class="league-stats">

        <div
          v-for="item in statisticItems"
          :key="item.label"
          class="stat-row"
        >

          <v-icon
            size="21"
            :color="item.color"
          >

            {{ item.icon }}

          </v-icon>

          <span>{{ item.label }}</span>

          <strong>{{ item.value }}</strong>

        </div>

      </div>

      <p
        v-if="Number(medals.leaguesPlayed) === 0"
        class="medals-note"
      >
        Ovaj igrač još nema završenih
        službenih tjednih liga.
      </p>

    </template>

    <p v-else class="medals-note">
      Podaci o medaljama nisu dostupni.
    </p>

    <v-btn
      :to="{
        name: 'weekly-history',
        params: {
          weekStart: '',
        },
      }"
      variant="outlined"
      block
      class="history-button"
      prepend-icon="mdi-trophy-outline"
      append-icon="mdi-arrow-right"
    >
      Dvorana slavnih
    </v-btn>

  </section>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onBeforeUnmount,
} from 'vue'

import {
  getPublicPlayerMedals,
} from '@/services/weeklyHistoryService'

const props = defineProps({

  username: {
    type: String,
    required: true,
  },

})

const medals = ref(null)

const loading = ref(false)

const errorMessage = ref('')

let requestId = 0

const numberFormatter =
  new Intl.NumberFormat('hr-HR')

function formatNumber(value) {
  return numberFormatter.format(value ?? 0)
}

const medalItems = computed(() => [

  {
    rank: 1,
    label: 'Zlatne',
    color: '#facc15',
    count: Number(medals.value?.gold || 0),
  },

  {
    rank: 2,
    label: 'Srebrne',
    color: '#d4d4d8',
    count: Number(medals.value?.silver || 0),
  },

  {
    rank: 3,
    label: 'Brončane',
    color: '#deb38a',
    count: Number(medals.value?.bronze || 0),
  },

])

const statisticItems = computed(() => {

  const data = medals.value

  if (!data) return []

  return [

    {
      label: 'Top 10 plasmana',
      icon: 'mdi-trophy-outline',
      color: '#a16207',
      value: formatNumber(data.top10),
    },

    {
      label: 'Savršeni tjedni',
      icon: 'mdi-fire',
      color: '#ea580c',
      value: formatNumber(data.perfectWeeks),
    },

    {
      label: 'Odigranih liga',
      icon: 'mdi-calendar-check-outline',
      color: '#a16207',
      value: formatNumber(data.leaguesPlayed),
    },

    {
      label: 'Najbolji plasman',
      icon: 'mdi-podium',
      color: '#a16207',
      value: data.bestPlacement
        ? formatNumber(data.bestPlacement) + '.'
        : '—',
    },

  ]

})

async function loadMedals() {

  const request = ++requestId

  const username = props.username

  medals.value = null

  errorMessage.value = ''

  if (!username) {
    loading.value = false
    return
  }

  loading.value = true

  try {

    const data =
      await getPublicPlayerMedals(username)

    if (request !== requestId) return

    medals.value = data || null

  } catch (error) {

    if (request !== requestId) return

    console.error('[PLAYER MEDALS]', error)

    errorMessage.value =
      'Medalje trenutačno nisu dostupne.'

  } finally {

    if (request === requestId) {
      loading.value = false
    }

  }

}

watch(

  () => props.username,

  () => {
    void loadMedals()
  },

  {
    immediate: true,
    flush: 'sync',
  }

)

onBeforeUnmount(() => {
  requestId++
})
</script>

<style scoped>
.medals-card {
  background: #fffdf6;
  color: #181818;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 22px;
  min-width: 0;
}

.medals-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.heading-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #facc15;
  flex-shrink: 0;
}

.medals-heading h2 {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.6px;
}

.medals-heading p {
  color: #66645d;
  font-size: 12px;
  margin-top: 4px;
}

.medals-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.medal-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 16px 6px;
  background: #f8f6ed;
  border-radius: 10px;
  text-align: center;
  min-width: 0;
}

.medal-svg {
  width: 60px;
  max-width: 100%;
  height: auto;
}

.medal-tile strong {
  font-size: 28px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.medal-tile span {
  color: #66645d;
  font-size: 11px;
}

.medal-empty .medal-svg {
  filter: grayscale(1);
  opacity: 0.4;
}

.league-stats {
  margin-top: 16px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 0;
  border-bottom: 1px solid #e5e2d8;
}

.stat-row span {
  flex: 1;
  font-size: 13px;
  color: #66645d;
}

.stat-row strong {
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.medals-note {
  color: #66645d;
  font-size: 12px;
  line-height: 1.6;
  margin-top: 16px;
}

.medals-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 90px;
  font-size: 12px;
  color: #66645d;
}

.history-button {
  margin-top: 20px;
  border-radius: 8px;
  text-transform: none;
  font-weight: 600;
  letter-spacing: 0;
}

@media (max-width: 600px) {

  .medals-card {
    padding: 16px;
  }

  .medals-heading h2 {
    font-size: 19px;
  }

  .medal-svg {
    width: 48px;
  }

  .medal-tile strong {
    font-size: 24px;
  }

}
</style>
