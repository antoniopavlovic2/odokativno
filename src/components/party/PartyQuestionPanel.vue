<template>

  <section class="question-panel">

    <!-- ZAGLAVLJE PITANJA -->

    <div class="question-header">

      <span class="type-chip">
        {{ typeLabel }}
      </span>

      <span class="category-chip">
        {{ question.category }}
      </span>

    </div>

    <h2>{{ question.question }}</h2>

    <p
      v-if="question.type === 'range'"
      class="hint"
    >
      Odgovor izrazi u:
      <strong>{{ question.unit || 'broj' }}</strong>
    </p>

    <!-- ODABIR ODGOVORA / IZBACI ULJEZA -->

    <div
      v-if="isChoice"
      class="options"
    >

      <button
        v-for="(option, index) in question.options"
        :key="option + index"
        type="button"
        class="option"
        :class="optionClass(index)"
        :disabled="locked"
        :aria-pressed="selected === index"
        @click="selected = index"
      >

        <span class="option-letter">
          {{ letters[index] }}
        </span>

        <span class="option-text">
          {{ option }}
        </span>

        <v-icon
          v-if="isReveal && correctIndex === index"
          size="20"
        >
          mdi-check-circle
        </v-icon>

      </button>

    </div>

    <!-- RASPON -->

    <div
      v-else-if="question.type === 'range'"
      class="range"
    >

      <div class="range-values">

        <strong>{{ formatNumber(range[0]) }}</strong>

        <span>–</span>

        <strong>{{ formatNumber(range[1]) }}</strong>

        <span>{{ question.unit }}</span>

      </div>

      <v-range-slider
        v-model="range"
        :min="question.min"
        :max="question.max"
        :step="question.step || 1"
        :disabled="locked"
        color="#facc15"
        track-color="#3d3d3d"
        thumb-color="#facc15"
        hide-details
        class="range-slider"
      />

      <p class="hint">
        Što je raspon uži i točniji,
        to više bodova nosi.
      </p>

    </div>

    <!-- UNESI ODGOVOR -->

    <div
      v-else
      class="text-answer"
    >

      <v-text-field
        v-model="text"
        label="Tvoj odgovor"
        variant="outlined"
        :disabled="locked"
        :maxlength="80"
        density="comfortable"
        hide-details
        @keyup.enter="confirm"
      />

      <p class="hint">
        Dovoljno je upisati naziv (npr. ime kluba ili države).
        Velika i mala slova ne igraju ulogu.
      </p>

    </div>

    <!-- POTVRDA -->

    <div class="actions">

      <v-btn
        v-if="!locked"
        class="confirm-button"
        color="#facc15"
        elevation="0"
        :loading="submitting"
        :disabled="!canConfirm"
        block
        height="48"
        append-icon="mdi-check"
        @click="confirm"
      >
        Potvrdi odgovor
      </v-btn>

      <div
        v-else
        class="locked"
      >

        <v-icon size="18">
          {{ phase === 'review'
            ? 'mdi-eye-outline'
            : 'mdi-check-circle-outline' }}
        </v-icon>

        {{ lockedLabel }}

      </div>

    </div>

    <!-- TOČAN ODGOVOR -->

    <div
      v-if="isReveal"
      class="answer-reveal"
    >

      <div class="reveal-line">

        <span>Točan odgovor:</span>

        <strong>{{ correctAnswerLabel }}</strong>

      </div>

      <p
        v-if="question.explanation"
        class="explanation"
      >
        {{ question.explanation }}
      </p>

    </div>

  </section>

