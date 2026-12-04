const menuToggle = document.querySelector('.menu-toggle')
const navigation = document.querySelector('.nav-links')

const ageGate = document.querySelector('#age-gate')
const ageGateYes = document.querySelector('.age-gate-yes')
const ageGateNo = document.querySelector('.age-gate-no')
const ageGateDenied = document.querySelector('.age-gate-denied')
let ageConfirmed = false
try {
  ageConfirmed = sessionStorage.getItem('canna-og-age-confirmed') === 'true'
} catch {}

if (ageConfirmed) {
  ageGate.hidden = true
} else {
  document.body.classList.add('age-gate-active')
  ageGateYes.focus()
}

ageGateYes.addEventListener('click', () => {
  try {
    sessionStorage.setItem('canna-og-age-confirmed', 'true')
  } catch {}
  ageGate.hidden = true
  document.body.classList.remove('age-gate-active')
  document.querySelector('.nav-wrap .wordmark').focus()
})

ageGateNo.addEventListener('click', () => {
  ageGateDenied.hidden = false
})

ageGate.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return
  const focusable = [...ageGate.querySelectorAll('a[href], button:not([disabled])')]
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
})

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true'
  menuToggle.setAttribute('aria-expanded', String(!isOpen))
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation')
  navigation.classList.toggle('open', !isOpen)
})

navigation.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open')
    menuToggle.setAttribute('aria-expanded', 'false')
    menuToggle.setAttribute('aria-label', 'Open navigation')
  })
})

document.querySelectorAll('img').forEach(image => {
  image.addEventListener('error', () => image.classList.add('image-unavailable'))
})

const lightbox = document.querySelector('.lightbox')
const lightboxImage = lightbox.querySelector('img')
const lightboxCaption = lightbox.querySelector('span')
const closeLightbox = () => {
  lightbox.hidden = true
  document.body.style.overflow = ''
}

document.querySelectorAll('.gallery-tile').forEach(tile => {
  tile.addEventListener('click', () => {
    lightboxImage.src = tile.dataset.image
    lightboxImage.alt = tile.dataset.alt
    lightboxCaption.textContent = tile.dataset.alt
    lightbox.hidden = false
    document.body.style.overflow = 'hidden'
    lightbox.querySelector('.lightbox-close').focus()
  })
})

lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox)
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !lightbox.hidden) closeLightbox()
})

const membershipForm = document.querySelector('#membership-application')
const memberDateOfBirth = document.querySelector('#member-dob')
const memberAgeFeedback = document.querySelector('#member-age-feedback')
const membershipError = document.querySelector('#membership-error')
const membershipStatus = document.querySelector('#membership-status')

if (membershipForm) {
  const localDateString = date => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  const today = new Date()
  const latestEligibleBirthDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  memberDateOfBirth.max = localDateString(latestEligibleBirthDate)

  const validateApplicantAge = () => {
    memberDateOfBirth.setCustomValidity('')
    memberAgeFeedback.textContent = ''
    if (!memberDateOfBirth.value) return

    const [year, month, day] = memberDateOfBirth.value.split('-').map(Number)
    const birthDate = new Date(year, month - 1, day)
    let age = today.getFullYear() - year
    const birthdayHasPassed = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)
    if (!birthdayHasPassed) age -= 1

    memberAgeFeedback.textContent = `Age on today's date: ${age} years. Minimum age: 18.`
    if (age < 18 || birthDate > today) {
      memberDateOfBirth.setCustomValidity('You must be at least 18 years old to apply.')
    }
  }

  memberDateOfBirth.addEventListener('input', validateApplicantAge)
  membershipForm.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', () => { membershipError.hidden = true })
    input.addEventListener('change', () => { membershipError.hidden = true })
  })

  membershipForm.addEventListener('submit', event => {
    event.preventDefault()
    validateApplicantAge()
    if (!membershipForm.checkValidity()) {
      membershipError.hidden = false
      membershipForm.reportValidity()
      return
    }

    membershipError.hidden = true
    membershipStatus.textContent = 'Application preview only. Your details have not been sent or saved.'
  })
}

document.querySelector('#year').textContent = new Date().getFullYear()
