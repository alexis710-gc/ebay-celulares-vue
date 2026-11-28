<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat round dense icon="arrow_back" aria-label="Volver al producto" :to="`/phone/${id}`" />
        <q-toolbar-title class="text-weight-bold text-primary">Completar fotos</q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md">
        <div class="edit-photos-page">
          <div v-if="loading" class="flex flex-center q-pa-xl">
            <q-spinner color="primary" size="44px" />
          </div>

          <q-banner v-else-if="!product" rounded class="bg-red-1 text-negative">
            No se encontró esta publicación.
            <template #action>
              <q-btn flat color="negative" label="Volver" to="/" />
            </template>
          </q-banner>

          <q-card v-else flat bordered class="photo-editor">
            <q-card-section>
              <div class="text-h6">{{ product.title }}</div>
              <div class="text-body2 text-grey-7">Agrega o quita fotos de esta publicación sin crear otra.</div>
            </q-card-section>

            <q-separator />

            <q-card-section>
              <div class="text-subtitle2 q-mb-sm">Fotos actuales</div>
              <div v-if="currentImages.length" class="row q-col-gutter-sm">
                <div v-for="(image, index) in currentImages" :key="imageKey(image, index)" class="col-6 col-sm-4 col-md-3">
                  <q-card flat bordered class="photo-card">
                    <q-img :src="imageUrl(image)" :ratio="4 / 3" fit="contain" class="photo-preview">
                      <template #error>
                        <div class="absolute-full flex flex-center bg-grey-3 text-grey-7 text-caption">Foto no disponible</div>
                      </template>
                    </q-img>
                    <q-btn
                      round dense size="sm" color="white" text-color="negative" icon="delete_outline"
                      class="delete-photo-btn"
                      :aria-label="`Quitar foto ${index + 1}`"
                      @click="removeCurrentImage(index)"
                    ><q-tooltip>Quitar esta foto</q-tooltip></q-btn>
                    <q-card-section class="q-pa-sm">
                      <div class="text-caption">Foto {{ index + 1 }}</div>
                      <q-btn
                        v-if="index > 0"
                        flat dense no-caps size="sm" color="primary"
                        icon="star_outline" label="Usar como portada"
                        class="q-mt-xs"
                        @click="makeCover(index)"
                      />
                    </q-card-section>
                  </q-card>
                </div>
              </div>
              <div v-else class="text-body2 text-grey-7 q-py-md">Esta publicación todavía no tiene fotos.</div>
            </q-card-section>

            <q-card-section>
              <q-file
                v-model="files"
                outlined
                multiple
                counter
                accept="image/*"
                label="Agregar fotos"
                :max-files="remainingSlots"
                :disable="remainingSlots === 0"
                :hint="remainingSlots ? `Puedes agregar hasta ${remainingSlots} foto(s) más` : 'El máximo es 5 fotos; quita alguna para agregar otra'"
              >
                <template #prepend><q-icon name="photo_camera" /></template>
              </q-file>

              <div v-if="imagePreviews.length" class="row q-col-gutter-sm q-mt-sm">
                <div v-for="(preview, index) in imagePreviews" :key="preview.url" class="col-6 col-sm-4 col-md-3">
                  <q-card flat bordered class="photo-card">
                    <q-img :src="preview.url" :ratio="4 / 3" fit="contain" class="photo-preview">
                    </q-img>
                    <q-btn
                      round dense size="sm" color="white" text-color="negative" icon="delete_outline"
                      class="delete-photo-btn"
                      :aria-label="`Quitar ${preview.file.name}`"
                      @click="removeNewFile(index)"
                    ><q-tooltip>Quitar antes de subir</q-tooltip></q-btn>
                    <q-card-section class="q-pa-sm">
                      <div class="text-caption ellipsis" :title="preview.file.name">{{ preview.file.name }}</div>
                      <div class="text-caption text-grey-7">{{ formatFileSize(preview.file.size) }}</div>
                    </q-card-section>
                  </q-card>
                </div>
              </div>
            </q-card-section>

            <q-separator />

            <q-card-actions align="right" class="q-pa-md">
              <q-btn flat no-caps label="Cancelar" :to="`/phone/${id}`" :disable="saving" />
              <q-btn
                unelevated no-caps color="primary" icon="save" label="Guardar fotos"
                :loading="saving"
                @click="savePhotos"
              />
            </q-card-actions>
          </q-card>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { getAdById, saveAdImages } from '../services/ads'
