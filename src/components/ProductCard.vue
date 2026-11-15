<!-- src/components/ProductCard.vue -->
<template>
  <q-card
    flat
    class="product-card cursor-pointer"
    tabindex="0"
    role="link"
    @click="emit('view-detail', product.id)"
    @keyup.enter="emit('view-detail', product.id)"
  >
    <q-img :src="product.image" :ratio="4 / 3" fit="contain" class="product-img">
      <span class="chip" :class="conditionClass">{{ product.condition }}</span>
      <div v-if="product.stock === 0" class="absolute-full flex flex-center sold-out">Agotado</div>
      <template #error>
        <div class="absolute-full flex flex-center bg-grey-3 text-grey-7">
          <q-icon name="smartphone" size="32px" />
        </div>
      </template>
    </q-img>

    <div class="card-body">
      <div class="product-title">{{ product.title }}</div>
      <div class="meta">{{ product.brand }} · {{ product.storage }} GB</div>

      <div class="price font-display">{{ formattedPrice }}</div>

      <div class="meta" :class="product.freeShipping ? 'text-positive' : ''">
        {{ product.freeShipping ? 'Envío gratis' : 'Envío no incluido' }}
      </div>

      <div class="row items-center no-wrap q-mt-xs">
        <div class="col ellipsis meta">
          <template v-if="product.rating">
            <q-icon name="star" color="amber" size="13px" /> {{ product.rating }} ·
          </template>
          {{ product.seller }}
        </div>
        <q-btn
          round
          unelevated
          dense
          color="primary"
          icon="add_shopping_cart"
          size="sm"
          aria-label="Agregar al carrito"
          :disable="product.stock === 0"
          @click.stop="emit('add-to-cart', product)"
        />
      </div>
    </div>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  product: {
    type: Object,
    required: true,
    validator: (p) => ['id', 'title', 'price', 'image'].every((k) => k in p)
  }
})

const emit = defineEmits(['view-detail', 'add-to-cart'])

const formattedPrice = computed(() =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(props.product.price)
)

const conditionClass = computed(
  () => ({ Nuevo: 'chip-nuevo', Reacondicionado: 'chip-reac', Usado: 'chip-usado' })[props.product.condition] || ''
)
</script>

<style scoped>
.product-card {
  background: #fff;
  border: 1px solid var(--borde);
  border-radius: var(--radio);
  overflow: hidden;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}
.product-card:hover,
.product-card:focus-visible {
  box-shadow: 0 8px 20px rgba(74, 18, 20, 0.14);
  transform: translateY(-2px);
  outline: none;
}
.product-img {
  background: #fff;
}
.chip {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.5;
  color: #fff;
}
.chip-nuevo { background: #2e9e6b; }
.chip-reac { background: #d9825b; }
.chip-usado { background: #b27a00; }

.card-body {
  padding: 8px 10px 10px;
}
.product-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  min-height: 2.5em;
}
.meta {
  font-size: 11px;
  color: #7a6264;
  line-height: 1.4;
}
.price {
  font-size: 17px;
  color: var(--volcan);
  margin: 2px 0;
}
.sold-out {
  background: rgba(255, 247, 242, 0.8);
  color: var(--volcan-oscuro);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
</style>