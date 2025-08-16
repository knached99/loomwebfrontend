import jwt_decode from 'jwt-decode'
import Cookies from 'js-cookie'

interface JWTPayload {
  exp: number
  [key: string]: any
}

const TOKEN_KEY = 'token'

export function getToken(): string | null {
  return Cookies.get(TOKEN_KEY) || null
}

export function setToken(token: string) {
  Cookies.set(TOKEN_KEY, token, { expires: 7 }) // store for 7 days
}

export function removeToken() {
  Cookies.remove(TOKEN_KEY)
}

export function isAuthenticated(): boolean {
  try {
    const token = getToken()
    if (!token) return false

    const decoded: JWTPayload = jwt_decode(token)
    const currentTime = Date.now() / 1000

    return decoded.exp > currentTime
  } catch (err) {
    return false
  }
}
