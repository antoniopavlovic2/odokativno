<template>
  <section class="appearance-card">

    <PlayerBanner
      :banner="appearance?.banner"
    />

    <div class="appearance-content">

      <div class="appearance-identity">

        <PlayerAvatar
          :username="username"
          :avatar="appearance?.avatar"
          :frame="appearance?.frame"
          :size="90"
        />

        <div class="identity-text">

          <span class="appearance-label">
            IZGLED PROFILA
          </span>

          <h2>{{ username }}</h2>

          <PlayerCosmeticTitle
            :title="appearance?.title"
          />

          <span class="avatar-name">
            {{
              appearance?.avatar?.name ||
              'Zadani avatar'
            }}
          </span>

        </div>

      </div>


      <!-- CREDITS -->

      <details
        v-if="creditedItems.length"
        class="appearance-credits"
      >

        <summary>
          Autori i licence vizuala
        </summary>

        <div
          v-for="item in creditedItems"
          :key="item.code"
          class="credit-item"
        >

          <strong>{{ item.name }}</strong>

          <span>{{ item.imageCredit }}</span>

          <a
            v-if="safeUrl(item.imageSourceUrl)"
            :href="safeUrl(item.imageSourceUrl)"
            target="_blank"
            rel="noopener noreferrer"
          >
            Izvor
          </a>

          <a
            v-if="licenseUrl(item.imageLicense)"
            :href="licenseUrl(item.imageLicense)"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ item.imageLicense }}
          </a>

          <span v-else>
            {{ item.imageLicense }}
          </span>

        </div>

      </details>


      <v-alert
        v-if="own && equipmentStore.errorMessage"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-4"
      >

        {{ equipmentStore.errorMessage }}

        <v-btn
          variant="text"
          size="small"
          @click="equipmentStore.loadEquipment()"
        >
          Osvježi
        </v-btn>

      </v-alert>


      <!-- OWN PROFILE ACTION -->

      <v-btn
        v-if="own"
        :to="{
          name: 'shop',
          query: {
            tab: 'inventory'
          }
        }"
        block
        flat
        class="customize-button"
      >

        <v-icon start size="20">
          mdi-palette-outline
        </v-icon>

        Uredi izgled

      </v-btn>

    </div>

  </section>
</template>


<script setup>

import { computed, onMounted } from 'vue'

import { useEquipmentStore }

  from '@/stores/equipmentStore'

import { usePlayerAppearances }

  from '@/composables/usePlayerAppearances'

import PlayerAvatar

  from '@/components/players/PlayerAvatar.vue'

import PlayerBanner

  from '@/components/players/PlayerBanner.vue'

import PlayerCosmeticTitle

  from '@/components/players/PlayerCosmeticTitle.vue'


const props = defineProps({

  username: {

    type: String,

    required: true,

  },

  own: {

    type: Boolean,

    default: false,

  },

})


const equipmentStore = useEquipmentStore()


const publicAppearance = usePlayerAppearances(

  () => props.own ? [] : [props.username]

)


const appearance = computed(() =>

  props.own

    ? equipmentStore.equipment

    : publicAppearance.appearanceFor(
        props.username
      )

)


const creditedItems = computed(() =>

  [

    appearance.value?.avatar,

    appearance.value?.banner,

  ].filter(item =>

    item &&

    (
      item.imageCredit ||
      item.imageLicense
    )

  )

)


const LICENSE_URLS = {

  'CC-BY-SA-4.0':

    'https://creativecommons.org/licenses/by-sa/4.0/',

  'CC-BY-2.0':

    'https://creativecommons.org/licenses/by/2.0/',

  'CC-BY-4.0':

    'https://creativecommons.org/licenses/by/4.0/',

  'CC0-1.0':

    'https://creativecommons.org/publicdomain/zero/1.0/',

}


function licenseUrl(license) {

  return LICENSE_URLS[license] || ''

}


function safeUrl(value) {

  try {

    const url = new URL(value)

    return url.protocol === 'https:'

      ? url.href

      : ''

  } catch {

    return ''

  }

}


onMounted(() => {

  if (

    props.own &&

    equipmentStore.canLoad

  ) {

    equipmentStore.loadEquipment()

  }

})

</script>


<style scoped>

.appearance-card {
  overflow: hidden;

  background: #fffdf6;
  color: #181818;

  border: 2px solid #181818;
  border-radius: 18px;
}


.appearance-content {
  padding: 20px;
}


.appearance-identity {
  display: flex;
  align-items: center;
  gap: 16px;
}


.identity-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  min-width: 0;
}


.appearance-label {
  color: #71717a;

  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.3px;
}


.identity-text h2 {
  font-size: 25px;
  font-weight: 700;
  overflow-wrap: anywhere;
}


.avatar-name {
  font-size: 12px;
  color: #71717a;
}


.appearance-credits {
  margin-top: 18px;
  font-size: 11px;
  color: #71717a;
}


.appearance-credits summary {
  cursor: pointer;
}


.credit-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  margin-top: 10px;
  padding: 10px;

  background: #f0eee5;
  border-radius: 8px;

  overflow-wrap: anywhere;
}


.credit-item a {
  color: #181818;
  text-decoration: underline;
}


.customize-button {
  margin-top: 20px;
  min-height: 44px;

  background: #facc15 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 9px;

  letter-spacing: 0;
  font-weight: 700;
}


@media (max-width: 600px) {

  .appearance-content {
    padding: 15px;
  }

  .identity-text h2 {
    font-size: 20px;
  }

}

</style>