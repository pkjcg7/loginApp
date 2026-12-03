const USERS_KEY = 'orbit-dashboard-users'
const SESSION_KEY = 'orbit-dashboard-session'
const HASH_ITERATIONS = 120_000

function readUsers() {
  const storedUsers = localStorage.getItem(USERS_KEY)
  return storedUsers ? JSON.parse(storedUsers) : []
}

function encode(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const hash = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: Uint8Array.from(atob(salt), (character) => character.charCodeAt(0)),
      iterations: HASH_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return encode(hash)
}

export async function register(username, password) {
  const users = readUsers()
  const normalizedUsername = username.trim().toLowerCase()

  if (users.some((user) => user.username === normalizedUsername)) {
    throw new Error('An account with that username already exists. Please sign in.')
  }

  const salt = encode(crypto.getRandomValues(new Uint8Array(16)))
  const passwordHash = await hashPassword(password, salt)
  users.push({ username: normalizedUsername, salt, passwordHash })
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export async function signIn(username, password) {
  const normalizedUsername = username.trim().toLowerCase()
  const user = readUsers().find((item) => item.username === normalizedUsername)

  if (!user) {
    throw new Error('No account was found for that username. Please sign up first.')
  }

  if ((await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new Error('That password is incorrect. Please try again.')
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username }))
}

export function getSession() {
  const session = localStorage.getItem(SESSION_KEY)
  return session ? JSON.parse(session) : null
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}
