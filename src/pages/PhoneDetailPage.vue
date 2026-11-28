<!-- src/pages/PhoneDetailPage.vue -->
<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat round dense icon="arrow_back" aria-label="Volver" @click="goBack" />
        <q-btn flat no-caps dense class="brand-btn" to="/" aria-label="Inicio">
          <q-icon name="smartphone" color="primary" size="20px" class="q-mr-xs" />
          <span class="text-primary">Cel</span><span class="text-dark">Shop</span>
        </q-btn>
          <q-space />
          <q-btn flat round dense icon="shopping_cart" aria-label="Abrir carrito" @click="cartOpen = true">
            <q-badge v-if="cartCount > 0" color="negative" floating rounded>{{ cartCount }}</q-badge>
            <q-tooltip>Carrito</q-tooltip>
          </q-btn>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md">
        <div v-if="loading" class="flex flex-center q-pa-xl">
          <q-spinner color="primary" size="40px" />
        </div>

        <div v-else-if="product" class="detail-wrapper">
          <q-breadcrumbs class="q-mb-md gt-xs" active-color="primary">
            <q-breadcrumbs-el label="Inicio" to="/" icon="home" />
            <q-breadcrumbs-el :label="product.brand" />
            <q-breadcrumbs-el :label="product.title" />
          </q-breadcrumbs>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-card flat bordered>
                <PhotoCarousel :urls="product.imageUrls" />
              </q-card>
              <div class="row justify-end q-mt-sm">
                <q-btn
                  outline
                  no-caps
                  color="primary"
                  icon="add_a_photo"
                  label="Agregar fotos"
                  :to="`/phone/${product.id}/fotos`"
                />
              </div>
            </div>

            <div class="col-12 col-md-6">
              <q-badge :color="conditionColor" class="q-mb-sm">{{ product.condition }}</q-badge>

              <div class="text-h5">{{ product.title }}</div>

              <div v-if="product.rating" class="row items-center q-gutter-x-xs q-mt-xs">
                <q-icon name="star" color="amber" size="18px" />
                <span class="text-caption text-grey-8">{{ product.rating }} / 5</span>
              </div>

              <div class="price font-display q-mt-md">{{ formattedPrice }}</div>

              <div class="row items-center q-mt-xs text-body2" :class="product.freeShipping ? 'text-positive' : 'text-grey-7'">
                <q-icon name="local_shipping" size="18px" class="q-mr-xs" />
                {{ product.freeShipping ? 'Envío gratis' : 'Envío no incluido' }}
              </div>

              <div class="q-mt-sm">
                <q-chip v-if="product.stock === 0" dense color="negative" text-color="white" icon="remove_shopping_cart" label="Agotado" />
                <q-chip v-else-if="product.stock <= 3" dense color="warning" text-color="dark" icon="warning" :label="`¡Solo quedan ${product.stock}!`" />
                <q-chip v-else dense color="positive" text-color="white" icon="check_circle" :label="`${product.stock} disponibles`" />
              </div>

              <div class="row items-center q-gutter-sm q-mt-md">
                <span class="text-body2">Cantidad</span>
                <q-btn
                  round
                  dense
                  outline
                  icon="remove"
                  aria-label="Disminuir cantidad"
                  :disable="product.stock === 0 || quantity <= 1"
                  @click="decreaseQuantity"
                />
                <div class="quantity-value" aria-live="polite">{{ quantity }}</div>
                <q-btn
                  round
                  dense
                  outline
                  icon="add"
                  aria-label="Aumentar cantidad"
                  :disable="product.stock === 0 || quantity >= product.stock"
                  @click="increaseQuantity"
                />
              </div>

              <div class="row q-gutter-sm q-mt-md gt-sm">
                <q-btn
                  unelevated
                  color="primary"
                  icon="chat"
                  label="Comprar por WhatsApp"
                  :disable="product.stock === 0"
                  @click="buyNow"
                />
                <q-btn
                  outline
                  color="primary"
                  icon="add_shopping_cart"
                  label="Agregar al carrito"
                  :disable="product.stock === 0"
                  @click="addToCart"
                />
              </div>

              <q-separator class="q-my-md" />

              <div class="row items-center no-wrap">
                <q-avatar color="primary" text-color="white" icon="storefront" size="36px" />
                <div class="q-ml-sm">
                  <div class="text-caption text-grey-7">Vendido por</div>
                  <div class="text-subtitle2">{{ product.seller }}</div>
                  <div v-if="formattedWhatsAppPhone" class="text-caption text-grey-7">
                    WhatsApp de contacto: {{ formattedWhatsAppPhone }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <q-card flat bordered class="q-mt-md">
            <q-tabs v-model="tab" align="left" active-color="primary" indicator-color="primary" dense>
              <q-tab name="description" label="Descripción" no-caps />
              <q-tab name="specs" label="Especificaciones" no-caps />
            </q-tabs>
            <q-separator />
            <q-tab-panels v-model="tab" animated>
              <q-tab-panel name="description">
                <p class="q-mb-none">
                  {{ product.description || `${product.brand} ${product.title} en color ${(product.color || '').toLowerCase()} con ${product.storage} GB de almacenamiento. Condición: ${(product.condition || '').toLowerCase()}. Vendido por ${product.seller}.` }}
                </p>
              </q-tab-panel>
              <q-tab-panel name="specs" class="q-pa-none">
                <q-markup-table flat dense>
                  <tbody>
                    <tr v-for="row in specs" :key="row.label">
                      <td class="text-weight-bold" style="width: 40%">{{ row.label }}</td>
                      <td>{{ row.value }}</td>
                    </tr>
                  </tbody>
                </q-markup-table>
              </q-tab-panel>
            </q-tab-panels>
          </q-card>
        </div>

        <div v-else class="column items-center q-pa-xl text-grey-7">
          <q-icon name="error_outline" size="56px" />
          <div class="text-h6 q-mt-md">Producto no encontrado</div>
          <q-btn class="q-mt-md" color="primary" unelevated icon="arrow_back" label="Volver al catálogo" to="/" />
        </div>
      </q-page>
    </q-page-container>

    <CartDialog v-model="cartOpen" />

    <!-- Barra fija de compra solo en celular -->
    <q-footer v-if="product && $q.screen.lt.md" class="bg-white text-dark footer-bar">
      <div class="row items-center no-wrap q-pa-sm q-gutter-x-sm">
        <div class="price-sm font-display">{{ formattedPrice }}</div>
        <q-btn
          class="col"
          outline
          dense
          color="primary"
          icon="add_shopping_cart"
          label="Carrito"
          :disable="product.stock === 0"
          @click="addToCart"
        />
        <q-btn
          class="col"
          unelevated
          dense
          color="primary"
          icon="chat"
          label="WhatsApp"
          :disable="product.stock === 0"
          @click="buyNow"
        />
      </div>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { getAdById } from '../services/ads'
import PhotoCarousel from '../components/PhotoCarousel.vue'
import CartDialog from '../components/CartDialog.vue'
import { useCart } from '../composables/useCart'
import { formatMoney, getStoreWhatsAppPhone, openStoreWhatsApp } from '../services/whatsapp'

const props = defineProps({
  id: {
    type: [String, Number],
    required: true
  }
})

const $q = useQuasar()
const router = useRouter()

const product = ref(null)
const loading = ref(true)
const quantity = ref(1)
const tab = ref('description')
const cartOpen = ref(false)
const { count: cartCount, addItem } = useCart()

async function loadProduct (id) {
  loading.value = true
  try {
    product.value = await getAdById(id)
  } catch (error) {
    console.error(error)
    product.value = null
  } finally {
    loading.value = false
  }
}

watch(() => props.id, (id) => {
  quantity.value = 1
  tab.value = 'description'
  loadProduct(id)
}, { immediate: true })

const formattedPrice = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(product.value?.price ?? 0)
)

