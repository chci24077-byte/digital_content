// 「みんなの庭」インタラクティブ育成画面

import { useState } from 'react'

// カテゴリごとの植物設定
const PLANT_CONFIGS = [
  {
    category: '人間関係',
    name: '人間関係のネモフィラ',
    color: '#7AB8FF',
    bg: '#EBF5FF',
    stages: ['🌱', '🌿', '💠', '💐', '🌳'],
    tip: '理不尽な一言も、ここでは美しい青い花の栄養になります。',
  },
  {
    category: 'お客さん対応',
    name: '接客のチューリップ',
    color: '#FF9EC4',
    bg: '#FFF0F6',
    stages: ['🌱', '🌿', '🌷', '🌺', '🌸'],
    tip: '笑顔の裏の疲れをみんなで分け合って咲く花です。',
  },
  {
    category: '業務量',
    name: 'ワンオペの四つ葉',
    color: '#6CC4A1',
    bg: '#E8F8F0',
    stages: ['🌱', '🌿', '☘️', '🍀', '🌲'],
    tip: '忙しいシフトを乗り切った数だけ、幸運の葉が増えます。',
  },
  {
    category: 'その他',
    name: 'モヤモヤのひまわり',
    color: '#F5B041',
    bg: '#FFF9EB',
    stages: ['🌱', '🌿', '🌼', '🌻', '🌞'],
    tip: '言葉にできない小さなモヤモヤも、太陽に向かって育ちます。',
  },
]

const HEALING_MESSAGES = [
  '今日もシフトお疲れさま！あなたは十分がんばってるよ💧✨',
  '理不尽なことは全部ここに置いていこう。庭の栄養になるからね🌱',
  '全国のバイト仲間が「わかるよ！」ってうなずいてるよ🤝',
  '無理しすぎないでね。今日の帰りは好きなもの食べよう🍰',
  'あなたの愚痴が、誰かの「私だけじゃなかった」を救ってるよ🌷',
  '深呼吸して、肩の力を抜こう〜！おつかれさま🍵',
]

