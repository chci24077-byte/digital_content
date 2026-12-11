//ちよの担当（アイコン・ニックネーム選択機能追加）

import { useState } from 'react'
import { INDUSTRY_TAGS, CATEGORY_TAGS } from '../data/mockPosts'

const AVATAR_OPTIONS = [
  { icon: '💧', label: 'しずく' },
  { icon: '🌱', label: 'ふたば' },
  { icon: '☕', label: 'カフェ' },
  { icon: '🍽️', label: 'ホール' },
  { icon: '🏪', label: 'コンビニ' },
  { icon: '📦', label: '品出し' },
  { icon: '🐱', label: 'ねこ' },
  { icon: '🐼', label: 'パンダ' },
]

export default function CreatePostPage({ onSubmitPost, onCancel }) {
  // 前回使ったニックネーム・アイコンがあれば初期値にする
  const [nickname, setNickname] = useState(
    () => localStorage.getItem('guching_nickname') || ''
  )
  const [avatar, setAvatar] = useState(
    () => localStorage.getItem('guching_avatar') || '💧'
  )

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [selectedIndustries, setSelectedIndustries] = useState(['飲食'])
  const [selectedCategories, setSelectedCategories] = useState(['人間関係'])

  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // タグの選択・解除
  const toggleTag = (tag, list, setList) => {
    if (list.includes(tag)) {
      setList(list.filter((t) => t !== tag))
    } else {
      setList([...list, tag])
    }
  }

  // 投稿内容の入力チェック
  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!title.trim() || !content.trim()) {
      setError('タイトルと本文を入力してください')
      return
    }

    if (selectedIndustries.length === 0 || selectedCategories.length === 0) {
      setError('タグをそれぞれ1つ以上選択してください')
      return
    }

    setShowConfirm(true)
  }

  // 投稿確定
  const confirmSubmit = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setError('')

    const finalNickname = nickname.trim() || '匿名さん'

    // 次回投稿時にも引き継げるように保存
    localStorage.setItem('guching_nickname', nickname.trim())
    localStorage.setItem('guching_avatar', avatar)

    try {
      await onSubmitPost({
        nickname: finalNickname,
        avatar,
        title: title.trim(),
        content: content.trim(),
        industries: selectedIndustries,
        categories: selectedCategories,
        likes: 0,
      })

      setShowConfirm(false)
    } catch (err) {
      setError('投稿に失敗しました。もう一度お試しください。')
      setShowConfirm(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="create-page">
      <div className="sub-header">
        <button
          type="button"
          className="back-button"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          ＜ もどる
        </button>
        <span className="sub-header-title">愚痴を投稿する</span>
        <span style={{ width: 60 }} />
      </div>

      <div className="detail-card">
        <form onSubmit={handleSubmit}>
          {/* アイコン＆ニックネーム設定 */}
          <label>アイコンを選ぶ</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {AVATAR_OPTIONS.map((item) => {
              const isSelected = avatar === item.icon
              return (
                <button
                  type="button"
                  key={item.icon}
                  onClick={() => setAvatar(item.icon)}
                  title={item.label}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: isSelected ? '2px solid #4A90E2' : '1px solid #DCEBFF',
                    background: isSelected ? '#EBF5FF' : '#F7FAFF',
                    fontSize: 22,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {item.icon}
                </button>
              )
            })}
          </div>

          <label htmlFor="post-nickname">ニックネーム（任意・未入力なら「匿名さん」）</label>
          <input
            id="post-nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="例）深夜のコンビニ店員 / 限界カフェバイト"
            maxLength={15}
          />

          <label htmlFor="post-title">タイトル</label>
          <input
            id="post-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例）閉店間際に団体のお客さん…"
            maxLength={40}
          />
          <p className="char-count">{title.length} / 40文字</p>

          <label htmlFor="post-content">本文</label>
          <textarea
            id="post-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="今日あった出来事を書いてみよう…"
            rows={5}
            maxLength={200}
          />
          <p className="char-count">{content.length} / 200文字</p>

          <label>業種タグ（複数選択可）</label>
          <div className="chip-group">
            {INDUSTRY_TAGS.map((tag) => (
              <button
                type="button"
                key={tag}
                aria-pressed={selectedIndustries.includes(tag)}
                className={`chip ${
                  selectedIndustries.includes(tag)
                    ? 'chip-blue-active'
                    : ''
                }`}
                onClick={() =>
                  toggleTag(tag, selectedIndustries, setSelectedIndustries)
                }
              >
                {selectedIndustries.includes(tag) ? '✓ ' : ''}
                {tag}
              </button>
            ))}
          </div>

          <label>愚痴の種類（複数選択可）</label>
          <div className="chip-group">
            {CATEGORY_TAGS.map((tag) => (
              <button
                type="button"
                key={tag}
                aria-pressed={selectedCategories.includes(tag)}
                className={`chip ${
                  selectedCategories.includes(tag)
                    ? 'chip-pink-active'
                    : ''
                }`}
                onClick={() =>
                  toggleTag(tag, selectedCategories, setSelectedCategories)
                }
              >
                {selectedCategories.includes(tag) ? '✓ ' : ''}
                {tag}
              </button>
            ))}
          </div>

          <p className="warning">
            🔒 店舗名・氏名・連絡先など、
            個人を特定できる情報は書かないでください。
          </p>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button
            type="submit"
            className="submit-button"
            disabled={isSubmitting}
          >
            投稿内容を確認する
          </button>
        </form>
      </div>

      {/* 投稿前の確認画面 */}
      {showConfirm && (
        <div className="confirm-overlay">
          <div
            className="confirm-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <h3 id="confirm-title">この内容で投稿しますか？</h3>

            <p>
              <strong>投稿者：</strong>
              {avatar} {nickname.trim() || '匿名さん'}
            </p>
            <p><strong>タイトル：</strong>{title.trim()}</p>
            <p><strong>本文：</strong>{content.trim()}</p>
            <p>
              <strong>業種：</strong>
              {selectedIndustries.join('、')}
            </p>
            <p>
              <strong>種類：</strong>
              {selectedCategories.join('、')}
            </p>

            <div className="confirm-actions">
              <button
                type="button"
                className="edit-button"
                onClick={() => setShowConfirm(false)}
                disabled={isSubmitting}
              >
                ✏️ 修正する
              </button>

              <button
                type="button"
                className="submit-button"
                onClick={confirmSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? '投稿中...' : '投稿する'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}