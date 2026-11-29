<template>
  <v-dialog
  :model-value="modelValue"
  :persistent="saving"
  max-width="620"
  max-height="90dvh"
  scrollable
  @update:model-value="closeDialog"
>
    <div v-if="draft" class="editor">

      <div class="editor-header">
        <h2>Uredi predmet</h2>

        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          :disabled="saving"
          aria-label="Zatvori"
          @click="closeDialog(false)"
        />
      </div>

<!-- ITEM IDENTITY -->

      <div class="item-identity">

        <PlayerBanner
          v-if="(isSolidBanner && solidColor) || animatedStyle"
          :banner="draft"
          class="solid-banner-preview"
        />

        <img
          v-else-if="imageUrl && imageState !== 'error'"
          :key="imageUrl"
          :src="imageUrl"
          :alt="draft.name"
          class="preview-image"
          @load="onImageLoad"
          @error="onImageError"
        >

        <div v-else class="preview-placeholder">
          <v-icon size="38">
            {{ typeIcon }}
          </v-icon>
        </div>

        <div class="identity-details">

          <strong>{{ draft.name }}</strong>

          <span>{{ draft.code }}</span>

          <span
            class="rarity"
            :style="{ color: rarity.color }"
          >
            {{ rarity.label || draft.rarity }}
          </span>

        </div>

      </div>

<!-- EDIT FORM -->

      <form @submit.prevent="submit">

        <fieldset :disabled="saving">

          <label class="field">
            Naziv

            <input
              v-model="draft.name"
              maxlength="60"
              required
            >
          </label>

          <label class="field">
            Opis

            <textarea
              v-model="draft.description"
              maxlength="500"
              rows="3"
            />
          </label>

          <label class="field">
            Cijena u O-Coinsima

            <input
              v-model.number="draft.price"
              type="number"
              :min="priceLimits.min"
              :max="priceLimits.max"
              step="1"
              required
            >

            <small>
              Dopušteni raspon:
              {{ priceLimits.min }} –
              {{ priceLimits.max }} O
            </small>
          </label>

<!-- STATUS -->

          <div class="form-section">

            <h3>Dostupnost</h3>

            <label class="checkbox-field">

              <input
                v-model="draft.isActive"
                type="checkbox"
              >

              Aktivno u trgovini

            </label>

            <label class="checkbox-field">

              <input
                v-model="draft.isFeatured"
                type="checkbox"
                :disabled="!draft.isActive"
              >

              Istaknuti predmet

            </label>

            <p class="hint">
              Deaktivacija ne uklanja predmet
              iz inventara postojećih vlasnika.
            </p>

          </div>

<!-- IMAGE METADATA -->

          <div
            v-if="usesImage"
            class="form-section"
          >

            <h3>Slika i licenca</h3>

            <label class="field">

              R2 putanja

              <input
                v-model.trim="draft.imagePath"
                placeholder="shop/avatars/..."
              >

            </label>

            <div
              v-if="imageUrl"
              class="image-status"
              :class="`status--${imageState}`"
            >

              <v-icon size="18">

                {{
                  imageState === 'loaded'

                    ? 'mdi-check-circle'

                    : imageState === 'error'

                      ? 'mdi-alert-circle-outline'

                      : 'mdi-image-outline'
                }}

              </v-icon>

              {{
                imageState === 'loaded'

                  ? 'Slika se uspješno učitala.'

                  : imageState === 'error'

                    ? 'Slika se ne može učitati.'

                    : 'Provjera slike...'
              }}

              <a
                :href="imageUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                Otvori
              </a>

            </div>

            <p
              v-else-if="draft.imagePath"
              class="invalid-path"
            >
              Neispravna putanja ili R2 nije konfiguriran.
            </p>

            <label class="field">

              Izvor slike

              <input
                v-model.trim="draft.imageSourceUrl"
                type="url"
                placeholder="https://..."
              >

            </label>

            <label class="field">

              Autor i zasluge

              <textarea
                v-model="draft.imageCredit"
                rows="2"
                maxlength="1000"
              />

            </label>

            <label class="field">

              Licenca

              <input
                v-model.trim="draft.imageLicense"
                placeholder="CC-BY-4.0"
                maxlength="100"
              >

            </label>

            <label
              v-if="draft.isActive"
              class="checkbox-field review-field"
            >

              <input
                v-model="assetReviewed"
                type="checkbox"
              >

              Provjerio sam sliku i dopuštenje
              za njezino korištenje.

            </label>

          </div>

          <v-alert
            v-else-if="isSolidBanner"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            Jednobojni banner koristi CSS boju.
            Slika, R2 putanja i licenca nisu potrebne.
          </v-alert>

          <v-alert
            v-else-if="animatedStyle"
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            Animirani CSS banner koristi lokalni vizualni stil.
            Slika, R2 putanja i licenca nisu potrebne.
          </v-alert>

          <v-alert
            v-else
            type="info"
            variant="tonal"
            density="compact"
            class="mb-4"
          >
            Ovaj predmet koristi CSS ili tekst.
            Nemoj ga aktivirati dok njegov konačni
            vizualni stil nije implementiran.
          </v-alert>

        </fieldset>

