import PostCard from './PostCard'

function PostGrid({ posts, votes, currentUser, voteStatus, onVote, onLoginClick }) {
  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <h3>No posts yet</h3>
        <p>Be the first to share something!</p>
      </div>
    )
  }

  return (
    <div className="grid">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          userVote={votes[post.id]}
          currentUser={currentUser}
          canVote={voteStatus.can_vote}
          onVote={onVote}
          onLoginClick={onLoginClick}
        />
      ))}
    </div>
  )
}

export default PostGrid
