import { useState, useEffect } from 'react'

function RatingModal({ voteStatus, onClose, api, onRated }) {
  const [posts, setPosts] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(false)
  const [ratingsCompleted, setRatingsCompleted] = useState(voteStatus.ratings_today)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await api('/rating/posts')
        setPosts(data.posts || [])
      } catch (err) {
        console.error('Failed to fetch rating posts:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPosts()
  }, [api])

  const handleRate = async (type) => {
    if (rating || currentIndex >= posts.length) return
    
    setRating(true)
    const post = posts[currentIndex]
    
    try {
      const data = await api(`/posts/${post.id}/rate`, {
        method: 'POST',
        body: JSON.stringify({ type })
      })
      
      setRatingsCompleted(prev => prev + 1)
      
      // Check if done rating
      if (ratingsCompleted + 1 >= voteStatus.required_ratings) {
        // Update parent with new vote status
        onRated({
          ...voteStatus,
          can_vote: true,
          ratings_today: ratingsCompleted + 1,
          ratings_needed: 0,
          votes_remaining: data.votes_remaining || voteStatus.daily_limit
        })
        onClose()
        return
      }
      
      // Move to next post
      setCurrentIndex(prev => prev + 1)
    } catch (err) {
      console.error('Rating error:', err)
    } finally {
      setRating(false)
    }
  }

  const currentPost = posts[currentIndex]
  const progress = (ratingsCompleted / voteStatus.required_ratings) * 100

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '360px' }}>
        <div className="modal-header">
          <h2>Rate to Unlock Votes</h2>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        
        <div className="modal-body">
          {/* Progress */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.85rem',
              marginBottom: '0.5rem'
            }}>
              <span style={{ color: 'var(--text-dim)' }}>
                Rate {voteStatus.required_ratings - ratingsCompleted} more to unlock
              </span>
              <span>{ratingsCompleted}/{voteStatus.required_ratings}</span>
            </div>
            <div style={{
              height: '6px',
              background: 'var(--bg-elevated)',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${progress}%`,
                background: 'var(--green)',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>

          {/* Current Post */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-dim)' }}>
              Loading posts...
            </div>
          ) : !currentPost ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-dim)' }}>
              No more posts to rate!
            </div>
          ) : (
            <>
              {/* Post Preview */}
              <div style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                overflow: 'hidden',
                marginBottom: '1rem'
              }}>
                {/* Author */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem'
                }}>
                  {currentPost.author_pfp ? (
                    <img
                      src={currentPost.author_pfp}
                      alt=""
                      style={{ width: 32, height: 32, borderRadius: '50%' }}
                    />
                  ) : (
                    <div style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: 'var(--accent-gradient)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 600
                    }}>
                      {currentPost.author?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <span style={{ fontWeight: 500 }}>@{currentPost.author}</span>
                </div>
                
                {/* Image */}
                {currentPost.image && (
                  <img
                    src={currentPost.image}
                    alt=""
                    style={{ width: '100%', display: 'block' }}
                  />
                )}
                
                {/* Text */}
                {currentPost.text && (
                  <p style={{
                    padding: '0.75rem',
                    fontSize: '0.9rem',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {currentPost.text}
                  </p>
                )}
              </div>

              {/* Rating Buttons */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem'
              }}>
                <button
                  onClick={() => handleRate('fire')}
                  disabled={rating}
                  style={{
                    padding: '1rem',
                    background: 'var(--green-dim)',
                    border: '1px solid var(--green)',
                    borderRadius: '12px',
                    color: 'var(--green)',
                    fontSize: '1.5rem',
                    cursor: rating ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  🔥
                </button>
                <button
                  onClick={() => handleRate('pass')}
                  disabled={rating}
                  style={{
                    padding: '1rem',
                    background: 'var(--red-dim)',
                    border: '1px solid var(--red)',
                    borderRadius: '12px',
                    color: 'var(--red)',
                    fontSize: '1.5rem',
                    cursor: rating ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  👎
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default RatingModal