const conditionColor = computed(() => {
  const map = { Nuevo: 'positive', Reacondicionado: 'info', Usado: 'warning' }
  return map[product.value?.condition] || 'grey'
})

const specs = computed(() => [
  { label: 'Marca', value: product.value?.brand },
  { label: 'Modelo', value: product.value?.model || product.value?.title },
  { label: 'Pantalla', value: product.value?.screen ? `${product.value.screen} pulgadas` : '—' },
  { label: 'Sistema operativo', value: product.value?.system || '—' },
  { label: 'Almacenamiento', value: `${product.value?.storage} GB` },
  { label: 'RAM', value: product.value?.ram ? `${product.value.ram} GB` : '—' },
  { label: 'Color', value: product.value?.color },
  { label: 'Condición', value: product.value?.condition },
  { label: 'Envío', value: product.value?.freeShipping ? 'Gratis' : 'No incluido' },
  { label: 'Vendedor', value: product.value?.seller },
  { label: 'WhatsApp de contacto', value: formattedWhatsAppPhone.value || '—' }
])

const storeWhatsAppPhone = getStoreWhatsAppPhone()
const formattedWhatsAppPhone = computed(() => {
  if (!storeWhatsAppPhone) return ''
  if (storeWhatsAppPhone.startsWith('503') && storeWhatsAppPhone.length === 11) {
    return `+503 ${storeWhatsAppPhone.slice(3, 7)}-${storeWhatsAppPhone.slice(7)}`
  }
  return `+${storeWhatsAppPhone}`
})

