import { computed, ref } from 'vue'

const STORAGE_KEY = 'celshop-cart-v1'

function readSavedItems () {
  if (typeof localStorage === 'undefined') return []

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

const items = ref(readSavedItems())

function saveItems () {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  }
}

function addItem (product, quantity = 1) {
  const stock = Number(product.stock)
  if (!product?.id || stock <= 0 || quantity < 1) return 0

  const existing = items.value.find((item) => item.id === product.id)
  const currentQuantity = existing?.quantity || 0
  const nextQuantity = Math.min(currentQuantity + quantity, stock)

  if (existing) {
    existing.quantity = nextQuantity
    Object.assign(existing, {
      title: product.title,
      brand: product.brand,
      price: Number(product.price),
      image: product.image,
      stock
    })
  } else {
    items.value.push({
      id: product.id,
      title: product.title,
      brand: product.brand,
      price: Number(product.price),
      image: product.image,
      stock,
      quantity: Math.min(quantity, stock)
    })
  }

  saveItems()
  return nextQuantity - currentQuantity
}

function updateQuantity (id, quantity) {
  const item = items.value.find((entry) => entry.id === id)
  if (!item) return

  if (quantity <= 0) {
    removeItem(id)
    return
  }

  item.quantity = Math.min(quantity, item.stock)
  saveItems()
}

function removeItem (id) {
  items.value = items.value.filter((item) => item.id !== id)
  saveItems()
}

function clearCart () {
  items.value = []
  saveItems()
}

const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
const total = computed(() => items.value.reduce((sum, item) => sum + item.price * item.quantity, 0))

export function useCart () {
  return { items, count, total, addItem, updateQuantity, removeItem, clearCart }
}
