import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../utils/apiErrors'

/**
 * Loads data from the API and tracks loading / error state.
 *
 *   const { data, isLoading, error, reload } = useFetch(fetchEmployees)
 *
 * "fetchData" must be a stable function (defined outside the component, or wrapped in useCallback).
 * A new request starts whenever fetchData changes (e.g. a filter changed) or reload() is called.
 * Responses from outdated requests are ignored, so a slow old search can't overwrite a newer one.
 */
export default function useFetch(fetchData) {
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ request: null, data: null, error: '' })

  // A new object every time a new request should start; used to know which request a result belongs to.
  const currentRequest = useMemo(() => ({ fetchData, reloadCount }), [fetchData, reloadCount])

  useEffect(() => {
    let isLatestRequest = true

    fetchData()
      .then((data) => {
        if (isLatestRequest) setResult({ request: currentRequest, data, error: '' })
      })
      .catch((err) => {
        if (isLatestRequest) setResult({ request: currentRequest, data: null, error: getErrorMessage(err) })
      })

    // Runs when a newer request starts or the page is closed.
    return () => {
      isLatestRequest = false
    }
  }, [fetchData, currentRequest])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return {
    data: result.data,
    error: result.error,
    // Still loading until we have a result for the *current* request.
    isLoading: result.request !== currentRequest,
    reload,
  }
}
