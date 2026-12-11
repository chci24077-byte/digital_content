// 投稿詳細＋「似た投稿を見つける」（楓咲）

import { useState } from 'react'
import { getRelatedPosts, formatPostTime } from '../utils/matchPosts'

export default function PostDetailPage({
  post,
  allPosts,
  onBack,
  onLike,
  onSelectPost,
  onOpenAllRelated,
}) {
  const [hasLiked, setHasLiked] = useState(false)
  const [copied, setCopied] = useState(false)

  const relatedPosts = getRelatedPosts(post, allPosts)
  // 詳細画面では上位3件をピックアップ表示
  const previewRelated = relatedPosts.slice(0, 3)

  const handleEmpathyClick = () => {
    onLike(post.id)
    setHasLiked(true)
  }

  const handleCopyText = async () => {
    const shareText = `【ぐっちング】${post.title}\n${post.content}\n#${[...post.industries, ...post.categories].join(' #')}`
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('コピーに失敗しました')
    }
  }

  return (
    <div className="detail-page">
      <div className="sub-header">
        <button className="back-button" onClick={onBack}>
          ＜ もどる
        </button>
        <span className="sub-header-title">投稿の詳細</span>
        <button
          type="button"
          onClick={handleCopyText}
          style={{
            background: 'none',
            border: '1px solid #ddd',
            borderRadius: 16,
            padding: '4px 10px',
            fontSize: 12,
            cursor: 'pointer',
            color: '#555',
          }}
        >
          {copied ? '✓ コピー済' : '共有'}
        </button>
      </div>

      {/* メインの投稿カード */}
      <article className="detail-card">
        <div className="post-top">
          <div className="user-badge">
            <span className="avatar-circle">{post.avatar || '💧'}</span>
            <div>
              <div className="anonymous-name">{post.nickname || '匿名さん'}</div>
              <div className="post-sub-meta">
                {[...post.industries, ...post.categories].join(' ・ ')} ・ {formatPostTime(post)}
              </div>
            </div>
          </div>
        </div>

        <h2 className="detail-title">{post.title}</h2>
        <p className="detail-content">{post.content}</p>

        <div className="tags">
          {post.industries.map((tag) => (
            <span key={tag} className="tag industry-tag"># {tag}</span>
          ))}
          {post.categories.map((tag) => (
            <span key={tag} className="tag category-tag"># {tag}</span>
          ))}
        </div>

        <div className="detail-illust-box">
          <div className="water-character">🌱💧</div>
          <span className="speech-bubble">
            {hasLiked ? '水やりありがとう！🌱✨' : 'わかる…！'}
          </span>
        </div>

        <button
          className="empathy-big-button"
          onClick={handleEmpathyClick}
          style={
            hasLiked
              ? { background: 'linear-gradient(135deg, #ff7eb3, #ff758c)', transform: 'scale(1.01)' }
              : undefined
          }
        >
          {hasLiked
            ? `🩷 共感しました！（${post.likes}） +10pt`
            : `🩷 共感する（${post.likes}）`}
        </button>
      </article>

      {/* 関連投稿マッチングセクション */}
      <section className="related-section">
        <div className="related-header">
          <h3>🪴 似た投稿を見つける</h3>
          <span className="match-badge">一致投稿 {relatedPosts.length}件</span>
        </div>

        {relatedPosts.length === 0 ? (
          <p className="empty-text">共通するタグの投稿はまだありません。</p>
        ) : (
          <>
            <div className="related-list">
              {previewRelated.map((rel) => (
                <div
                  key={rel.id}
                  className="related-card"
                  onClick={() => {
                    setHasLiked(false)
                    onSelectPost(rel.id)
                  }}
                >
                  <div className="related-card-top">
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="match-count-pill">
                        マッチ度 {rel.matchRate}%（{rel.matchedTags.map((t) => `#${t}`).join(' ')}）
                      </span>
                      {rel.isDoubleMatch && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 'bold',
                            background: '#fff3cd',
                            color: '#856404',
                            padding: '2px 8px',
                            borderRadius: 12,
                          }}
                        >
                          🔥 同業×同じ悩み
                        </span>
                      )}
                    </div>
                    <span className="post-time">{rel.displayTime}</span>
                  </div>

                  <h4>{rel.title}</h4>
                  <p className="related-excerpt">{rel.content}</p>

                  <div className="related-footer">
                    <span className="related-tags-text">
                      {[...rel.industries, ...rel.categories].map((t) => `#${t}`).join(' ')}
                    </span>
                    <span className="mini-like">🩷 {rel.likes}</span>
                  </div>
                </div>
              ))}
            </div>

            {onOpenAllRelated && relatedPosts.length > 0 && (
              <button
                type="button"
                onClick={onOpenAllRelated}
                style={{
                  width: '100%',
                  marginTop: 12,
                  padding: '12px',
                  borderRadius: 12,
                  border: '1.5px solid #4caf50',
                  background: '#f1f8e9',
                  color: '#2e7d32',
                  fontWeight: 'bold',
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                関連投稿をすべて見る（全{relatedPosts.length}件） ＞
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}