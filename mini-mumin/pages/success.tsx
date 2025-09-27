'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function SuccessPage() {
  const [count, setCount] = useState(5)
  const router = useRouter()
  const { user, loading } = useAuth();
  
  

  useEffect(() => {
    if (user?.email) {
      fetch('/api/susbcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      })
    }
  }, [user?.email])

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev === 1) {
          router.push('/')
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])
  if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-4xl">
      Redirecting in {count}...
    </div>
  )
}
