<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat round dense icon="arrow_back" aria-label="Volver" to="/" />
        <q-toolbar-title class="text-weight-bold text-primary">Publicar celular</q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md">
        <q-card flat bordered class="publish-card">
          <q-form class="q-pa-md" @submit.prevent="onSubmit">
            <div class="row items-center q-mb-lg">
              <div>
                <div class="text-h5 font-display">Nuevo anuncio</div>
                <div class="text-body2 text-grey-7">Completa los datos del celular y agrega hasta cinco fotos.</div>
              </div>
            </div>

            <div class="row q-col-gutter-xl">
              <div class="col-12 col-lg-6">
                <div class="form-section-title">Datos del celular</div>
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-sm-6">
                    <q-select v-model="form.condition" :options="conditionOptions" outlined label="Estado *" :rules="[required]" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-select
                      v-model="form.brand"
                      :options="brandList"
                      outlined
                      use-input
                      new-value-mode="add-unique"
                      input-debounce="0"
                      label="Marca *"
                      :rules="[required]"
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-input v-model="form.model" outlined label="Modelo *" :rules="[required]" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-input v-model="form.color" outlined label="Color *" :rules="[required]" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-input
                      v-model.number="form.screen"
                      type="number"
                      min="3"
                      max="12"
                      step="0.1"
                      outlined
                      label="Pantalla (pulgadas) *"
                      :rules="[required, validScreen]"
                      hint="Entre 3 y 12 pulgadas"
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-select v-model="form.system" :options="systemOptions" outlined label="Sistema *" :rules="[required]" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-select v-model="form.storage" :options="storageOptions" outlined label="ROM / almacenamiento (GB) *" :rules="[required]" />
                  </div>
                  <div class="col-12 col-sm-6">
                    <q-select v-model="form.ram" :options="ramOptions" outlined label="RAM (GB) *" :rules="[required]" />
                  </div>
                </div>
              </div>

              <div class="col-12 col-lg-6">
                <div class="form-section-title">Información del anuncio</div>
                <div class="column q-gutter-md">
                  <q-input
                    v-model="form.title"
                    outlined
                    maxlength="90"
                    counter
                    label="Título breve del anuncio *"
                    hint="Ejemplo: Samsung Galaxy A37 256 GB"
                    :rules="[required]"
                  />
                  <q-input v-model="form.seller" outlined label="Vendedor *" :rules="[required]" />

                  <q-banner rounded class="bg-red-1 text-dark">
                    <template #avatar><q-icon name="chat" color="primary" /></template>
                    WhatsApp de contacto:
                    <strong>{{ formattedWhatsAppPhone || 'No configurado' }}</strong>
                  </q-banner>

                  <q-input
                    v-model="form.description"
                    type="textarea"
                    autogrow
                    maxlength="1000"
                    counter
                    outlined
                    label="Descripción *"
                    :rules="[required]"
                  />

                  <div class="row q-col-gutter-md">
                    <div class="col-12 col-sm-6">
                      <q-input v-model.number="form.price" type="number" min="0.01" step="0.01" outlined label="Precio (USD) *" :rules="[required, positive]">
                        <template #prepend><q-icon name="attach_money" /></template>
                      </q-input>
                    </div>
                    <div class="col-12 col-sm-6">
                      <q-input v-model.number="form.stock" type="number" min="0" step="1" outlined label="Unidades disponibles *" :rules="[required, validStock]" />
                    </div>
                  </div>
                  <q-toggle v-model="form.freeShipping" color="primary" label="Envío gratis" />
                </div>
              </div>

              <div class="col-12">
                <q-separator class="q-mb-md" />
                <div class="form-section-title">Fotos del anuncio</div>
                <div class="photo-upload-field">
                  <input
                    id="ad-photo-files"
                    class="photo-file-input"
                    type="file"
                    accept="image/*"
                    multiple
                    aria-describedby="photo-upload-help"
                    @change="onPhotoSelect"
                  >
                  <label for="ad-photo-files" class="photo-upload-zone">
                    <span class="photo-upload-icon"><q-icon name="add_a_photo" size="28px" /></span>
                    <span class="photo-upload-copy">
                      <span class="text-subtitle1 text-weight-bold">Toca para seleccionar fotos</span>
                      <span class="text-caption text-grey-7">Se abrirán tus archivos · JPG, PNG o WebP · Máximo 5</span>
                    </span>
                    <span class="photo-upload-count">{{ selectedPhotoCount }} / 5</span>
                  </label>
                  <div id="photo-upload-help" class="text-caption text-grey-7 q-mt-sm">
                    La primera foto será la portada. Puedes quitar cualquiera antes de publicar.
                  </div>
                </div>

                <div v-if="imagePreviews.length" class="row q-col-gutter-sm q-mt-sm">
                  <div v-for="(preview, index) in imagePreviews" :key="preview.url" class="col-6 col-sm-4 col-md-3 col-xl-2">
                    <q-card flat bordered class="preview-card">
                      <q-img :src="preview.url" :ratio="4 / 3" fit="contain" class="preview-image">
                        <q-btn
                          round dense size="sm" color="white" text-color="negative" icon="close"
                          class="absolute-top-right q-ma-xs"
                          :aria-label="`Quitar ${preview.file.name}`"
                          @click="removeFile(index)"
                        />
                      </q-img>
                      <q-card-section class="q-pa-sm">
                        <div class="text-caption ellipsis" :title="preview.file.name">{{ preview.file.name }}</div>
                        <div class="text-caption text-grey-7">{{ formatFileSize(preview.file.size) }}</div>
                      </q-card-section>
                    </q-card>
                  </div>
                </div>
              </div>
            </div>

            <q-separator class="q-my-lg" />
            <div class="row justify-end q-gutter-sm">
              <q-btn flat no-caps label="Limpiar" :disable="loading" @click="resetForm" />
              <q-btn flat no-caps label="Cancelar" to="/" :disable="loading" />
              <q-btn
                unelevated
                no-caps
                color="primary"
                icon="publish"
                label="Publicar"
                type="submit"
                :loading="loading"
              />
            </div>
          </q-form>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, ref, reactive, watch, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { createAd } from '../services/ads'
