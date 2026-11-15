import axios from 'axios'

const user = import.meta.env.VITE_COUCHDB_USER
const pass = import.meta.env.VITE_COUCHDB_PASS

// La base del curso deja escribir sin credenciales: solo se envían si las defines
const api = axios.create({
  baseURL: import.meta.env.VITE_COUCHDB_URL,
  ...(user && pass ? { auth: { username: user, password: pass } } : {})
})

// Reduce la foto a máx. 1200 px y la convierte a WebP
async function shrink (file, max = 1200) {
  if (!file.type.startsWith('image/')) return file
  let bmp
  try {
    bmp = await createImageBitmap(file)
  } catch {
    return file
  }
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))
  return blob || file
}

// Un documento por anuncio (id = id del anuncio en Firestore) con un adjunto por foto
export async function uploadAdImages (adId, files) {
  const saved = []
  let rev = null
  for (let i = 0; i < files.length; i++) {
    const blob = await shrink(files[i])
    const ext = blob.type === 'image/webp' ? 'webp' : files[i].name.split('.').pop().toLowerCase()
    const fileName = `archivo${i}.${ext}`
    const { data } = await api.put(`/${adId}/${fileName}`, blob, {
      params: rev ? { rev } : {},
      headers: { 'Content-Type': blob.type || files[i].type }
    })
    rev = data.rev
    saved.push({ docId: adId, fileName })
  }
  return saved
}

// Acepta una foto de CouchDB ({ docId, fileName }) o una URL normal (texto)
export const imageUrl = (img) =>
  typeof img === 'string'
    ? img
    : `${import.meta.env.VITE_COUCHDB_URL}/${img.docId}/${encodeURIComponent(img.fileName)}`