</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({

  question: {
    type: Object,
    required: true,
  },

  position: {
    type: Number,
    default: 0,
  },

  phase: {
    type: String,
    default: 'review',
  },

  hasAnswered: {
    type: Boolean,
    default: false,
  },

  myAnswer: {
    type: Object,
    default: null,
  },

  submitting: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['submit'])

const letters = ['A', 'B', 'C', 'D']

const selected = ref(null)
const text = ref('')
const range = ref([0, 1])

const formatter = new Intl.NumberFormat('hr-HR')

const isChoice = computed(() =>
  ['choice', 'odd'].includes(props.question.type)
)

const isReveal = computed(() =>
  props.phase === 'reveal'
)

const locked = computed(() =>

  props.phase !== 'answer' ||
  props.hasAnswered ||
  props.submitting

)

const lockedLabel = computed(() => {
  if (props.phase === 'review') return 'Pregled pitanja — odgovor slijedi'
  if (props.submitting) return 'Šaljem odgovor…'
  if (props.hasAnswered) return 'Odgovor je poslan'
  if (props.phase === 'reveal') return 'Vrijeme za odgovor je završilo'
  return 'Pričekaj sljedeće pitanje'
})

const correctIndex = computed(() =>
  Number(props.question.correct)
)

const correctAnswerLabel = computed(() => {

  const question = props.question

  if (question.type === 'choice' || question.type === 'odd') {

    return question.options?.[question.correct] || '—'
  }

  if (question.type === 'range') {

    return formatNumber(question.answer) +
      (question.unit ? ' ' + question.unit : '')
  }

  return (question.accepted || [])
    .map(value => value)
    .slice(0, 3)
    .join(' / ')
})

const canConfirm = computed(() => {

  if (props.hasAnswered) return false

  if (isChoice.value) {
    return selected.value !== null
  }

  if (props.question.type === 'text') {
    return text.value.trim().length > 0
  }

  return true
})

const typeLabel = computed(() => ({

  choice: 'Odaberi točan odgovor',
  odd: 'Izbaci uljeza',
  range: 'Procijeni raspon',
  text: 'Unesi točan odgovor',

}[props.question.type] || 'Pitanje'))

function formatNumber(value) {

  return formatter.format(
    Number(value) || 0
  )
}

function optionClass(index) {

  const classes = []

  if (selected.value === index && !isReveal.value) {
    classes.push('option-selected')
  }

  if (isReveal.value && correctIndex.value === index) {
    classes.push('option-correct')
  }

  if (
    isReveal.value &&
    selected.value === index &&
    correctIndex.value !== index
  ) {
    classes.push('option-wrong')
  }

  return classes
}

// =====================================
// RESETIRANJE NA NOVO PITANJE
// =====================================

watch(
  () => props.position,
  () => {

    selected.value = null
    text.value = ''

    range.value = [
      Number(props.question.min) || 0,
      Number(props.question.max) || 1,
    ]
  },
  { immediate: true }
)

watch(
  () => props.question.min,
  () => {

    if (props.question.type !== 'range') return

    range.value = [
      Number(props.question.min) || 0,
      Number(props.question.max) || 1,
    ]
  }
)

// Odgovor koji je igrač već poslao
// vraćamo u obrazac.

watch(
  () => props.myAnswer,
  answer => {

    if (!answer) return

    if (typeof answer.index === 'number') {
      selected.value = answer.index
    }

    if (answer.text) {
      text.value = answer.text
    }

    if (
      answer.lo !== undefined &&
      answer.hi !== undefined
    ) {
      range.value = [answer.lo, answer.hi]
    }
  },
  { immediate: true }
)

function confirm() {

  if (locked.value || !canConfirm.value) return

  if (isChoice.value) {

    emit('submit', { index: selected.value })
    return
  }

  if (props.question.type === 'text') {

    const value = text.value.trim()

    if (!value) return

    emit('submit', { text: value })
    return
  }

  emit('submit', {
    lo: range.value[0],
    hi: range.value[1],
  })
}
</script>

<style scoped>
.question-panel {
  background: #181818;
  color: #fffdf6;
  border-radius: 20px;
  padding: 26px;
}

.question-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.type-chip {
  background: #facc15;
  color: #181818;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 5px 10px;
  border-radius: 20px;
}

.category-chip {
  border: 1px solid #4a4a4a;
  color: #d4d4d4;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 5px 10px;
  border-radius: 20px;
}

h2 {
  font-size: clamp(21px, 3vw, 28px);
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.6px;
}

.hint {
  color: #b9b6ac;
  font-size: 12px;
  line-height: 1.6;
  margin-top: 10px;
}

/* ODABIR */

.options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 20px;
}

.option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 64px;
  padding: 12px 14px;

  background: #242424;
  color: #fffdf6;
  border: 2px solid #363636;
  border-radius: 12px;

  font-size: 14px;
  font-weight: 600;
  text-align: left;

  cursor: pointer;
  transition: border-color 120ms ease, background 120ms ease;
}

.option:disabled {
  cursor: default;
}

.option:not(:disabled):hover {
  border-color: #806a1c;
}

.option-letter {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 8px;
  background: #383838;
  color: #facc15;
  font-size: 13px;
  font-weight: 700;
}

.option-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.option-selected {
  border-color: #facc15;
  background: #2b2a1d;
}

.option-correct {
  border-color: #16a34a;
  background: rgba(22, 163, 74, 0.18);
}

.option-wrong {
  border-color: #dc2626;
  background: rgba(220, 38, 38, 0.16);
}

/* RASPON */

.range {
  margin-top: 22px;
}

.range-values {
  display: flex;
  align-items: baseline;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 20px;
  color: #facc15;
}

.range-values span {
  color: #b9b6ac;
  font-size: 14px;
}

.range-slider {
  margin-top: 14px;
}

/* TEKST */

.text-answer {
  margin-top: 20px;
}

.text-answer :deep(.v-field) {
  background: #242424;
  color: #fffdf6;
}

.text-answer :deep(.v-field__outline) {
  color: #4a4a4a;
}

.text-answer :deep(input) {
  color: #fffdf6;
}

.text-answer :deep(.v-label) {
  color: #b9b6ac;
}

/* AKCIJE */

.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 22px;
}

.confirm-button {
  color: #181818 !important;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
  border-radius: 10px;
}

.locked {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #facc15;
  font-size: 13px;
  font-weight: 600;
}

/* TOČAN ODGOVOR */

.answer-reveal {
  margin-top: 20px;
  padding: 16px;
  background: #242424;
  border-radius: 12px;
}

.reveal-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 13px;
  color: #b9b6ac;
}

.reveal-line strong {
  color: #49d17a;
  font-size: 15px;
}

.explanation {
  color: #d4d4d4;
  font-size: 13px;
  line-height: 1.7;
  margin-top: 10px;
}

@media (max-width: 599px) {
  .question-panel {
    padding: 20px;
    border-radius: 16px;
  }

  .options {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* PARTY 2.0 */
.question-panel { border: 2px solid #181818; box-shadow: 0 4px 0 #d4a72c; }
.question-panel h2 { font-size: clamp(23px, 4vw, 34px); }
.option { min-height: 70px; border-color: #4a4a4a; }
.option-selected { background: #494019; border-color: #facc15; }
.option:focus-visible { outline: 2px solid #facc15; outline-offset: 3px; }
.option-correct { border-color: #4ade80; background: #153b23; }
.option-wrong { border-color: #f87171; background: #532b2b; }
.range-values { background: #292929; border: 1px solid #4a4a4a; border-radius: 12px; padding: 14px; }
.actions { justify-content: stretch; }
.locked { width: 100%; background: #292929; border-radius: 10px; padding: 12px; }
@media (prefers-reduced-motion: reduce) { .option { transition: none; } }
</style>
