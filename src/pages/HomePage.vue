<template>
  <q-layout view="hHh LpR fFf">
    <Navbar
      v-model:search="search"
      :cart-count="cartCount"
      @toggle-filters="drawerOpen = !drawerOpen"
      @open-cart="cartOpen = true"
    />

    <q-drawer v-model="drawerOpen" show-if-above bordered :width="280" :breakpoint="1024">
      <SidebarFilters
        v-model="filters"
        :brand-options="brandOptions"
        :storage-options="storageOptions"
        :system-options="systemOptions"
        :screen-options="screenOptions"
        :price-limits="priceLimits"
        @reset="resetFilters"
      />
    </q-drawer>

    <q-page-container>
      <q-page class="q-pa-md">
        <div class="row items-center q-mb-md q-col-gutter-sm">
          <div class="col-12 col-sm">
            <div class="text-h6">Celulares</div>
            <div class="text-caption text-grey-7">{{ filteredProducts.length }} resultados</div>
          </div>
          <div class="col-12 col-sm-4 col-md-3">
            <q-select
              v-model="sortBy"
              :options="sortOptions"
              option-value="value"
              option-label="label"
              emit-value
              map-options
              outlined
              dense
              label="Ordenar por"
            />
          </div>
        </div>

        <div v-if="loading" class="flex flex-center q-pa-xl">
          <q-spinner color="primary" size="48px" />
          </div>
          
        <div v-else-if="paginatedProducts.length" class="row q-col-gutter-md">
           <div
              v-for="p in paginatedProducts"
              :key="p.id"
              class="col-6 col-sm-4 col-md-3 col-xl-2"
            >
            <ProductCard :product="p" @view-detail="goToDetail" @add-to-cart="addToCart" />
          </div>
        </div>

        <div v-else class="column items-center q-pa-xl text-grey-7">
          <q-icon name="search_off" size="64px" />
          <div class="text-h6 q-mt-md">Sin resultados</div>
          <div class="q-mb-md">Prueba con otra búsqueda o ajusta los filtros.</div>
          <q-btn color="primary" unelevated icon="filter_alt_off" label="Limpiar filtros" @click="clearAll" />
        </div>

        <div v-if="totalPages > 1" class="flex flex-center q-mt-lg">
          <q-pagination
            v-model="page"
            :max="totalPages"
            :max-pages="6"
            direction-links
            boundary-links
            color="primary"
          />
        </div>
      </q-page>
    </q-page-container>

    <CartDialog v-model="cartOpen" />
  </q-layout>
</template>

<script setup>
import {ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import Navbar from '../components/Navbar.vue'
import SidebarFilters from '../components/SidebarFilters.vue'
import ProductCard from '../components/ProductCard.vue'
import CartDialog from '../components/CartDialog.vue'
import { useCart } from '../composables/useCart'

const $q = useQuasar()
const router = useRouter()
const { count: cartCount, addItem } = useCart()

import {getAds} from '../services/ads'

const products = ref ([])
const loading = ref (true)

const PER_PAGE = 25

const brandOptions = computed(() => [...new Set(products.value.map((p) => p.brand))].sort())
const storageOptions = computed(() => [...new Set(products.value.map((p) => p.storage))].sort((a, b) => a - b))
const systemOptions = computed(() => [...new Set(products.value.map((p) => p.system).filter(Boolean))].sort())
const screenOptions = computed(() => [...new Set(products.value.map((p) => Number(p.screen)).filter(Number.isFinite))].sort((a, b) => a - b))
const priceLimits = computed (()=> {
  const prices = products.value.map((p)=>p.price)
  const max= prices.length ? Math.max(100, Math.ceil(Math.max(...prices)/100)*100): 1000
  return { min: 0, max}
})

const createDefaultFilters = () => ({
  brands: [],
  conditions: [],
  systems: [],
  screens: [],
  storage: [],
  newOnly: false,
  freeShipping: false,
  priceRange: { min: priceLimits.value.min, max: priceLimits.value.max }
})

const search = ref('')
const sortBy = ref('date-desc')
const page = ref(1)
const drawerOpen = ref(false)
const cartOpen = ref(false)
const filters = ref(createDefaultFilters())

const sortOptions = [
  { label: 'Más recientes', value: 'date-desc' },
  { label: 'Más antiguos', value: 'date-asc' },
  { label: 'Precio: menor a mayor', value: 'price-asc' },
  { label: 'Precio: mayor a menor', value: 'price-desc' },
  { label: 'Mejor valorados', value: 'rating' }
]

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase()
  const f = filters.value

  const list = products.value.filter((p) => {
    if (q && !`${p.title} ${p.model || ''} ${p.brand}`.toLowerCase().includes(q)) return false
    if (f.brands.length && !f.brands.includes(p.brand)) return false
    if (f.conditions.length && !f.conditions.includes(p.condition)) return false
    if (f.newOnly && p.condition !== 'Nuevo') return false
    if (f.systems.length && !f.systems.includes(p.system)) return false
    if (f.screens.length && !f.screens.includes(Number(p.screen))) return false
    if (f.storage.length && !f.storage.includes(p.storage)) return false
    if (f.freeShipping && !p.freeShipping) return false
    if (p.price < f.priceRange.min || p.price > f.priceRange.max) return false
    return true
  })

  const sorters = {
    'date-desc': (a, b) => getCreatedAtMillis(b) - getCreatedAtMillis(a),
    'date-asc': (a, b) => getCreatedAtMillis(a) - getCreatedAtMillis(b),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating
  }
  return sorters[sortBy.value] ? [...list].sort(sorters[sortBy.value]) : list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / PER_PAGE)))

const paginatedProducts = computed(() => {
  const start = (page.value - 1) * PER_PAGE
  return filteredProducts.value.slice(start, start + PER_PAGE)
})

watch([search, sortBy, filters], () => {
  page.value = 1
}, { deep: true })

function resetFilters () {
  filters.value = createDefaultFilters()
}

function clearAll () {
  search.value = ''
  sortBy.value = 'date-desc'
  resetFilters()
}

function getCreatedAtMillis (product) {
  const createdAt = product.createdAt
  if (createdAt?.toMillis) return createdAt.toMillis()
  if (createdAt?.toDate) return createdAt.toDate().getTime()
  const parsed = Date.parse(createdAt || '')
  return Number.isFinite(parsed) ? parsed : 0
}

function goToDetail (id) {
  router.push(`/phone/${id}`)
}

function addToCart (product) {
  const added = addItem(product)
  $q.notify({
    type: added ? 'positive' : 'warning',
    message: added
      ? `${product.title} agregado al carrito`
      : `No hay más unidades disponibles de ${product.title}`,
    position: 'top-right',
    timeout: 1800
  })
}

onMounted (async () =>{
  try {
    products.value = await getAds ()
    resetFilters()
  } catch (error){
    console.error(error)
    $q.notify ({ type: 'negative', message: 'No se pudieron cargar los anuncios', position: 'top-right' })
  } finally {
    loading.value = false
  }
})
</script>
