import { request } from './api.js'

const tokenKey = 'job_portal_access_token'
const previousTokenKey = 'tv3_candidate_token'
const rolePages = {
  admin: 'admin/jobs',
  employer: 'employer/jobs',
  candidate: 'candidate/pages/profile.html',
}

export const loginPage = '/candidate/pages/login.html'
export const signedOutPage = '/candidate/pages/login.html?loggedOut=1'

export function roleHome(role) {
  if (!Object.hasOwn(rolePages, role)) throw new Error('Vai trò tài khoản chưa được hỗ trợ.')
  return '/' + rolePages[role]
}

export function getToken() {
  return sessionStorage.getItem(tokenKey) || sessionStorage.getItem(previousTokenKey)
}

export function clearToken(expectedToken) {
  if (expectedToken !== undefined && getToken() !== expectedToken) return
  sessionStorage.removeItem(tokenKey)
  sessionStorage.removeItem(previousTokenKey)
}

export async function signIn(email, password) {
  const { access_token: token } = await request('/auth/login', {
    method: 'POST',
    data: { email, password },
    signal: AbortSignal.timeout(15000),
  })
  if (!token) throw new Error('API không trả token.')
  const user = await request('/auth/me', { token, signal: AbortSignal.timeout(15000) })
  const home = roleHome(user.role)
  sessionStorage.setItem(tokenKey, token)
  sessionStorage.removeItem(previousTokenKey)
  return home
}

export async function readSession(signal = AbortSignal.timeout(15000)) {
  const token = getToken()
  if (!token) return null

  try {
    const user = await request('/auth/me', { token, signal })
    return getToken() === token ? { token, user, home: roleHome(user.role) } : null
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) throw error
    clearToken(token)
    return null
  }
}

export async function signOut() {
  const token = getToken()
  if (!token) return
  try {
    await request('/auth/logout', { method: 'POST', token, signal: AbortSignal.timeout(15000) })
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) throw error
  } finally {
    clearToken(token)
  }
}
