// 共通タグ別の関連投稿一覧（楓咲）

import { useState } from 'react'
import { getRelatedPosts } from '../utils/matchPosts'

export default function RelatedListPage({ basePost, allPosts, onBack, onSelectPost }) {
  const [selectedFilterTag, setSelectedFilterTag] = useState('ALL')

  const relatedPosts = getRelatedPosts(basePost, allPosts)
  const baseTags = [...basePost.industries, ...basePost.categories]

  // 選択されたタグで絞り込み
  const filteredPosts =
    selectedFilterTag === 'ALL'
      ? relatedPosts
      : relatedPosts.filter((rel) => rel.matchedTags.includes(selectedFilterTag))

  return (
    <div className="related-list-page">
      <div className="sub-header">
        <button className="back-button" onClick={onBack}>
          ＜ 詳細へもどる
        </button>
        <span className="sub-header-title">関連投稿（{filteredPosts.length}件）</span>
        <span style={{ width: 80 }} />
      </div>

      {/* タグ絞り込みフィルターカード */}
      <div className="detail-card" style={{ padding: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 8, color: '#333' }}>
          🏷️ タグで絞り込む（基準の投稿タグ）
        </div>
        <div className="chip-group" style={{ marginTop: 0 }}>
          <button
            type="button"
            className={`chip ${selectedFilterTag === 'ALL' ? 'chip-blue-active' : ''}`}
            onClick={() => setSelectedFilterTag('ALL')}
          >
            すべて（{relatedPosts.length}）
          </button>
          {baseTags.map((tag) => {
            const count = relatedPosts.filter((rel) => rel.matchedTags.includes(tag)).length
            return (
              <button
                type="button"
                key={tag}
                className={`chip ${selectedFilterTag === tag ? 'chip-pink-active' : ''}`}
                onClick={() => setSelectedFilterTag(tag)}
              >
                # {tag}（{count}）
              </button>
            )
          })}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <p className="empty-text" style={{ marginTop: 24 }}>
          「#{selectedFilterTag}」に一致する関連投稿はまだありません。
        </p>
      ) : (
        <div className="related-list">
          {filteredPosts.map((rel) => (
            <div
              key={rel.id}
              className="related-card"
              onClick={() => onSelectPost(rel.id)}
            >
              <div className="related-card-top">
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="match-count-pill">
                    マッチ度 {rel.matchRate}%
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

              {/* 一致タグをハイライト表示 */}
              <div className="tags" style={{ marginTop: 8, marginBottom: 8 }}>
                {[...rel.industries, ...rel.categories].map((tag) => {
                  const isMatched = rel.matchedTags.includes(tag)
                  return (
                    <span
                      key={tag}
                      className={`tag ${isMatched ? 'category-tag' : 'industry-tag'}`}
                      style={
                        isMatched
                          ? { fontWeight: 'bold', border: '1px solid #f06292' }
                          : { opacity: 0.65 }
                      }
                    >
                      {isMatched ? `★ #${tag}` : `#${tag}`}
                    </span>
                  )
                })}
              </div>

              <div className="related-footer">
                <span style={{ fontSize: 12, color: '#666' }}>
                  共通タグ {rel.matchCount}件
                </span>
                <span className="mini-like">🩷 {rel.likes}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}