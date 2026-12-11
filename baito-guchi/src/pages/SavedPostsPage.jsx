
import PostCard from '../components/PostCard'

export default function SavedPostsPage({
  posts,
  onBack,
  onSelectPost,
  onLike,
  isSaved,
  onToggleSave
}) {
  return (
    <div className="saved-page">
      <button
  type="button"
  className="saved-back-button"
  onClick={onBack}
>
  <span>←</span> ホームへ戻る
</button>

      <h2>🔖 保存した投稿</h2>
      <p>{posts.length}件の投稿</p>

      {posts.length === 0 ? (
        <p>まだ保存した投稿はありません。</p>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onSelect={onSelectPost}
              onLike={onLike}
              isSaved={isSaved(post.id)}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  )
}
