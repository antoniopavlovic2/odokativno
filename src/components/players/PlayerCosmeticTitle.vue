<template>
  <span
    v-if="title"
    class="cosmetic-title"
    :style="titleStyle"
    :title="rarity.label || title.rarity"
  >

    {{ title.name }}

  </span>
</template>


<script setup>

import { computed } from 'vue'

import { getShopRarity }

  from '@/utils/shopConfig'

import { getTitleDesign }

  from '@/utils/cosmeticStyles'


const props = defineProps({

  title: {

    type: Object,

    default: null,

  },

})


const rarity = computed(() =>

  getShopRarity(props.title?.rarity) || {}

)


const titleStyle = computed(() =>

  getTitleDesign(props.title) || {

    '--title-accent':
      rarity.value.color || '#CA8A04',

  }

)

</script>


<style scoped>

.cosmetic-title {
  display: inline-block;

  max-width: 100%;

  border-left: 3px solid var(--title-accent);

  padding: 2px 7px;

  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;

  overflow-wrap: anywhere;

  border-radius: 4px;
  line-height: 1.5;
}

</style>