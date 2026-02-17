function ProfilePanel({ currentUser, posts, onClose, onLogout }) {
  if (!currentUser) return null

  return (
    <>
      <div className="panel-backdrop active" onClick={onClose} />
      <div className="profile-panel active">
        <div className="panel-header">
          <h3>Profile</h3>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="panel-content">
          <div className="panel-profile">
            <img
              src={currentUser.pfp || '/assets/default-avatar.png'}
              alt={currentUser.username}
              className="panel-pfp"
            />
            <div className="panel-name">{currentUser.name || currentUser.username}</div>
            <div className="panel-username">
              @{currentUser.twitter_username || currentUser.username}
            </div>
            
            {/* Login method badge */}
            {currentUser.login_method && currentUser.login_method !== 'twitter' && (
              <div style={{
                marginTop: '0.5rem',
                padding: '0.25rem 0.5rem',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: '4px',
                fontSize: '0.75rem',
                color: 'var(--text-dim)'
              }}>
                {currentUser.login_method === 'wallet' ? '🔗 Wallet' : '📧 Email'}
              </div>
            )}
            
            {/* Wallet address if applicable */}
            {currentUser.wallet_address && (
              <div style={{
                marginTop: '0.5rem',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                fontFamily: 'monospace'
              }}>
                {currentUser.wallet_address.slice(0, 6)}...{currentUser.wallet_address.slice(-4)}
              </div>
            )}
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{posts.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Posts</div>
            </div>
            <div style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                {posts.reduce((sum, p) => sum + (p.likes || 0), 0)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Likes</div>
            </div>
          </div>

          {/* Your Posts */}
          <div style={{ marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--text-dim)' }}>
              Your Posts
            </h4>
            {posts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                No posts yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {posts.slice(0, 5).map((post) => (
                  <a
                    key={post.id}
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: 'var(--text)'
                    }}
                  >
                    {post.image && (
                      <img
                        src={post.image}
                        alt=""
                        style={{ width: 40, height: 40, borderRadius: '4px', objectFit: 'cover' }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: '0.8rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {post.text || 'No text'}
                      </p>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                        ⭐ {post.likes || 0}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </>
  )
}

export default ProfilePanel
