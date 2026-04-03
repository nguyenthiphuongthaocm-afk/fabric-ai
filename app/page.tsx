'use client'

import { useState } from 'react'

interface GeneratedResult {
  id: string
  fabric_name: string
  features: string
  description: string
  seo_title: string
  bullet_points: string[]
  tags: string[]
}

export default function HomePage() {
  const [fabricName, setFabricName] = useState('')
  const [features, setFeatures] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GeneratedResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fabric_name: fabricName, features }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate description')
      }

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-800">Fabric AI Description Generator</h1>
        <p className="text-slate-500">Generate compelling AI-powered product descriptions for your fabric products</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="fabric_name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Fabric Name <span className="text-red-500">*</span>
            </label>
            <input
              id="fabric_name"
              type="text"
              value={fabricName}
              onChange={(e) => setFabricName(e.target.value)}
              placeholder="e.g. Premium Egyptian Cotton, Organic Linen, Silk Chiffon..."
              required
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 placeholder-slate-400"
            />
          </div>

          <div>
            <label htmlFor="features" className="block text-sm font-medium text-slate-700 mb-1.5">
              Features <span className="text-red-500">*</span>
            </label>
            <textarea
              id="features"
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              placeholder="Describe the fabric features: material composition, color, texture, weight, usage, special properties..."
              required
              rows={4}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-800 placeholder-slate-400 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              'Generate Description'
            )}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Generated Result</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Saved to database</span>
          </div>

          {/* SEO Title */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SEO Title</h3>
            <p className="text-lg font-semibold text-slate-800">{result.seo_title}</p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</h3>
            <p className="text-slate-700 leading-relaxed">{result.description}</p>
          </div>

          {/* Bullet Points */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Key Features</h3>
            <ul className="space-y-1">
              {result.bullet_points.map((point, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-700">
                  <span className="text-indigo-500 mt-0.5">✓</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {result.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
