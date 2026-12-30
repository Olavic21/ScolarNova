import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'

/** Charge une ressource API et expose data / loading / error / reload. */
export default function useApi(path, { immediate = true, deps = [] } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    if (!path) return null
    setLoading(true)
    setError(null)
    try {
      const result = await api.get(path)
      setData(result)
      return result
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps])

  useEffect(() => {
    if (immediate) reload()
  }, [immediate, reload])

  return { data, setData, loading, error, reload }
}
