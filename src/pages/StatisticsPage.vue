<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat round dense icon="arrow_back" aria-label="Volver" to="/" />
        <q-toolbar-title class="text-weight-bold text-primary">Estadísticas</q-toolbar-title>
        <q-btn flat no-caps icon="add_circle_outline" label="Publicar" to="/publicar" class="gt-xs" />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md">
        <div class="stats-wrapper">
          <div class="q-mb-md">
            <div class="text-h5 font-display">Resumen de anuncios</div>
            <div class="text-body2 text-grey-7">Inventario publicado; estas cifras no representan ventas.</div>
          </div>

          <div v-if="loading" class="flex flex-center q-pa-xl">
            <q-spinner color="primary" size="44px" />
          </div>

          <q-banner v-else-if="error" rounded class="bg-red-1 text-negative q-mb-md">
            No se pudieron cargar las estadísticas. Revisa la conexión con Firebase e inténtalo de nuevo.
          </q-banner>

          <template v-else>
            <div class="row q-col-gutter-md">
              <div v-for="metric in metrics" :key="metric.label" class="col-12 col-sm-6 col-lg-3">
                <q-card flat bordered class="metric-card">
                  <q-card-section>
                    <div class="row items-center no-wrap">
                      <q-avatar :color="metric.color" text-color="white" :icon="metric.icon" />
                      <div class="q-ml-md">
                        <div class="text-caption text-grey-7">{{ metric.label }}</div>
                        <div class="text-h5 text-weight-bold">{{ metric.value }}</div>
                      </div>
                    </div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-6">
                <q-card flat bordered class="chart-card">
                  <q-card-section>
                    <div class="text-h6">Anuncios por marca</div>
                    <div v-if="brandStats.length" class="q-mt-md q-gutter-y-md">
                      <div v-for="item in brandStats" :key="item.label">
                        <div class="row justify-between text-body2 q-mb-xs">
                          <span>{{ item.label }}</span><span>{{ item.count }}</span>
                        </div>
                        <q-linear-progress rounded size="10px" :value="item.ratio" color="primary" track-color="grey-3" />
                      </div>
                    </div>
                    <div v-else class="text-grey-7 q-py-lg">Aún no hay anuncios.</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-6">
                <q-card flat bordered class="chart-card">
                  <q-card-section>
                    <div class="text-h6">Anuncios por condición</div>
                    <div v-if="conditionStats.length" class="q-mt-md q-gutter-y-md">
                      <div v-for="item in conditionStats" :key="item.label">
                        <div class="row justify-between text-body2 q-mb-xs">
                          <span>{{ item.label }}</span><span>{{ item.count }}</span>
                        </div>
                        <q-linear-progress rounded size="10px" :value="item.ratio" :color="item.color" track-color="grey-3" />
                      </div>
                    </div>
                    <div v-else class="text-grey-7 q-py-lg">Aún no hay anuncios.</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-6">
                <q-card flat bordered class="chart-card">
                  <q-card-section>
                    <div class="text-h6">Anuncios por sistema</div>
                    <div v-if="systemStats.length" class="row items-center q-col-gutter-md q-mt-sm">
                      <div class="col-5 flex flex-center">
                        <div class="donut-chart" :style="{ background: systemDonutBackground }">
                          <div class="donut-hole">
                            <div class="text-h5 text-weight-bold">{{ systemTotal }}</div>
                            <div class="text-caption text-grey-7">anuncios</div>
                          </div>
                        </div>
                      </div>
                      <div class="col-7 q-gutter-y-sm">
                        <div v-for="item in systemStats" :key="item.label" class="row items-center no-wrap">
                          <span class="legend-dot q-mr-sm" :style="{ backgroundColor: item.hex }"></span>
                          <span class="col ellipsis">{{ item.label }}</span>
                          <span class="text-weight-medium q-ml-sm">{{ item.count }}</span>
                        </div>
                      </div>
                    </div>
                    <div v-else class="text-grey-7 q-py-lg">Aún no hay sistemas registrados.</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-6">
                <q-card flat bordered class="chart-card">
                  <q-card-section>
                    <div class="text-h6">Anuncios publicados por mes</div>
                    <svg v-if="ads.length" class="trend-chart" viewBox="0 0 600 240" role="img" aria-label="Anuncios publicados en los últimos seis meses">
                      <line x1="42" y1="190" x2="580" y2="190" stroke="#d9d4d2" stroke-width="2" />
                      <line x1="42" y1="35" x2="42" y2="190" stroke="#d9d4d2" stroke-width="2" />
                      <polyline :points="trendPoints" fill="none" stroke="#c62828" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
                      <g v-for="point in trendChartData" :key="point.key">
                        <circle :cx="point.x" :cy="point.y" r="5" fill="#c62828" />
                        <text :x="point.x" :y="point.y - 12" text-anchor="middle" class="chart-label">{{ point.count }}</text>
                        <text :x="point.x" y="220" text-anchor="middle" class="chart-month">{{ point.label }}</text>
                      </g>
                    </svg>
                    <div v-else class="text-grey-7 q-py-lg">Aún no hay anuncios para mostrar.</div>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12">
                <q-card flat bordered class="chart-card">
                  <q-card-section>
                    <div class="text-h6">Rangos de precio</div>
                    <div class="row q-col-gutter-md q-mt-sm">
                      <div v-for="item in priceStats" :key="item.label" class="col-6 col-sm-3">
                        <div class="price-bin">
                          <div class="text-h5 text-weight-bold">{{ item.count }}</div>
                          <div class="text-caption text-grey-7">{{ item.label }}</div>
                          <q-linear-progress class="q-mt-sm" rounded size="8px" :value="item.ratio" color="primary" track-color="grey-3" />
                        </div>
                      </div>
                    </div>
                  </q-card-section>
                </q-card>
              </div>
            </div>
          </template>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getAds } from '../services/ads'

