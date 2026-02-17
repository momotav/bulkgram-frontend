import { useState, useEffect, useCallback } from 'react'
import { usePrivy, useWallets } from '@privy-io/react-auth'
import Header from './components/Header'
import PostGrid from './components/PostGrid'
import ShareModal from './components/ShareModal'
import ProfilePanel from './components/ProfilePanel'
import RatingModal from './components/RatingModal'
import Toast from './components/Toast'

const API_URL = 'https://api.bulkgram.com'

function App() {
  // Privy authentication
  const { ready, authenticated, user, login, logout } = usePrivy()
  const { wallets } = useWallets()
  
  // App state
  const [posts, setPosts] = useState([])
  const [votes, setVotes] = useState({})
  const [currentUser, setCurrentUser] = useState(null)
  const [authToken, setAuthToken] = useState(localStorage.getItem('postflow_token'))
  const [loading, setLoading] = useState(true)
  
  // UI state
  const [activeTab, setActiveTab] = useState('new')
  const [activeCategories, setActiveCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showShareModal, setShowShareModal] = useState(false)
  const [showProfilePanel, setShowProfilePanel] = useState(false)
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '' })
  
  // Vote status
  const [voteStatus, setVoteStatus] = useState({
    can_vote: false,
    votes_remaining: 0,
    votes_today: 0,
    ratings_today: 0,
    ratings_needed: 3,
    daily_limit: 20,
    required_ratings: 3
  })
  
  // Following
  const [followingPosts, setFollowingPosts] = useState([])
  const [followingUserIds, setFollowingUserIds] = useState(new Set())

  // Show toast message
  const showToast = useCallback((message) => {
    setToast({ visible: true, message })
    setTimeout(() => setToast({ visible: false, message: '' }), 2500)
  }, [])

  // API helper
  const api = useCallback(async (endpoint, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...options.headers }
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`
    const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Request failed')
    return data
  }, [authToken])

  // Handle Privy authentication
  useEffect(() => {
    const handlePrivyAuth = async () => {
      if (!ready) return
      
      if (authenticated && user) {
        try {
          // Send Privy user data to backend
          const res = await fetch(`${API_URL}/auth/privy`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user })
          })
          
          const data = await res.json()
          
          if (res.ok && data.token) {
            setAuthToken(data.token)
            localStorage.setItem('postflow_token', data.token)
          }
        } catch (err) {
          console.error('Auth error:', err)
        }
      }
    }
    
    handlePrivyAuth()
  }, [ready, authenticated, user])

  // Fetch user data when auth token changes
  useEffect(() => {
    const fetchUser = async () => {
      if (!authToken) {
        setCurrentUser(null)
        return
      }
      
      try {
        const userData = await api('/auth/me')
        setCurrentUser(userData)
        setVoteStatus({
          can_vote: userData.can_vote || false,
          votes_remaining: userData.votes_remaining || 0,
          votes_today: userData.votes_today || 0,
          ratings_today: userData.ratings_today || 0,
          ratings_needed: userData.ratings_needed || 3,
          daily_limit: userData.daily_limit || 20,
          required_ratings: userData.required_ratings || 3
        })
      } catch (err) {
        console.error('Fetch user error:', err)
        localStorage.removeItem('postflow_token')
        setAuthToken(null)
        setCurrentUser(null)
      }
    }
    
    fetchUser()
  }, [authToken, api])

  // Fetch posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await api('/posts')
        setPosts(data)
      } catch (err) {
        console.error('Fetch posts error:', err)
      } finally {
        setLoading(false)
      }
    }
    
    fetchPosts()
  }, [api])

  // Fetch user votes
  useEffect(() => {
    const fetchVotes = async () => {
      if (!authToken) {
        setVotes({})
        return
      }
      
      try {
        const data = await api('/votes')
        const votesMap = {}
        data.forEach(v => { votesMap[v.post_id] = v.vote_type })
        setVotes(votesMap)
      } catch (err) {
        console.error('Fetch votes error:', err)
      }
    }
    
    fetchVotes()
  }, [authToken, api])

  // Fetch following feed
  useEffect(() => {
    const fetchFollowing = async () => {
      if (!currentUser) return
      
      try {
        const posts = await api('/feed/following')
        setFollowingPosts(posts)
        
        const following = await api(`/users/${currentUser.username}/following`)
        setFollowingUserIds(new Set(following.map(u => u.id)))
      } catch (err) {
        console.error('Fetch following error:', err)
      }
    }
    
    fetchFollowing()
  }, [currentUser, api])

  // Handle logout
  const handleLogout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' })
      await logout()
    } catch (err) {
      console.error('Logout error:', err)
    }
    
    localStorage.removeItem('postflow_token')
    setAuthToken(null)
    setCurrentUser(null)
    setVotes({})
    setShowProfilePanel(false)
    showToast('Logged out')
  }

  // Handle vote
  const handleVote = async (postId, voteType) => {
    if (!currentUser) {
      login()
      return
    }
    
    if (!voteStatus.can_vote) {
      setShowRatingModal(true)
      return
    }
    
    try {
      const data = await api(`/posts/${postId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type: voteType })
      })
      
      // Update local state
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, likes: data.likes, dislikes: data.dislikes }
        }
        return p
      }))
      
      setVotes(prev => ({ ...prev, [postId]: data.user_vote }))
      
      setVoteStatus(prev => ({
        ...prev,
        votes_remaining: data.votes_remaining,
        votes_today: data.votes_today
      }))
    } catch (err) {
      showToast(err.message)
    }
  }

  // Handle post creation
  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev])
    setShowShareModal(false)
    showToast('Post shared!')
  }

  // Toggle category filter
  const toggleCategory = (cat) => {
    setActiveCategories(prev => 
      prev.includes(cat) 
        ? prev.filter(c => c !== cat)
        : [...prev, cat]
    )
  }

  // Filter and sort posts
  const getFilteredPosts = () => {
    let filtered = activeTab === 'following' ? followingPosts : posts
    
    // Apply category filter
    if (activeCategories.length > 0) {
      filtered = filtered.filter(p => 
        p.categories?.some(c => activeCategories.includes(c))
      )
    }
    
    // Apply search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(p => 
        p.text?.toLowerCase().includes(q) ||
        p.author?.toLowerCase().includes(q)
      )
    }
    
    // Sort by tab
    let sorted = [...filtered]
    if (activeTab === 'trending') {
      sorted.sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes))
    } else if (activeTab === 'new' || activeTab === 'following') {
      sorted.sort((a, b) => b.id - a.id)
    } else if (activeTab === '7d') {
      // Filter to current week
      const now = new Date()
      const dayOfWeek = now.getUTCDay()
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
      const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - diffToMonday))
      monday.setUTCHours(0, 0, 0, 0)
      
      sorted = sorted.filter(p => new Date(p.created_at) >= monday)
      sorted.sort((a, b) => b.likes - a.likes)
    }
    
    return sorted
  }

  if (!ready) {
    return <div className="loading">Loading...</div>
  }

  return (
    <>
      <Header
        currentUser={currentUser}
        voteStatus={voteStatus}
        activeTab={activeTab}
        activeCategories={activeCategories}
        searchQuery={searchQuery}
        onTabChange={setActiveTab}
        onCategoryToggle={toggleCategory}
        onSearchChange={setSearchQuery}
        onShareClick={() => setShowShareModal(true)}
        onProfileClick={() => setShowProfilePanel(true)}
        onLoginClick={login}
        onVoteStatusClick={() => !voteStatus.can_vote && setShowRatingModal(true)}
      />
      
      <main className="main">
        {loading ? (
          <div className="loading">Loading posts...</div>
        ) : (
          <PostGrid
            posts={getFilteredPosts()}
            votes={votes}
            currentUser={currentUser}
            voteStatus={voteStatus}
            onVote={handleVote}
            onLoginClick={login}
          />
        )}
      </main>
      
      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          onPostCreated={handlePostCreated}
          api={api}
          showToast={showToast}
        />
      )}
      
      {showProfilePanel && (
        <ProfilePanel
          currentUser={currentUser}
          posts={posts.filter(p => p.user_id === currentUser?.id)}
          onClose={() => setShowProfilePanel(false)}
          onLogout={handleLogout}
        />
      )}
      
      {showRatingModal && (
        <RatingModal
          voteStatus={voteStatus}
          onClose={() => setShowRatingModal(false)}
          api={api}
          onRated={(newStatus) => setVoteStatus(newStatus)}
        />
      )}
      
      <Toast visible={toast.visible} message={toast.message} />
    </>
  )
}

export default App
