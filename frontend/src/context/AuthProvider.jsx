import { useEffect, useState } from 'react'
import { tokenStorage } from '../services/api'
import * as authService from '../services/authService'
import { AuthContext } from './authContext'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // If a token is saved, we must check it with the server before we know who is logged in.
  const [isLoading, setIsLoading] = useState(() => Boolean(tokenStorage.getAccess()))

  useEffect(() => {
    if (!tokenStorage.getAccess()) return
    authService
      .getMe()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setIsLoading(false))
  }, [])

  const login = async (username, password) => {
    const me = await authService.login(username, password)
    setUser(me)
    return me
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}