"use client"

export default function TestAPI() {
  const testRequest = async () => {
    try {
      const response = await fetch('/api/story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: "Hira Cave",
          language: "ur"
        })
      })
      const data = await response.json()
      console.log("API Response:", data)
    } catch (error) {
      console.error("Test Error:", error)
    }
  }

  return (
    <button 
      onClick={testRequest}
      className="p-4 bg-blue-500 text-white rounded-lg"
    >
      Test API Endpoint
    </button>
  )
}