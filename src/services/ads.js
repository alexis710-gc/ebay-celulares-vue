import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore'
import { db } from '../firebase'
import { imageUrl, uploadAdImages } from './imageStorage'

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
      '<rect width="400" height="300" fill="#FDECEC"/>' +
      '<rect x="165" y="55" width="70" height="140" rx="14" fill="none" stroke="#C62828" stroke-width="6" opacity=".55"/>' +
      '<circle cx="200" cy="177" r="5" fill="#C62828" opacity=".55"/>' +
      '<text x="200" y="245" font-family="sans-serif" font-size="16" fill="#C62828" opacity=".7" text-anchor="middle">Sin foto</text>' +
    '</svg>'
  )

function toProduct (snap) {
  const data = snap.data()
  const images = data.images || []
  const urls = images.map(imageUrl)
  return {
    ...data,
    id: snap.id,
    images,
    imageUrls: urls.length ? urls : [PLACEHOLDER],
    image: urls[0] || PLACEHOLDER
  }
}
export async function createAd (data, files) {
  const ref = await addDoc(collection(db, 'anuncios'), {
    ...data,
    images: [],
    createdAt: serverTimestamp()
  })
  const images = files.length ? await uploadAdImages(ref.id, files) : []
  if (images.length) {
    await updateDoc(doc(db, 'anuncios', ref.id), { images })
  }
  return ref.id
}

export async function saveAdImages (id, images) {
  await updateDoc(doc(db, 'anuncios', String(id)), { images })
}

export async function getAds () {
  const snap = await getDocs(query(collection(db, 'anuncios'), orderBy('createdAt', 'desc')))
  return snap.docs.map(toProduct)
}

export async function getAdById (id) {
  const snap = await getDoc(doc(db, 'anuncios', String(id)))
  return snap.exists() ? toProduct(snap) : null
}