const ads = ref([])
const loading = ref(true)
const error = ref(false)

const averagePrice = computed(() => {
  if (!ads.value.length) return 0
  return ads.value.reduce((sum, ad) => sum + Number(ad.price || 0), 0) / ads.value.length
})

const availableUnits = computed(() =>
  ads.value.reduce((sum, ad) => sum + Math.max(0, Number(ad.stock || 0)), 0)
)

const metrics = computed(() => [
  { label: 'Anuncios publicados', value: ads.value.length, icon: 'campaign', color: 'primary' },
  { label: 'Unidades disponibles', value: availableUnits.value, icon: 'inventory_2', color: 'positive' },
  { label: 'Sin existencias', value: ads.value.filter((ad) => Number(ad.stock) === 0).length, icon: 'remove_shopping_cart', color: 'warning' },
  { label: 'Precio promedio', value: money(averagePrice.value), icon: 'attach_money', color: 'secondary' }
])

const brandStats = computed(() => makeStats(ads.value.map((ad) => ad.brand || 'Sin marca')))
const conditionStats = computed(() => makeStats(ads.value.map((ad) => ad.condition || 'Sin condición'), [
  ['Nuevo', 'positive'],
  ['Reacondicionado', 'info'],
  ['Usado', 'warning']
]))
const donutPalette = ['#c62828', '#e77a55', '#e4b34f', '#449b74', '#4f8ab5', '#865eb1', '#48a6a1']
const systemStats = computed(() => makeStats(ads.value.map((ad) => ad.system).filter(Boolean))
  .map((item, index) => ({ ...item, hex: donutPalette[index % donutPalette.length] })))
const systemTotal = computed(() => systemStats.value.reduce((sum, item) => sum + item.count, 0))
const systemDonutBackground = computed(() => {
  if (!systemTotal.value) return '#eee9e7'
  let start = 0
  const segments = systemStats.value.map((item) => {
    const end = start + (item.count / systemTotal.value) * 100
    const segment = `${item.hex} ${start}% ${end}%`
    start = end
    return segment
  })
  return `conic-gradient(${segments.join(', ')})`
})

const monthlyStats = computed(() => {
  const now = new Date()
  const months = Array.from({ length: 6 }, (_, index) => new Date(now.getFullYear(), now.getMonth() - 5 + index, 1))
  const buckets = new Map(months.map((date) => [monthKey(date), 0]))

  for (const ad of ads.value) {
    const date = toDate(ad.createdAt)
    if (!date) continue
    const key = monthKey(date)
    if (buckets.has(key)) buckets.set(key, buckets.get(key) + 1)
  }

  return months.map((date) => ({
    key: monthKey(date),
    label: new Intl.DateTimeFormat('es-SV', { month: 'short' }).format(date),
    count: buckets.get(monthKey(date)) || 0
  }))
})

const trendChartData = computed(() => {
  const peak = Math.max(1, ...monthlyStats.value.map((item) => item.count))
  const left = 55
  const step = 100
  const bottom = 190
  const height = 135
  return monthlyStats.value.map((item, index) => ({
    ...item,
    x: left + index * step,
    y: bottom - (item.count / peak) * height
  }))
})
const trendPoints = computed(() => trendChartData.value.map((point) => `${point.x},${point.y}`).join(' '))

const priceStats = computed(() => {
  const bins = [
    { label: 'Menos de $200', count: 0, matches: (price) => price < 200 },
    { label: '$200–$499', count: 0, matches: (price) => price >= 200 && price < 500 },
    { label: '$500–$999', count: 0, matches: (price) => price >= 500 && price < 1000 },
    { label: '$1,000 o más', count: 0, matches: (price) => price >= 1000 }
  ]

  for (const ad of ads.value) {
    const price = Number(ad.price)
    const bin = bins.find((entry) => entry.matches(price))
    if (bin) bin.count++
  }

  const total = ads.value.length || 1
  return bins.map((item) => ({ ...item, ratio: item.count / total }))
})

function makeStats (values, colors = []) {
  const counts = values.reduce((result, value) => {
    result.set(value, (result.get(value) || 0) + 1)
    return result
  }, new Map())
  const peak = Math.max(1, ...counts.values())

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, count]) => ({
      label,
      count,
      ratio: count / peak,
      color: colors.find(([name]) => name === label)?.[1] || 'primary'
    }))
}

function money (value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function monthKey (date) {
  return `${date.getFullYear()}-${date.getMonth()}`
}

function toDate (value) {
  if (!value) return null
  if (typeof value.toDate === 'function') return value.toDate()
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

onMounted(async () => {
  try {
    ads.value = await getAds()
  } catch (err) {
    console.error(err)
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.stats-wrapper {
  max-width: 1180px;
  margin: 0 auto;
}
.metric-card,
.chart-card {
  height: 100%;
  border-radius: 14px;
  background: #fff;
}
.price-bin {
  border-radius: 10px;
  background: #fff7f4;
  padding: 16px;
  height: 100%;
}
.donut-chart {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(180px, 100%);
  aspect-ratio: 1;
  border-radius: 50%;
}
.donut-hole {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 62%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: white;
}
.legend-dot {
  width: 10px;
  height: 10px;
  flex: 0 0 10px;
  border-radius: 50%;
}
.trend-chart {
  display: block;
  width: 100%;
  margin-top: 12px;
}
.chart-label {
  fill: #423b3a;
  font-size: 14px;
  font-weight: 700;
}
.chart-month {
  fill: #756967;
  font-size: 12px;
}
</style>
