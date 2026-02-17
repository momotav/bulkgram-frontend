import { useState } from 'react'

const CATEGORIES = [
  { id: 'art', label: 'Art', color: '#a855f7' },
  { id: 'video', label: 'Video', color: '#ef4444' },
  { id: 'meme', label: 'Meme', color: '#eab308' },
  { id: 'tech', label: 'Tech', color: '#06b6d4' },
  { id: 'shitpost', label: 'Shitpost', color: '#f97316' },
]

function Header({
  currentUser,
  voteStatus,
  activeTab,
  activeCategories,
  searchQuery,
  onTabChange,
  onCategoryToggle,
  onSearchChange,
  onShareClick,
  onProfileClick,
  onLoginClick,
  onVoteStatusClick,
}) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <header className={`header ${collapsed ? 'collapsed' : ''}`}>
      <div className="header-inner">
        {/* Logo */}
        <a href="/" className="logo-container">
          <img src="/assets/logo.png" alt="BulkGram" className="logo-img" />
          <span className="logo-text">BULKGRAM</span>
        </a>

        {/* Tabs - Desktop */}
        <div className="tab-btns desktop-only">
          <button
            className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
            onClick={() => onTabChange('new')}
          >
            New
          </button>
          <button
            className={`tab-btn ${activeTab === 'trending' ? 'active' : ''}`}
            onClick={() => onTabChange('trending')}
          >
            Trending
          </button>
          <button
            className={`tab-btn ${activeTab === '7d' ? 'active' : ''}`}
            onClick={() => onTabChange('7d')}
          >
            7D
          </button>
          {currentUser && (
            <button
              className={`tab-btn following-tab ${currentUser ? 'visible' : ''} ${activeTab === 'following' ? 'active' : ''}`}
              onClick={() => onTabChange('following')}
            >
              Following
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="header-actions">
          <button className="share-btn" onClick={onShareClick}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Share</span>
          </button>

          {currentUser ? (
            <>
              <div
                className={`vote-status ${voteStatus.can_vote ? '' : 'locked'}`}
                onClick={onVoteStatusClick}
              >
                {voteStatus.can_vote ? (
                  <>
                    <img src="/assets/star.png" alt="" className="vote-star" />
                    {voteStatus.votes_remaining}/{voteStatus.daily_limit} votes
                  </>
                ) : (
                  <>🔒 Rate {voteStatus.ratings_needed} posts</>
                )}
              </div>
              <button className="profile-btn" onClick={onProfileClick}>
                <img
                  src={currentUser.pfp || '/assets/default-avatar.png'}
                  alt={currentUser.username}
                />
              </button>
            </>
          ) : (
            <button className="login-btn" onClick={onLoginClick}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              Login
            </button>
          )}
        </div>
      </div>

      {/* Bottom row - Categories & Search */}
      <div className="header-bottom">
        {/* Categories */}
        <div className="cat-filters">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`cat-filter ${activeCategories.includes(cat.id) ? 'active' : ''}`}
              onClick={() => onCategoryToggle(cat.id)}
            >
              <span className="cat-dot" style={{ background: cat.color }} />
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="search-container">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="mobile-tabs mobile-only">
        <button
          className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
          onClick={() => onTabChange('new')}
        >
          New
        </button>
        <button
          className={`tab-btn ${activeTab === 'trending' ? 'active' : ''}`}
          onClick={() => onTabChange('trending')}
        >
          Trending
        </button>
        <button
          className={`tab-btn ${activeTab === '7d' ? 'active' : ''}`}
          onClick={() => onTabChange('7d')}
        >
          7D
        </button>
        {currentUser && (
          <button
            className={`tab-btn ${activeTab === 'following' ? 'active' : ''}`}
            onClick={() => onTabChange('following')}
          >
            Following
          </button>
        )}
      </div>
    </header>
  )
}

export default Header