import { deleteAdImage, imageUrl, uploadAdImages } from '../services/imageStorage'

const props = defineProps({
  id: { type: String, required: true }
})

const $q = useQuasar()
const router = useRouter()
const product = ref(null)
const currentImages = ref([])
const originalImages = ref([])
const files = ref([])
const imagePreviews = ref([])
const loading = ref(true)
const saving = ref(false)
const remainingSlots = computed(() => Math.max(0, 5 - currentImages.value.length))

watch(() => props.id, loadProduct, { immediate: true })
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

async function loadProduct (id) {
  loading.value = true
  try {
    product.value = await getAdById(id)
    currentImages.value = Array.isArray(product.value?.images) ? [...product.value.images] : []
    originalImages.value = [...currentImages.value]
  } catch (error) {
    console.error(error)
    product.value = null
  } finally {
    loading.value = false
  }
}

function imageKey (image, index) {
  const identity = imageIdentity(image)
  return `${identity}/${index}`
}

function imageIdentity (image) {
  if (typeof image === 'string') return `url:${image}`
  return `couch:${image?.docId || ''}/${image?.fileName || ''}`
}

function removeCurrentImage (index) {
  currentImages.value = currentImages.value.filter((_, imageIndex) => imageIndex !== index)
}

function makeCover (index) {
  const [image] = currentImages.value.splice(index, 1)
  currentImages.value.unshift(image)
}

function removeNewFile (index) {
  files.value = Array.from(files.value || []).filter((_, fileIndex) => fileIndex !== index)
}

function formatFileSize (size) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

async function savePhotos () {
  if (!product.value) return
  saving.value = true
  try {
    const selectedCount = Array.from(files.value || []).length
    const uploadedImages = selectedCount
      ? await uploadAdImages(props.id, files.value)
      : []
    if (selectedCount && uploadedImages.length !== selectedCount) {
      throw new Error(`Se seleccionaron ${selectedCount} fotos, pero CouchDB confirmó ${uploadedImages.length}.`)
    }
    const imagesToSave = [...uploadedImages, ...currentImages.value]
    await saveAdImages(props.id, imagesToSave)

    const keptImages = new Set(currentImages.value.map(imageIdentity))
    const removedImages = [...new Map(
      originalImages.value
        .filter((image) => !keptImages.has(imageIdentity(image)))
        .map((image) => [imageIdentity(image), image])
    ).values()]
    const deleteFailures = []
    for (const image of removedImages) {
      try {
        await deleteAdImage(image)
      } catch (error) {
        console.error(error)
        deleteFailures.push(image)
      }
    }

    if (deleteFailures.length) {
      $q.notify({
        type: 'warning',
        message: 'Las fotos se quitaron del anuncio, pero algunos archivos no se pudieron borrar de CouchDB.',
        position: 'top-right',
        timeout: 4000
      })
    } else {
      const message = uploadedImages.length
        ? `Se agregaron ${uploadedImages.length} foto(s) y se actualizaron las fotos del anuncio.`
        : 'Fotos del anuncio actualizadas. No se agregaron fotos nuevas.'
      $q.notify({ type: 'positive', message, position: 'top-right', timeout: 4000 })
    }
    await router.push(`/phone/${props.id}`)
  } catch (error) {
    console.error(error)
    $q.notify({
      type: 'negative',
      message: `No se pudieron guardar las fotos: ${error.message}`,
      position: 'top-right',
      timeout: 4000
    })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.edit-photos-page {
  max-width: 900px;
  margin: 0 auto;
}
.photo-editor {
  border-radius: 14px;
}
.photo-card {
  overflow: hidden;
  position: relative;
}
.photo-preview {
  background: #fff8f6;
  height: 150px;
}
.delete-photo-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
}
</style>
