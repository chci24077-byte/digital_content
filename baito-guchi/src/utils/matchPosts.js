/**
 * Supabaseの created_at（またはモックの time）を「〇分前」などの表示に変換
 */
export function formatPostTime(post) {
  if (!post) return ''
  if (post.time && !post.created_at) return post.time
  if (!post.created_at) return 'たった今'

  const created = new Date(post.created_at)
  const now = new Date()
  const diffSec = Math.floor((now - created) / 1000)

  if (diffSec < 60) return 'たった今'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}分前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}時間前`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay}日前`

  return `${created.getMonth() + 1}/${created.getDate()}`
}

/**
 * 閲覧中の投稿（targetPost）とタグが共通する投稿を抽出し、マッチ度順に並べる
 */
export function getRelatedPosts(targetPost, allPosts) {
  if (!targetPost) return []

  const targetIndustries = targetPost.industries || []
  const targetCategories = targetPost.categories || []
  const targetTags = [...targetIndustries, ...targetCategories]

  return allPosts
    // 自分自身の投稿は除外
    .filter((post) => post.id !== targetPost.id)
    .map((post) => {
      const postIndustries = post.industries || []
      const postCategories = post.categories || []
      const postTags = [...postIndustries, ...postCategories]

      // 業種・カテゴリそれぞれの一致タグを抽出
      const matchedIndustries = targetIndustries.filter((t) => postIndustries.includes(t))
      const matchedCategories = targetCategories.filter((t) => postCategories.includes(t))
      const matchedTags = [...matchedIndustries, ...matchedCategories]

      // マッチ度（％）を計算（最大100%）
      const matchRate =
        targetTags.length > 0
          ? Math.round((matchedTags.length / targetTags.length) * 100)
          : 0

      // 業種とカテゴリの両方が1つ以上一致していれば「ダブル一致」判定
      const isDoubleMatch = matchedIndustries.length > 0 && matchedCategories.length > 0

      // スコア計算（ダブル一致にはボーナス点を加算して優先表示）
      const score = matchedTags.length * 10 + (isDoubleMatch ? 5 : 0)

      return {
        ...post,
        matchedTags,
        matchCount: matchedTags.length,
        matchRate,
        isDoubleMatch,
        score,
        displayTime: formatPostTime(post),
      }
    })
    // 1つ以上タグが一致するものだけ残す
    .filter((post) => post.matchCount > 0)
    // スコア順 → 共感数順でソート
    .sort((a, b) => b.score - a.score || b.likes - a.likes)
}