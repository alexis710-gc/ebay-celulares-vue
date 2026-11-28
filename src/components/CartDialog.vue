<template>
  <q-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)">
    <q-card class="cart-card">
      <q-card-section class="row items-center">
        <div class="text-h6">Tu carrito</div>
        <q-space />
        <q-btn flat round dense icon="close" aria-label="Cerrar carrito" @click="emit('update:modelValue', false)" />
      </q-card-section>

      <q-separator />

      <q-card-section v-if="items.length" class="cart-items">
        <q-list separator>
          <q-item v-for="item in items" :key="item.id" class="q-px-none">
            <q-item-section avatar>
              <q-img :src="item.image" ratio="1" class="cart-image" fit="contain" />
            </q-item-section>

            <q-item-section>
              <q-item-label class="text-weight-bold">{{ item.title }}</q-item-label>
              <q-item-label caption>{{ item.brand }} · {{ money(item.price) }}</q-item-label>
              <div class="row items-center q-gutter-xs q-mt-sm">
                <q-btn
                  round flat dense size="sm" icon="remove"
                  :disable="item.quantity <= 1"
                  :aria-label="`Reducir cantidad de ${item.title}`"
                  @click="updateQuantity(item.id, item.quantity - 1)"
                />
                <span class="quantity">{{ item.quantity }}</span>
                <q-btn
                  round flat dense size="sm" icon="add"
                  :disable="item.quantity >= item.stock"
                  :aria-label="`Aumentar cantidad de ${item.title}`"
                  @click="updateQuantity(item.id, item.quantity + 1)"
                />
              </div>
            </q-item-section>

            <q-item-section side>
              <div class="text-weight-bold">{{ money(item.price * item.quantity) }}</div>
              <q-btn flat round dense color="negative" icon="delete_outline" :aria-label="`Quitar ${item.title}`" @click="removeItem(item.id)" />
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>

      <q-card-section v-else class="text-center text-grey-7 q-py-xl">
        <q-icon name="shopping_cart" size="48px" />
        <div class="q-mt-sm">Tu carrito está vacío</div>
      </q-card-section>

      <q-separator />

      <q-card-section class="row items-center">
        <div>
          <div class="text-caption text-grey-7">Total</div>
          <div class="text-h6 text-primary">{{ money(total) }}</div>
        </div>
        <q-space />
      </q-card-section>

      <q-card-actions v-if="items.length" align="between" class="cart-actions q-px-md q-pb-md">
        <q-btn flat no-caps color="negative" label="Vaciar" @click="clearCart" />
        <q-space class="gt-xs" />
        <q-btn flat no-caps label="Seguir comprando" @click="emit('update:modelValue', false)" />
        <q-btn unelevated no-caps color="positive" icon="chat" label="Pedir por WhatsApp" @click="checkout" />
      </q-card-actions>

      <q-card-actions v-else align="right" class="q-px-md q-pb-md">
        <q-btn flat no-caps label="Seguir comprando" @click="emit('update:modelValue', false)" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { useQuasar } from 'quasar'
import { useCart } from '../composables/useCart'
import { formatMoney, openStoreWhatsApp } from '../services/whatsapp'

defineProps({
  modelValue: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()
const { items, total, updateQuantity, removeItem, clearCart } = useCart()
const money = formatMoney

function checkout () {
  const lines = items.value.map((item, index) =>
    `${index + 1}. ${item.title} — ${item.quantity} × ${formatMoney(item.price)} = ${formatMoney(item.price * item.quantity)}`
  )
  const message = [
    'Hola, quiero consultar por estos celulares:',
    ...lines,
    `Total estimado: ${formatMoney(total.value)}`,
    '¿Me confirman disponibilidad y cómo coordinar la compra?'
  ].join('\n')

  if (!openStoreWhatsApp(message)) {
    $q.notify({
      type: 'warning',
      message: 'Configura el número de WhatsApp de la tienda en el archivo .env.',
      position: 'top-right'
    })
    return
  }

  $q.notify({
    type: 'positive',
    message: 'Se abrió WhatsApp con el resumen del carrito. El carrito sigue guardado.',
    position: 'top-right',
    timeout: 2500
  })
}
</script>

<style scoped>
.cart-card {
  width: 620px;
  max-width: 92vw;
}
.cart-items {
  max-height: min(60vh, 520px);
  overflow-y: auto;
}
.cart-image {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  background: #fff8f6;
}
.quantity {
  min-width: 20px;
  text-align: center;
}
.cart-actions {
  flex-wrap: wrap;
}
@media (max-width: 599px) {
  .cart-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .cart-actions .q-btn {
    width: 100%;
  }
}
</style>