function goBack () {
  const previousRoute = window.history.state?.back
  // Después de guardar fotos, la pantalla de edición queda detrás del detalle.
  // Evita volver a ella y formar un ciclo detalle ↔ edición.
  if (previousRoute?.includes('/fotos')) {
    router.replace('/')
  } else if (previousRoute) {
    router.back()
  } else {
    router.push('/')
  }
}

function decreaseQuantity () {
  quantity.value = Math.max(1, quantity.value - 1)
}

function increaseQuantity () {
  const stock = Number(product.value?.stock || 0)
  quantity.value = Math.min(stock, quantity.value + 1)
}

function addToCart () {
  const added = addItem(product.value, Number(quantity.value))
  $q.notify({
    type: added ? 'positive' : 'warning',
    message: added
      ? `${added} × ${product.value.title} agregado${added === 1 ? '' : 's'} al carrito`
      : `No hay más unidades disponibles de ${product.value.title}`,
    position: 'top-right',
    timeout: 1800
  })
}

function buyNow () {
  const phone = storeWhatsAppPhone
  if (!phone) {
    $q.notify({
      type: 'warning',
      message: 'Configura el número de WhatsApp de la tienda en el archivo .env.',
      position: 'top-right',
      timeout: 3000
    })
    return
  }

  const unitPrice = Number(product.value.price || 0)
  const selectedQuantity = Number(quantity.value || 1)
  const message = [
    'Hola, me interesa comprar este celular:',
    `*${product.value.title}*${product.value.model ? ` (${product.value.model})` : ''}`,
    `Cantidad: ${selectedQuantity}`,
    `Precio unitario: ${formatMoney(unitPrice)}`,
    `Total estimado: ${formatMoney(unitPrice * selectedQuantity)}`,
    '¿Sigue disponible?'
  ].join('\n')

  openStoreWhatsApp(message)
}
</script>

<style scoped>
.detail-wrapper {
  max-width: 1100px;
  margin: 0 auto;
}
.brand-btn {
  font-family: 'Fraunces Variable', Georgia, serif;
  font-size: 18px;
  font-weight: 700;
}
.price {
  font-size: 28px;
  color: var(--volcan);
}
.price-sm {
  font-size: 20px;
  color: var(--volcan);
  white-space: nowrap;
}
.quantity-value {
  min-width: 32px;
  text-align: center;
  font-weight: 700;
}
.footer-bar {
  border-top: 1px solid var(--borde);
}
@media (max-width: 599px) {
  .price {
    font-size: 24px;
  }
}
</style>
