<!-- src/components/SidebarFilters.vue -->
<template>
  <q-scroll-area class="fit">
    <div class="q-pa-md">
      <div class="row items-center q-mb-sm">
        <div class="text-h6">Filtros</div>
        <q-badge v-if="activeCount" color="primary" rounded class="q-ml-sm">{{ activeCount }}</q-badge>
        <q-space />
        <q-btn
          flat
          dense
          no-caps
          color="primary"
          icon="filter_alt_off"
          label="Limpiar"
          :disable="!activeCount"
          @click="emit('reset')"
        />
      </div>

      <q-separator />

      <q-toggle
        :model-value="modelValue.newOnly"
        label="Nuevo"
        color="primary"
        class="q-mt-sm"
        @update:model-value="update('newOnly', $event)"
      />

      <q-expansion-item default-opened label="Marca" header-class="text-weight-medium" expand-separator>
        <q-option-group
          :model-value="modelValue.brands"
          :options="brandItems"
          type="checkbox"
          color="primary"
          @update:model-value="update('brands', $event)"
        />
      </q-expansion-item>

      <q-expansion-item label="Sistema operativo" header-class="text-weight-medium" expand-separator>
        <q-option-group
          :model-value="modelValue.systems"
          :options="systemItems"
          type="checkbox"
          color="primary"
          @update:model-value="update('systems', $event)"
        />
      </q-expansion-item>

      <q-expansion-item label="Pantalla" header-class="text-weight-medium" expand-separator>
        <q-option-group
          :model-value="modelValue.screens"
          :options="screenItems"
          type="checkbox"
          color="primary"
          @update:model-value="update('screens', $event)"
        />
      </q-expansion-item>

      <q-expansion-item default-opened label="Condición" header-class="text-weight-medium" expand-separator>
        <q-option-group
          :model-value="modelValue.conditions"
          :options="conditionItems"
          type="checkbox"
          color="primary"
          @update:model-value="update('conditions', $event)"
        />
      </q-expansion-item>

      <q-expansion-item default-opened label="Almacenamiento" header-class="text-weight-medium" expand-separator>
        <q-option-group
          :model-value="modelValue.storage"
          :options="storageItems"
          type="checkbox"
          color="primary"
          @update:model-value="update('storage', $event)"
        />
      </q-expansion-item>

      <q-expansion-item default-opened label="Precio (USD)" header-class="text-weight-medium" expand-separator>
        <div class="row q-col-gutter-sm q-pa-sm">
          <div class="col-6">
            <q-input
              :model-value="modelValue.priceRange.min"
              type="number"
              dense
              outlined
              prefix="$"
              label="Desde"
              :min="priceLimits.min"
              :max="modelValue.priceRange.max"
              @update:model-value="updatePriceBound('min', $event)"
            />
          </div>
          <div class="col-6">
            <q-input
              :model-value="modelValue.priceRange.max"
              type="number"
              dense
              outlined
              prefix="$"
              label="Hasta"
              :min="modelValue.priceRange.min"
              :max="priceLimits.max"
              @update:model-value="updatePriceBound('max', $event)"
            />
          </div>
        </div>
      </q-expansion-item>

      <q-separator />

      <q-toggle
        :model-value="modelValue.freeShipping"
        label="Solo envío gratis"
        color="primary"
        class="q-mt-md"
        @update:model-value="update('freeShipping', $event)"
      />
    </div>
  </q-scroll-area>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  brandOptions: {
    type: Array,
    default: () => []
  },
  storageOptions: {
    type: Array,
    default: () => []
  },
  systemOptions: {
    type: Array,
    default: () => []
  },
  screenOptions: {
    type: Array,
    default: () => []
  },
  priceLimits: {
    type: Object,
    default: () => ({ min: 0, max: 1000 })
  }
})

const emit = defineEmits(['update:modelValue', 'reset'])

const brandItems = computed(() => props.brandOptions.map((b) => ({ label: b, value: b })))
const storageItems = computed(() => props.storageOptions.map((s) => ({ label: `${s} GB`, value: s })))
const systemItems = computed(() => props.systemOptions.map((system) => ({ label: system, value: system })))
const screenItems = computed(() => props.screenOptions.map((screen) => ({ label: `${screen} pulgadas`, value: screen })))
const conditionItems = [
  { label: 'Nuevo', value: 'Nuevo' },
  { label: 'Reacondicionado', value: 'Reacondicionado' },
  { label: 'Usado', value: 'Usado' }
]

const activeCount = computed(() => {
  const f = props.modelValue
  return (
    f.brands.length +
    f.conditions.length +
    f.systems.length +
    f.screens.length +
    f.storage.length +
    (f.newOnly ? 1 : 0) +
    (f.freeShipping ? 1 : 0) +
    (f.priceRange.min > props.priceLimits.min || f.priceRange.max < props.priceLimits.max ? 1 : 0)
  )
})

function update (key, value) {
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function updatePriceBound (bound, value) {
  const current = props.modelValue.priceRange
  const defaultValue = bound === 'min' ? props.priceLimits.min : props.priceLimits.max
  const parsed = value === '' || value === null ? defaultValue : Number(value)
  if (!Number.isFinite(parsed)) return

  const next = { ...current }
  if (bound === 'min') {
    next.min = Math.max(props.priceLimits.min, Math.min(parsed, current.max))
  } else {
    next.max = Math.min(props.priceLimits.max, Math.max(parsed, current.min))
  }
  update('priceRange', next)
}
</script>
