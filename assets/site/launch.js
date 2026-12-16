import { API, KEY } from './config.js'

const form = document.querySelector('form')
const email = form.querySelector('input')
const submit = form.querySelector('button')
const status = form.querySelector('[role=status]')

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (submit.disabled) return
  const contact = email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) {
    status.textContent = 'Проверь адрес почты.'
    email.focus()
    return
  }

  submit.disabled = email.disabled = true
  status.textContent = 'Сохраняем адрес…'
  try {
    const response = await fetch(API + '/rest/v1/subs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Prefer: 'return=minimal' },
      body: JSON.stringify({ way: 'email', contact }),
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('Subscription failed')
    form.querySelector('label').hidden = true
    form.querySelector('.signup').hidden = true
    status.textContent = 'Ты в списке. Напишем, когда запустимся.'
  } catch {
    status.textContent = 'Не удалось сохранить адрес. Попробуй ещё раз.'
    submit.disabled = email.disabled = false
    email.focus()
  }
})
submit.disabled = false

const city = document.querySelector('.city')
const motion = document.querySelector('.motion')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let userPaused = false

function syncVideo() {
  if (reducedMotion.matches || navigator.connection?.saveData) {
    city.pause()
    city.removeAttribute('src')
    city.load()
    motion.hidden = true
    return
  }
  if (userPaused || document.hidden) {
    city.pause()
    return
  }
  if (!city.src) city.src = '/assets/site/bridge-loop.mp4'
  city.play().catch(() => {}) // The static background stays visible if autoplay is blocked.
}

function updateControl() {
  motion.classList.toggle('paused', city.paused)
  motion.setAttribute('aria-label', city.paused ? 'Включить видео' : 'Остановить видео')
}

city.addEventListener('playing', () => {
  motion.hidden = false
  updateControl()
})
city.addEventListener('pause', updateControl)
motion.addEventListener('click', () => {
  userPaused = !city.paused
  syncVideo()
})
document.addEventListener('visibilitychange', syncVideo)
reducedMotion.addEventListener('change', syncVideo)
syncVideo()