import { getStoreWhatsAppPhone } from '../services/whatsapp'

const $q = useQuasar()
const router = useRouter()
const storeWhatsAppPhone = getStoreWhatsAppPhone()
const formattedWhatsAppPhone = storeWhatsAppPhone.startsWith('503') && storeWhatsAppPhone.length === 11
  ? `+503 ${storeWhatsAppPhone.slice(3, 7)}-${storeWhatsAppPhone.slice(7)}`
  : storeWhatsAppPhone ? `+${storeWhatsAppPhone}` : ''

const storageOptions = [64, 128, 256, 512, 1024]
const ramOptions = [2, 3, 4, 6, 8, 12, 16, 24]
const systemOptions = ['Android', 'iOS', 'Otro']
const conditionOptions = ['Nuevo', 'Reacondicionado', 'Usado']
const brandList = ['Apple', 'Samsung', 'Xiaomi', 'Motorola', 'Google', 'OnePlus', 'Huawei', 'Oppo', 'Realme', 'Honor']

const createEmptyForm = () => ({
  title: '',
  brand: '',
  model: '',
  color: '',
  system: '',
  screen: null,
  storage: null,
  ram: null,
  condition: null,
  price: null,
  stock: null,
  seller: '',
  description: '',
  freeShipping: false
})

const form = reactive(createEmptyForm())
const files = ref([])
const imagePreviews = ref([])
const loading = ref(false)
const selectedPhotoCount = computed(() => Array.from(files.value || []).length)

watch(files, (selectedFiles) => {
  imagePreviews.value.forEach((preview) => URL.revokeObjectURL(preview.url))
  imagePreviews.value = Array.from(selectedFiles || []).map((file) => ({
    file,
    url: URL.createObjectURL(file)
  }))
}, { deep: true })

