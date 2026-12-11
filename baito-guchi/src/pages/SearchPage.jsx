// 検索・タグ絞り込み（りな）

import { useState } from 'react'
import { INDUSTRY_TAGS, CATEGORY_TAGS } from '../data/mockPosts'
import PostCard from '../components/PostCard'

export default function SearchPage({ posts = [], onSelectPost, onLike, isSaved, onToggleSave }) {

  // キーワード検索
  const [keyword, setKeyword] = useState('')

  // 複数タグ選択
  const [selectedIndustries, setSelectedIndustries] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])

  // 並び替え
  const [sortOrder, setSortOrder] = useState('newest')

  // 業種タグの選択・解除
  const toggleIndustry = (tag) => {
    setSelectedIndustries((prev) =>
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : [...prev, tag]
    )
  }

  // 愚痴の種類タグの選択・解除
  const toggleCategory = (tag) => {
    setSelectedCategories((prev) =>
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : [...prev, tag]
    )
  }

  // 検索条件をすべてリセット
  const resetFilters = () => {
    setKeyword('')
    setSelectedIndustries([])
    setSelectedCategories([])
    setSortOrder('newest')
  }

  // 検索条件が設定されているか
  const hasFilters =
    keyword.trim() !== '' ||
    selectedIndustries.length > 0 ||
    selectedCategories.length > 0 ||
    sortOrder !== 'newest'

  // 検索条件に一致する投稿を抽出
  const filteredPosts = posts.filter((post) => {

    // キーワード検索
    const normalizedKeyword = keyword.trim().toLowerCase()

    const matchKeyword =
      !normalizedKeyword ||
      (post.title ?? '').toLowerCase().includes(normalizedKeyword) ||
      (post.content ?? '').toLowerCase().includes(normalizedKeyword)

    // 業種タグで絞り込み
    const matchIndustry =
      selectedIndustries.length === 0 ||
      selectedIndustries.some((tag) =>
        (post.industries ?? []).includes(tag)
      )

    // 愚痴の種類で絞り込み
    const matchCategory =
      selectedCategories.length === 0 ||
      selectedCategories.some((tag) =>
        (post.categories ?? []).includes(tag)
      )

    return matchKeyword && matchIndustry && matchCategory
  })

  // 検索結果を並び替える
  const sortedPosts = [...filteredPosts].sort((a, b) => {

    // 共感が多い順
    if (sortOrder === 'likes-desc') {
      return (b.likes ?? 0) - (a.likes ?? 0)
    }

    // 共感が少ない順
    if (sortOrder === 'likes-asc') {
      return (a.likes ?? 0) - (b.likes ?? 0)
    }

    // 新着順
    // 投稿日時が取得できる場合は日時で並び替える
    const dateA = new Date(a.created_at ?? a.createdAt ?? 0).getTime()
    const dateB = new Date(b.created_at ?? b.createdAt ?? 0).getTime()

    return dateB - dateA
  })

  return (
    <div className="search-page">

      {/* ページタイトル */}
      <h2 className="page-title">🔍 探す</h2>

      {/* キーワード検索 */}
      <input
        className="search-input"
        type="text"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="キーワードで検索（例：店長、ワンオペ）"
      />

      {/* 業種で絞り込み */}
      <div className="filter-group">
        <p className="filter-label">業種から探す</p>

        <div className="chip-group">
          {INDUSTRY_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={selectedIndustries.includes(tag)}
              className={`chip ${
                selectedIndustries.includes(tag)
                  ? 'chip-blue-active'
                  : ''
              }`}
              onClick={() => toggleIndustry(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* 愚痴の種類で絞り込み */}
      <div className="filter-group">
        <p className="filter-label">愚痴の種類から探す</p>

        <div className="chip-group">
          {CATEGORY_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={selectedCategories.includes(tag)}
              className={`chip ${
                selectedCategories.includes(tag)
                  ? 'chip-pink-active'
                  : ''
              }`}
              onClick={() => toggleCategory(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* 検索条件のリセット */}
      <div style={{ textAlign: 'right', marginTop: '16px' }}>
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          style={{
            padding: '10px 18px',
            borderRadius: '20px',
            border: '1px solid #d6e5ff',
            backgroundColor: '#ffffff',
            color: '#627493',
            cursor: hasFilters ? 'pointer' : 'not-allowed',
            opacity: hasFilters ? 1 : 0.5,
            fontSize: '14px',
          }}
        >
          🔄 検索条件をリセット
        </button>
      </div>

      {/* 検索結果 */}
      <div
        className="section-heading"
        style={{ marginTop: 24 }}
      >
        <h2>検索結果</h2>
        <span>{sortedPosts.length}件</span>
      </div>

      {/* 並び替えメニュー */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '20px',
        }}
      >
        <label htmlFor="sort-order" style={{ fontSize: '14px' }}>
          並び替え：
        </label>

        <select
          id="sort-order"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: '12px',
            border: '1px solid #d6e5ff',
            backgroundColor: '#fff',
            fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          <option value="newest">🆕 新着順</option>
          <option value="likes-desc">🔥 共感が多い順</option>
          <option value="likes-asc">💭 共感が少ない順</option>
        </select>
      </div>

      {/* 投稿一覧 */}
      <div className="post-list">
        {sortedPosts.length === 0 ? (
          <p className="empty-text">
            条件に合う投稿が見つかりませんでした。
          </p>
        ) : (
          sortedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onSelect={onSelectPost}
              onLike={onLike}
              isSaved={isSaved(post.id)}
              onToggleSave={onToggleSave}
              />
          ))
        )}
      </div>

    </div>
  )
}