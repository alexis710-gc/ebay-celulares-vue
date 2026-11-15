<!-- src/components/PhotoCarousel.vue -->
<template>
  <q-carousel
    v-model="slide"
    v-model:fullscreen="fullscreen"
    class="photo-carousel"
    animated
    swipeable
    infinite
    :arrows="urls.length > 1"
    :thumbnails="urls.length > 1"
    transition-prev="slide-right"
    transition-next="slide-left"
    control-color="primary"
  >
    <q-carousel-slide v-for="(url, i) in urls" :key="url + i" :name="i" :img-src="url" />

    <template #control>
      <q-carousel-control position="top-right" :offset="[10, 10]">
        <q-btn
          round
          dense
          unelevated
          size="sm"
          color="white"
          text-color="primary"
          :icon="fullscreen ? 'fullscreen_exit' : 'fullscreen'"
          aria-label="Pantalla completa"
          @click="fullscreen = !fullscreen"
        />
      </q-carousel-control>
    </template>
  </q-carousel>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  urls: {
    type: Array,
    required: true
  }
})

const slide = ref(0)
const fullscreen = ref(false)

watch(() => props.urls, () => {
  slide.value = 0
})
</script>

<style scoped>
.photo-carousel {
  height: 420px;
  background: #fff;
}
.photo-carousel :deep(.q-carousel__slide) {
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}
/* Ampliado: ocupa toda la ventana y la foto se ve sobre fondo oscuro */
.photo-carousel.fullscreen {
  height: 100%;
  background: #1b0a0b;
}
@media (max-width: 599px) {
  .photo-carousel {
    height: 300px;
  }
}
</style>
@media (max-width: 599px) {
  .photo-carousel {
    height: 300px;
  }
}
