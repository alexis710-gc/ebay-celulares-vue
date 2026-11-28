<template>
  <q-header elevated class="bg-white text-dark">
    <q-toolbar class="q-gutter-x-sm">
      <q-btn
        flat
        round
        dense
        icon="tune"
        class="lt-md"
        aria-label="Filtros"
        @click="emit('toggle-filters')"
      />

      <q-btn
        flat
        no-caps
        dense
        class="text-weight-bold text-h6"
        to="/"
        aria-label="Inicio"
      >
        <q-icon name="smartphone" color="primary" class="q-mr-xs" />
        <span class="text-primary">Cel</span><span class="text-dark">Shop</span>
      </q-btn>

      <q-btn flat round dense icon="menu" aria-label="Abrir menú" class="lt-md">
        <q-menu anchor="bottom right" self="top right">
          <q-list style="min-width: 190px">
            <q-item clickable v-close-popup to="/">
              <q-item-section avatar><q-icon name="home" /></q-item-section>
              <q-item-section>Inicio</q-item-section>
            </q-item>
            <q-item clickable v-close-popup to="/publicar">
              <q-item-section avatar><q-icon name="add_circle_outline" /></q-item-section>
              <q-item-section>Nuevo anuncio</q-item-section>
            </q-item>
            <q-item clickable v-close-popup @click="emit('open-cart')">
              <q-item-section avatar><q-icon name="shopping_cart" /></q-item-section>
              <q-item-section>Carrito</q-item-section>
              <q-item-section side v-if="cartCount">{{ cartCount }}</q-item-section>
            </q-item>
            <q-item clickable v-close-popup to="/estadisticas">
              <q-item-section avatar><q-icon name="bar_chart" /></q-item-section>
              <q-item-section>Estadísticas</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </q-btn>

      <q-space class="gt-xs" />

      <q-input
        :model-value="search"
        dense
        outlined
        clearable
        debounce="300"
        placeholder="Buscar celulares, marcas..."
        class="col"
        style="max-width: 640px"
        @update:model-value="onSearch"
      >
        <template #prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-space class="gt-xs" />

      <q-btn flat no-caps icon="add_circle_outline" label="Publicar" to="/publicar" class="gt-sm" />
      <q-btn flat no-caps icon="bar_chart" label="Estadísticas" to="/estadisticas" class="gt-sm" />

      <q-btn flat round dense icon="shopping_cart" aria-label="Carrito" @click="emit('open-cart')">
        <q-badge v-if="cartCount > 0" color="negative" floating rounded>
          {{ cartCount }}
        </q-badge>
        <q-tooltip>Carrito</q-tooltip>
      </q-btn>
    </q-toolbar>
  </q-header>
</template>

<script setup>
defineProps({
  search: {
    type: String,
    default: ''
  },
  cartCount: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:search', 'toggle-filters', 'open-cart'])

function onSearch (value) {
  emit('update:search', value ?? '')
}
</script>
