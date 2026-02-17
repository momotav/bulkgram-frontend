import { useState } from 'react'

const CATEGORIES = [
  { id: 'art', label: 'Art' },
  { id: 'video', label: 'Video' },
  { id: 'meme', label: 'Meme' },
  { id: 'tech', label: 'Tech' },
  { id: 'shitpost', label: 'Shitpost' },
]

function ShareModal({ onClose, onPostCreated, api, showToast }) {
  const [url, setUrl] = useState('')
  const [categories, setCategories] = useState([])
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const toggleCategory = (cat) => {
    setCategories(prev =>
      prev.includes(cat)
        ? prev.filter(c => c !== cat)
        : [...prev, cat]
    )
  }

  const handleFetchPreview = async () => {
    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    setLoading(true)
    setError('')

    try {
      const data = await api('/preview', {
        method: 'POST',
        body: JSON.stringify({ url: url.trim() })
      })
      setPreview(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!preview) {
      setError('Please fetch preview first')
      return
    }

    if (categories.length === 0) {
      setError('Please select at least one category')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const data = await api('/posts', {
        method: 'POST',
        body: JSON.stringify({
          url: url.trim(),
          categories,
          ...preview
        })
      })
      onPostCreated(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Share a Tweet</h2>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        
        <div className="modal-body">
          {/* URL Input */}
          <div className="input-group">
            <label>Twitter/X URL</label>
            <input
              type="text"
              placeholder="https://x.com/user/status/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleFetchPreview()}
            />
          </div>

          {/* Preview */}
          {preview && (
            <div className="preview-card" style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '0.75rem',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                {preview.author_pfp && (
                  <img
                    src={preview.author_pfp}
                    alt=""
                    style={{ width: 32, height: 32, borderRadius: '50%' }}
                  />
                )}
                <span style={{ fontWeight: 600 }}>@{preview.author}</span>
              </div>
              {preview.image && (
                <img
                  src={preview.image}
                  alt=""
                  style={{ width: '100%', borderRadius: '8px', marginBottom: '0.5rem' }}
                />
              )}
              {preview.text && (
                <p style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>{preview.text}</p>
              )}
            </div>
          )}

          {/* Categories */}
          {preview && (
            <div className="input-group">
              <label>Categories</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: categories.includes(cat.id) ? 'var(--accent-gradient)' : 'transparent',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      color: categories.includes(cat.id) ? 'white' : 'var(--text-dim)',
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {error}
            </p>
          )}

          {/* Buttons */}
          {!preview ? (
            <button
              className="submit-btn"
              onClick={handleFetchPreview}
              disabled={loading}
            >
              {loading ? 'Fetching...' : 'Fetch Preview'}
            </button>
          ) : (
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Sharing...' : 'Share Post'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ShareModal