onBeforeUnmount(() => {
  imagePreviews.value.forEach((preview) => URL.revokeObjectURL(preview.url))
})

const required = (v) => {
  const missing = v === null || v === undefined || (typeof v === 'string' && !v.trim())
  return !missing || 'Campo obligatorio'
}
const positive = (v) => v > 0 || 'Debe ser mayor a 0'
const validStock = (v) => (Number.isInteger(Number(v)) && Number(v) >= 0) || 'Ingresa unidades enteras, desde 0'
const validScreen = (v) => (v >= 3 && v <= 12) || 'Debe medir entre 3 y 12 pulgadas'

function resetForm () {
  Object.assign(form, createEmptyForm())
  files.value = []
}

function removeFile (index) {
  files.value = Array.from(files.value || []).filter((_, fileIndex) => fileIndex !== index)
}

function onPhotoSelect (event) {
  const selected = Array.from(event.target.files || [])
  const existing = Array.from(files.value || [])
  const uniqueFiles = new Map(
    [...existing, ...selected].map((file) => [`${file.name}/${file.size}/${file.lastModified}`, file])
  )
  const combined = [...uniqueFiles.values()]

  if (combined.length > 5) {
    $q.notify({
      type: 'warning',
      message: 'Solo puedes publicar hasta 5 fotos. Se conservaron las primeras 5.',
      position: 'top-right'
    })
  }

  files.value = combined.slice(0, 5)
  event.target.value = ''
}

function formatFileSize (size) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

async function onSubmit () {
  loading.value = true
  try {
    await createAd(
      {
        title: form.title.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        color: form.color.trim(),
        system: form.system,
        screen: Number(form.screen),
        storage: Number(form.storage),
        ram: Number(form.ram),
        condition: form.condition,
        price: Number(form.price),
        stock: Number(form.stock),
        seller: form.seller.trim(),
        description: form.description.trim(),
        freeShipping: form.freeShipping,
        rating: 0
      },
      files.value || []
    )
    $q.notify({ type: 'positive', message: 'Anuncio publicado correctamente', position: 'top-right', timeout: 1400 })
    resetForm()
    await new Promise((resolve) => window.setTimeout(resolve, 1000))
    await router.push('/')
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `No se pudo publicar: ${error.message}`,
      position: 'top-right',
      timeout: 4000
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.publish-card {
  max-width: 1180px;
  margin: 0 auto;
}
.form-section-title {
  margin-bottom: 14px;
  color: var(--volcan);
  font-size: 1.05rem;
  font-weight: 700;
}
.photo-upload-field {
  position: relative;
}
.photo-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.photo-upload-zone {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 120px;
  padding: 20px 24px;
  border: 2px dashed #d7b7b4;
  border-radius: 16px;
  background: #fffaf8;
  color: var(--volcan-oscuro);
  cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}
.photo-upload-zone:hover {
  border-color: var(--volcan);
  background: #fff4f1;
}
.photo-file-input:focus-visible + .photo-upload-zone {
  outline: 3px solid rgba(198, 40, 40, 0.25);
  outline-offset: 3px;
}
.photo-upload-icon {
  display: grid;
  flex: 0 0 52px;
  width: 52px;
  height: 52px;
  place-items: center;
  border-radius: 14px;
  background: #fde8e5;
  color: var(--volcan);
}
.photo-upload-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
}
.photo-upload-count {
  align-self: flex-start;
  flex: 0 0 auto;
  padding: 5px 10px;
  border-radius: 999px;
  background: #f2e8e5;
  color: #6f5550;
  font-size: 0.82rem;
  font-weight: 700;
}
@media (max-width: 599px) {
  .photo-upload-zone {
    gap: 12px;
    min-height: 112px;
    padding: 16px;
  }
  .photo-upload-icon {
    flex-basis: 44px;
    width: 44px;
    height: 44px;
  }
  .photo-upload-count {
    align-self: center;
  }
}
.preview-card {
  overflow: hidden;
}
.preview-image {
  background: #fff8f6;
}
</style>