export default function GardenPage({ totalWaterPt, posts = [], onOpenCreate }) {
  // 水やりアニメーション＆メッセージ状態
  const [isWatering, setIsWatering] = useState(false)
  const [bonusDrops, setBonusDrops] = useState(0)
  const [bubbleText, setBubbleText] = useState('タップして水をあげてね！💧')
  const [selectedCategory, setSelectedCategory] = useState('人間関係')
  const [fortuneMessage, setFortuneMessage] = useState(null)

  // カテゴリごとの実際の投稿数・共感数からレベルを計算
  const plantsData = PLANT_CONFIGS.map((cfg) => {
    const matchedPosts = posts.filter((p) => (p.categories || []).includes(cfg.category))
    const categoryLikes = matchedPosts.reduce((sum, p) => sum + (p.likes || 0), 0)
    const pt = matchedPosts.length * 50 + categoryLikes * 10
    const level = Math.min(5, Math.floor(pt / 150) + 1)
    const nextLevelPt = level * 150
    const progress = level >= 5 ? 100 : Math.min(100, Math.round(((pt % 150) / 150) * 100))

    return {
      ...cfg,
      postCount: matchedPosts.length,
      likeCount: categoryLikes,
      pt,
      level,
      nextLevelPt,
      progress,
      icon: cfg.stages[level - 1],
    }
  })

  const activePlant =
    plantsData.find((p) => p.category === selectedCategory) || plantsData[0]

  // 庭全体の総合レベル
  const displayTotalPt = totalWaterPt + bonusDrops
  const gardenLevel = Math.floor(displayTotalPt / 300) + 1
  const gardenProgress = Math.min(100, Math.round(((displayTotalPt % 300) / 300) * 100))

  // 水やりボタン／植物タップ時のアクション
  const handleWaterPlant = () => {
    setIsWatering(true)
    setBonusDrops((prev) => prev + 1)
    const randomMsg =
      HEALING_MESSAGES[Math.floor(Math.random() * HEALING_MESSAGES.length)]
    setBubbleText(randomMsg)

    setTimeout(() => {
      setIsWatering(false)
    }, 550)
  }

  // 今日のひとことおみくじ
  const handleDrawFortune = () => {
    const randomMsg =
      HEALING_MESSAGES[Math.floor(Math.random() * HEALING_MESSAGES.length)]
    setFortuneMessage(randomMsg)
  }

  return (
    <div className="garden-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="page-title" style={{ margin: 0 }}>🌱 みんなの庭</h2>
        <span
          style={{
            background: '#E8F4FF',
            color: '#4A90E2',
            fontWeight: 'bold',
            fontSize: 12,
            padding: '5px 12px',
            borderRadius: 20,
          }}
        >
          ガーデン Lv.{gardenLevel}
        </span>
      </div>

      {/* インタラクティブ水やりステージ */}
      <div
        className="detail-card"
        style={{
          textAlign: 'center',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #EBF7FF 65%, #D6F5E3 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <p style={{ color: '#4A90E2', fontWeight: 'bold', margin: 0, fontSize: 14 }}>
          みんなの水（愚痴＆共感）で植物が育っています
        </p>

        {/* 吹き出しメッセージ */}
        <div
          style={{
            background: 'white',
            border: '1px solid #DCEBFF',
            borderRadius: 18,
            padding: '10px 16px',
            margin: '14px auto 8px',
            maxWidth: 340,
            fontSize: 13,
            fontWeight: 'bold',
            color: '#2E3A59',
            boxShadow: '0 4px 10px rgba(122, 184, 255, 0.15)',
            transition: 'all 0.2s ease',
          }}
        >
          {bubbleText}
        </div>

        {/* タップできる植物キャラクター */}
        <div
          onClick={handleWaterPlant}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleWaterPlant()}
          style={{
            fontSize: 72,
            margin: '12px 0',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'inline-block',
            transform: isWatering ? 'scale(1.22) rotate(-6deg)' : 'scale(1)',
            transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
          title="タップして水やり！"
        >
          {isWatering ? `💦${activePlant.icon}✨` : `🪴${activePlant.icon}`}
        </div>

        <div>
          <button
            type="button"
            onClick={handleWaterPlant}
            style={{
              border: 'none',
              background: 'linear-gradient(90deg, #6CC4A1 0%, #7AB8FF 100%)',
              color: 'white',
              fontWeight: 'bold',
              padding: '10px 24px',
              borderRadius: 24,
              fontSize: 14,
              boxShadow: '0 4px 12px rgba(108, 196, 161, 0.35)',
              marginBottom: 14,
            }}
          >
            🚿 水やりをして応援する（+1滴）
          </button>
        </div>

        {/* 全体の水分ゲージ */}
        <div style={{ maxWidth: 360, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 'bold', marginBottom: 6 }}>
            <span>💧 みんなの水：{displayTotalPt} pt</span>
            <span style={{ color: '#4A90E2' }}>次のLvまで {300 - (displayTotalPt % 300)} pt</span>
          </div>
          <div className="progress-bar" style={{ height: 10 }}>
            <div
              className="progress-fill"
              style={{ width: `${gardenProgress}%`, transition: 'width 0.4s ease' }}
            />
          </div>
        </div>

        <p className="garden-sub" style={{ marginTop: 10 }}>
          愚痴を投稿（+50pt）したり「共感」を押す（+10pt）とさらに大きく育ちます
        </p>
      </div>

      {/* カテゴリ別植物カード（タップで選択・観察） */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ fontSize: 16, margin: 0 }}>🪴 カテゴリ別の植物（タップで観察）</h3>
        <span style={{ fontSize: 12, color: '#6E7A94' }}>全4種</span>
      </div>

      <div className="plant-grid" style={{ marginBottom: 16 }}>
        {plantsData.map((p) => {
          const isSelected = p.category === selectedCategory
          return (
            <div
              key={p.category}
              className="plant-card"
              onClick={() => {
                setSelectedCategory(p.category)
                setBubbleText(`「${p.name}」を見守っています…🌱`)
              }}
              style={{
                cursor: 'pointer',
                border: isSelected ? `2px solid ${p.color}` : '1px solid #E3EFFC',
                background: isSelected ? p.bg : 'white',
                transform: isSelected ? 'translateY(-2px)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ fontSize: 36 }}>{p.icon}</div>
              <div style={{ fontWeight: 'bold', fontSize: 13, marginTop: 6 }}>{p.category}</div>
              <div style={{ color: '#4A90E2', fontSize: 12, fontWeight: 'bold', margin: '2px 0 6px' }}>
                Lv.{p.level}（{p.pt} pt）
              </div>
              <div className="progress-bar" style={{ height: 6 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${p.progress}%`, background: p.color }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* 選択中の植物の詳細観察パネル */}
      <div
        className="detail-card"
        style={{
          padding: 18,
          background: activePlant.bg,
          borderColor: activePlant.color,
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 40 }}>{activePlant.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', fontSize: 15 }}>
              {activePlant.name}（Lv.{activePlant.level}）
            </div>
            <div style={{ fontSize: 12, color: '#525E75', marginTop: 2 }}>
              集まった愚痴 {activePlant.postCount}件 ・ 共感 {activePlant.likeCount}回
            </div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: '#2E3A59', margin: '12px 0', lineHeight: 1.6 }}>
          {activePlant.tip}
        </p>
        {onOpenCreate && (
          <button
            type="button"
            onClick={onOpenCreate}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: 14,
              border: 'none',
              background: 'white',
              color: '#4A90E2',
              fontWeight: 'bold',
              fontSize: 13,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          >
            ✍️ 「{activePlant.category}」の愚痴を投稿して水をあげる（+50pt）
          </button>
        )}
      </div>

      {/* 今日のねぎらいカード（ミニインタラクション） */}
      <div className="detail-card" style={{ padding: 18, textAlign: 'center' }}>
        <div style={{ fontWeight: 'bold', fontSize: 14, marginBottom: 8 }}>
          ✨ バイト終わりのひとこと処方箋
        </div>
        {fortuneMessage ? (
          <div
            style={{
              background: '#FFF9EB',
              border: '1px solid #FFECC7',
              borderRadius: 14,
              padding: 14,
              fontSize: 13,
              fontWeight: 'bold',
              color: '#9C6B19',
              marginBottom: 10,
            }}
          >
            {fortuneMessage}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: '#6E7A94', margin: '0 0 10px' }}>
            ボタンを押すと、今のあなたへの応援メッセージが届きます
          </p>
        )}
        <button
          type="button"
          onClick={handleDrawFortune}
          style={{
            border: '1px solid #DCEBFF',
            background: '#F7FAFF',
            color: '#4A90E2',
            fontWeight: 'bold',
            padding: '8px 18px',
            borderRadius: 20,
            fontSize: 13,
          }}
        >
          {fortuneMessage ? '🔄 別のメッセージを引く' : '💌 メッセージを受け取る'}
        </button>
      </div>
    </div>
  )
}