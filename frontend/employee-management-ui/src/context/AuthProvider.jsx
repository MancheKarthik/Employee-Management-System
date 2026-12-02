import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/authApi'
import { setUnauthorizedHandler } from '../api/apiClient'
import { getErrorMessage } from '../utils/apiErrors'
import { AuthContext } from './AuthContext.js'

/**
 * Holds the signed-in user for the whole app.
 * The JWT itself stays in an HttpOnly cookie; this context only keeps the safe user details.
 */
export default function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setError('')
    try {
      const current = await getCurrentUser()
      setUser(current)
      return current
    } catch (err) {
      setUser(null)
      if (!err?.response) {
        setError(getErrorMessage(err))
      }
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((current) => {
        if (!active) return
        setUser(current)
      })
      .catch((err) => {
        if (!active) return
        setUser(null)
        if (!err?.response) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUser(null)
      setIsLoading(false)
      if (window.location.pathname !== '/login') {
        navigate('/login', { replace: true, state: message ? { message } : undefined })
      }
    })
    return () => setUnauthorizedHandler(null)
  }, [navigate])

  const login = useCallback(async (email, password) => {
    const loggedIn = await loginRequest(email, password)
    setUser(loggedIn)
    setError('')
    return loggedIn
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch (err) {
      if (err?.response?.status !== 401) {
        throw err
      }
    }
    setUser(null)
    navigate('/login', { replace: true })
  }, [navigate])

  const value = useMemo(
    () => ({ user, isLoading, error, login, logout, refresh }),
    [user, isLoading, error, login, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