<!-- ERRORS -->

        <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          density="compact"
          class="mb-4"
        >
          {{ errorMessage }}
        </v-alert>

        <p
          v-if="validationMessage"
          class="validation-message"
        >
          {{ validationMessage }}
        </p>

<!-- ACTIONS -->

        <v-btn
          type="submit"
          block
          flat
          class="save-button"
          :loading="saving"
          :disabled="saving || !canSave"
        >
          <v-icon start size="20">
            mdi-content-save-outline
          </v-icon>

          Spremi promjene

        </v-btn>

      </form>

    </div>
  </v-dialog>
</template>


<script setup>

import { ref, computed, watch } from 'vue'

import { getAssetUrl }
  from '@/services/assetService'

import {
  SHOP_ITEM_TYPES,
  getShopRarity,
} from '@/utils/shopConfig'

import { getSolidBannerColor, getAnimatedBannerStyle }
  from '@/utils/bannerStyles'

import PlayerBanner
  from '@/components/players/PlayerBanner.vue'


const props = defineProps({

  modelValue: Boolean,

  item: {
    type: Object,
    default: null,
  },

  saving: Boolean,

  errorMessage: {
    type: String,
    default: '',
  },

})


const emit = defineEmits([

  'update:modelValue',
  'save',

])


const draft = ref(null)

const imageState = ref('idle')

const assetReviewed = ref(false)


const PRICE_LIMITS = {

  common: { min: 100, max: 150 },

  uncommon: { min: 200, max: 300 },

  rare: { min: 400, max: 600 },

  epic: { min: 750, max: 1100 },

  legendary: { min: 1500, max: 2200 },

  mythic: { min: 3000, max: 4500 },

}


const priceLimits = computed(() =>

  PRICE_LIMITS[draft.value?.rarity] ||

  PRICE_LIMITS.common

)


const rarity = computed(() =>

  getShopRarity(draft.value?.rarity) || {}

)


const typeIcon = computed(() =>

  SHOP_ITEM_TYPES[draft.value?.itemType]?.icon ||

  'mdi-package-variant'

)


const isSolidBanner = computed(() =>

  draft.value?.itemType === 'banner' &&
  draft.value?.collectionKey === 'solid_colors'

)


const solidColor = computed(() =>

  isSolidBanner.value
    ? getSolidBannerColor(draft.value)
    : null

)


const animatedStyle = computed(() =>

  draft.value?.itemType === 'banner'
    ? getAnimatedBannerStyle(draft.value)
    : null

)


const usesImage = computed(() =>

  !isSolidBanner.value &&
  !animatedStyle.value &&

  ['avatar', 'banner'].includes(
    draft.value?.itemType
  )

)


const imageUrl = computed(() =>

  getAssetUrl(draft.value?.imagePath)

)


const validationMessage = computed(() => {

const item = draft.value

  if (!item) return 'Odaberi predmet.'

  if (!item.name?.trim()) {

    return 'Unesi naziv predmeta.'

  }

  if (

    !Number.isInteger(item.price) ||

    item.price < priceLimits.value.min ||

    item.price > priceLimits.value.max

  ) {

    return 'Cijena nije unutar dopuštenog raspona.'

  }

  if (isSolidBanner.value && !solidColor.value) {

    return 'Stil jednobojnog bannera nije podržan.'

  }

  if ((isSolidBanner.value || animatedStyle.value) && (

    item.imagePath?.trim() ||
    item.imageSourceUrl?.trim() ||
    item.imageCredit?.trim() ||
    item.imageLicense?.trim()

  )) {

    return 'CSS banner ne smije imati podatke o slici.'

  }

  if (item.isActive && usesImage.value) {

    if (

      !imageUrl.value ||

      !item.imageSourceUrl?.trim() ||

      !item.imageCredit?.trim() ||

      !item.imageLicense?.trim()

    ) {

      return 'Popuni sve podatke o slici i licenci.'

    }

    if (imageState.value !== 'loaded') {

      return 'Slika mora biti dostupna prije aktivacije.'

    }

    if (!assetReviewed.value) {

      return 'Potvrdi provjeru slike i licence.'

    }

  }

  return ''

})


const canSave = computed(() =>

  !!draft.value &&

  !validationMessage.value

)


// INITIALIZE EDITOR

