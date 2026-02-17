import { useState } from 'react'

function timeAgo(dateString) {
  if (!dateString) return ''
  
  const now = new Date()
  let date = new Date(dateString)
  
  // Handle UTC
  if (!dateString.endsWith('Z') && !dateString.includes('+')) {
    date = new Date(dateString + 'Z')
  }
  
  const seconds = Math.floor((now - date) / 1000)
  
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`
  
  return date.toLocaleDateString()
}

function PostCard({ post, userVote, currentUser, canVote, onVote, onLoginClick }) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleVote = (type) => {
    if (!currentUser) {
      onLoginClick()
      return
    }
    onVote(post.id, type)
  }

  const handlePostClick = () => {
    if (post.url) {
      window.open(post.url, '_blank')
    }
  }

  return (
    <div className="post-card">
      {/* Header */}
      <div className="post-header">
        <div className="post-avatar">
          {post.author_pfp ? (
            <img src={post.author_pfp} alt={post.author} />
          ) : (
            post.author?.[0]?.toUpperCase() || '?'
          )}
        </div>
        <div className="post-author">
          <div className="post-author-name">@{post.author || 'unknown'}</div>
          <div className="post-time">{timeAgo(post.created_at)}</div>
        </div>
      </div>

      {/* Image */}
      {post.image && !imageError && (
        <img
          src={post.image}
          alt=""
          className="post-image"
          onClick={handlePostClick}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
          style={{ 
            cursor: 'pointer',
            display: imageLoaded ? 'block' : 'none'
          }}
        />
      )}

      {/* Body */}
      <div className="post-body">
        {post.text && (
          <p className="post-text" onClick={handlePostClick} style={{ cursor: 'pointer' }}>
            {post.text}
          </p>
        )}

        {/* Categories */}
        {post.categories?.length > 0 && (
          <div className="post-categories">
            {post.categories.map((cat) => (
              <span key={cat} className="post-cat">
                {cat}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="post-actions">
        <button
          className={`vote-btn ${userVote === 'up' ? 'voted-up' : ''}`}
          onClick={() => handleVote('up')}
        >
          <img src="/assets/star.png" alt="" />
          {post.likes || 0}
        </button>
        <button
          className={`vote-btn ${userVote === 'down' ? 'voted-down' : ''}`}
          onClick={() => handleVote('down')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
            <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
          </svg>
          {post.dislikes || 0}
        </button>
        
        {/* View on X button */}
        <button
          className="vote-btn"
          onClick={handlePostClick}
          style={{ marginLeft: 'auto' }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 14, height: 14 }}>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

export default PostCard