watch(

  () => [props.modelValue, props.item],

  ([opened, item]) => {

    if (!opened || !item) {

      draft.value = null
      return

    }

    draft.value = {

      ...item,

      description: item.description || '',

      imagePath: item.imagePath || '',

      imageSourceUrl: item.imageSourceUrl || '',

      imageCredit: item.imageCredit || '',

      imageLicense: item.imageLicense || '',

    }

    imageState.value =
      imageUrl.value ? 'loading' : 'idle'

    assetReviewed.value = false

  },

  { immediate: true }

)


// VERIFY IMAGE

watch(imageUrl, (url) => {

  imageState.value = url ? 'loading' : 'idle'

  assetReviewed.value = false

}, {
  flush: 'sync',
})


watch(

  () => [

    draft.value?.imageSourceUrl,

    draft.value?.imageCredit,

    draft.value?.imageLicense,

  ],

  () => {

    assetReviewed.value = false

  }

)


watch(

  () => draft.value?.isActive,

  active => {

    if (!active && draft.value) {

      draft.value.isFeatured = false

    }

  }

)


function onImageLoad(event) {

  if (

    event.target.getAttribute('src') ===

    imageUrl.value

  ) {

    imageState.value = 'loaded'

  }

}


function onImageError(event) {

  if (

    event.target.getAttribute('src') ===

    imageUrl.value

  ) {

    imageState.value = 'error'

  }

}


function closeDialog(value) {

  if (!props.saving) {

    emit('update:modelValue', value)

  }

}


function submit() {

  if (props.saving || !canSave.value) return

  emit('save', {

    ...draft.value,

  })

}

</script>


<style scoped>

.editor {
  background: #fffdf6;
  color: #181818;
  border: 2px solid #181818;
  border-radius: 20px;
  padding: 24px;

  max-height: 85vh;
  max-height: 85dvh;

  overflow-y: auto;
  overflow-x: hidden;

  overscroll-behavior: contain;
  box-sizing: border-box;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 18px;
}

.editor-header h2 {
  font-size: 23px;
  font-weight: 700;
}

.item-identity {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 14px;
  background: #f0eee5;
  border-radius: 12px;
  margin-bottom: 20px;
}

.solid-banner-preview {
  width: 120px;
  min-height: 0;
  flex-shrink: 0;
  border: 1px solid #d4d4d4;
  border-radius: 8px;
}


.preview-image,
.preview-placeholder {
  width: 84px;
  height: 84px;
  flex-shrink: 0;
  border-radius: 12px;
}

.preview-image {
  object-fit: cover;
}

.preview-placeholder {
  display: grid;
  place-items: center;
  background: #181818;
  color: #facc15;
}

.identity-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.identity-details strong {
  font-size: 18px;
}

.identity-details span {
  font-size: 12px;
  color: #71717a;
}

.identity-details .rarity {
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

fieldset {
  border: 0;
  min-width: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 15px;
  font-size: 13px;
  font-weight: 600;
}

.field input,
.field textarea {
  width: 100%;
  background: #fff;
  color: #181818;
  border: 1px solid #a1a1aa;
  border-radius: 8px;
  padding: 10px 12px;
  font: inherit;
  font-weight: 400;
}

.field textarea {
  resize: vertical;
}

.field input:focus,
.field textarea:focus {
  outline: 2px solid #facc15;
  outline-offset: 1px;
}

.field small,
.hint {
  font-size: 11px;
  font-weight: 400;
  color: #71717a;
}

.form-section {
  border-top: 1px solid #d4d4d4;
  padding-top: 16px;
  margin-top: 18px;
  margin-bottom: 18px;
}

.form-section h3 {
  font-size: 16px;
  margin-bottom: 12px;
}

.checkbox-field {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 13px;
  font-size: 14px;
}

.checkbox-field input {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  accent-color: #181818;
}

.review-field {
  padding: 12px;
  background: #fef3c7;
  border-radius: 8px;
  font-size: 12px;
}

.image-status {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  padding: 10px;
  border-radius: 8px;
  background: #f0eee5;
  margin-bottom: 15px;
}

.image-status a {
  margin-left: auto;
  color: inherit;
  text-decoration: underline;
}

.status--loaded {
  color: #166534;
  background: #dcfce7;
}

.status--error,
.invalid-path,
.validation-message {
  color: #b91c1c;
}

.invalid-path,
.validation-message {
  font-size: 12px;
  margin-bottom: 12px;
}

.save-button {
  min-height: 46px;
  background: #facc15 !important;
  color: #181818 !important;
  border: 2px solid #181818;
  border-radius: 9px;
  font-weight: 700;
  letter-spacing: 0;
}

@media (max-width: 600px) {

  .editor {
    padding: 16px;
  }

}

</style>
