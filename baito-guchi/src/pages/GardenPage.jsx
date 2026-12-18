// 「みんなの庭」インタラクティブ育成＆ガチャ進化画面

import { useState } from 'react'

// カテゴリごとの植物と進化ルート（全5段階）
const PLANT_CONFIGS = [
  {
    category: '人間関係',
    name: '人間関係のネモフィラ',
    color: '#7AB8FF',
    bg: '#EBF5FF',
    stages: [
      { icon: '🌱', title: 'めばえの双葉' },
      { icon: '🌿', title: 'すくすく若葉' },
      { icon: '💠', title: '瑠璃色のつぼみ' },
      { icon: '💐', title: '満開のネモフィラ束' },
      { icon: '🌳', title: '癒やしの大樹（MAX）' },
    ],
    tip: '理不尽な一言も、ここでは美しい青い花の栄養になります。',
  },
  {
    category: 'お客さん対応',
    name: '接客のチューリップ',
    color: '#FF9EC4',
    bg: '#FFF0F6',
    stages: [
      { icon: '🌱', title: 'めばえの双葉' },
      { icon: '🌿', title: 'やさしさの葉' },
      { icon: '🌷', title: 'ほほえみチューリップ' },
      { icon: '🌺', title: '情熱のハイビスカス' },
      { icon: '🌸', title: '奇跡の満開さくら（MAX）' },
    ],
    tip: '笑顔の裏の疲れをみんなで分け合って咲く花です。',
  },
  {
    category: '業務量',
    name: 'ワンオペの四つ葉',
    color: '#6CC4A1',
    bg: '#E8F8F0',
    stages: [
      { icon: '🌱', title: 'めばえの双葉' },
      { icon: '🌿', title: 'がんばり若葉' },
      { icon: '☘️', title: '三つ葉のクローバー' },
      { icon: '🍀', title: '幸運の四つ葉' },
      { icon: '🌲', title: '不屈のもみの木（MAX）' },
    ],
    tip: '忙しいシフトを乗り切った数だけ、幸運の葉が増えます。',
  },
  {
    category: 'その他',
    name: 'モヤモヤのひまわり',
    color: '#F5B041',
    bg: '#FFF9EB',
    stages: [
      { icon: '🌱', title: 'めばえの双葉' },
      { icon: '🌿', title: 'おひさま若葉' },
      { icon: '🌼', title: 'ちいさなマーガレット' },
      { icon: '🌻', title: '大輪のひまわり' },
      { icon: '🌞', title: '太陽の精霊（MAX）' },
    ],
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

// 1回の進化に必要な水やり回数
const DROPS_PER_EVOLUTION = 3

export default function GardenPage({ totalWaterPt, posts = [], onOpenCreate }) {
  // アニメーション状態: 'idle' | 'watering' | 'charging' | 'evolved'
  const [animPhase, setAnimPhase] = useState('idle')
  // カテゴリごとの手動水やり回数
  const [manualDropsMap, setManualDropsMap] = useState({
    人間関係: 0,
    お客さん対応: 0,
    業務量: 0,
    その他: 0,
  })
  const [bubbleText, setBubbleText] = useState('ジョウロで水をあげて育てよう！🚿')
  const [selectedCategory, setSelectedCategory] = useState('人間関係')
  const [fortuneMessage, setFortuneMessage] = useState(null)

  // カテゴリごとの実際の投稿数・共感数 ＋ 手動水やりから成長段階を計算
  const plantsData = PLANT_CONFIGS.map((cfg) => {
    const matchedPosts = posts.filter((p) => (p.categories || []).includes(cfg.category))
    const categoryLikes = matchedPosts.reduce((sum, p) => sum + (p.likes || 0), 0)
    const manualDrops = manualDropsMap[cfg.category] || 0

    // 投稿・共感ポイント + 手動水やりボーナス（1回で50pt相当）
    const pt = matchedPosts.length * 50 + categoryLikes * 10 + manualDrops * 50
    const level = Math.min(5, Math.floor(pt / 150) + 1)
    const stageInfo = cfg.stages[level - 1]
    const progress =
      level >= 5 ? 100 : Math.min(100, Math.round(((pt % 150) / 150) * 100))

    // 次の進化（ガチャ発動）までの残り水やり回数
    const dropsInCycle = manualDrops % DROPS_PER_EVOLUTION
    const dropsUntilNext = DROPS_PER_EVOLUTION - dropsInCycle

    return {
      ...cfg,
      postCount: matchedPosts.length,
      likeCount: categoryLikes,
      manualDrops,
      dropsUntilNext,
      pt,
      level,
      progress,
      icon: stageInfo.icon,
      stageTitle: stageInfo.title,
    }
  })

  const activePlant =
    plantsData.find((p) => p.category === selectedCategory) || plantsData[0]

  const totalManualDrops = Object.values(manualDropsMap).reduce((a, b) => a + b, 0)
  const displayTotalPt = totalWaterPt + totalManualDrops * 10
  const gardenLevel = Math.floor(displayTotalPt / 300) + 1
  const gardenProgress = Math.min(
    100,
    Math.round(((displayTotalPt % 300) / 300) * 100)
  )

  // ジョウロ水やり＆ガチャ進化演出
  const handleWaterPlant = () => {
    // 演出中の連打ガード
    if (animPhase !== 'idle') return

    const currentDrops = manualDropsMap[selectedCategory] || 0
    const nextDrops = currentDrops + 1
    const willEvolve = nextDrops % DROPS_PER_EVOLUTION === 0

    // 1. まずジョウロで水をかけるモーション
    setAnimPhase('watering')
    setBubbleText('ジョボジョボ…お水を吸収中！💧')

    if (willEvolve) {
      // 2. 水やりのあと「何か起きそう！！」の溜め演出へ
      setTimeout(() => {
        setAnimPhase('charging')
        setBubbleText('！？ 植物の様子がおかしい…！！✨')
      }, 1050)

      // 3. 溜めのあとに進化（別植物へ変身）！
      setTimeout(() => {
        setManualDropsMap((prev) => ({
          ...prev,
          [selectedCategory]: nextDrops,
        }))
        setAnimPhase('evolved')

        const newPt =
          activePlant.postCount * 50 +
          activePlant.likeCount * 10 +
          nextDrops * 50
        const newLevel = Math.min(5, Math.floor(newPt / 150) + 1)
        const newStage = activePlant.stages[newLevel - 1]

        setBubbleText(
          `🎉 やったー！「${newStage.title}（${newStage.icon}）」に育ったよ！`
        )
      }, 2350)

      // 4. 通常状態に戻る
      setTimeout(() => {
        setAnimPhase('idle')
      }, 3300)
    } else {
      // 通常の成長ステップ
      setTimeout(() => {
        setManualDropsMap((prev) => ({
          ...prev,
          [selectedCategory]: nextDrops,
        }))
        const randomMsg =
          HEALING_MESSAGES[Math.floor(Math.random() * HEALING_MESSAGES.length)]
        setBubbleText(randomMsg)
        setAnimPhase('idle')
      }, 1250)
    }
  }

  // 今日のひとことおみくじ
  const handleDrawFortune = () => {
    const randomMsg =
      HEALING_MESSAGES[Math.floor(Math.random() * HEALING_MESSAGES.length)]
    setFortuneMessage(randomMsg)
  }

  return (
    <div className="garden-page">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2 className="page-title" style={{ margin: 0 }}>
          🌱 みんなの庭
        </h2>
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

      {/* インタラクティブ水やり＆ガチャ進化ステージ */}
      <div
        className="detail-card"
        style={{
          textAlign: 'center',
          background:
            animPhase === 'charging'
              ? 'linear-gradient(180deg, #FFFDF0 0%, #FFF0F6 65%, #FFECC7 100%)'
              : 'linear-gradient(180deg, #FFFFFF 0%, #EBF7FF 65%, #D6F5E3 100%)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'background 0.4s ease',
        }}
      >
        {/* 現在の植物ステージ名バッジ */}
        <div
          style={{
            display: 'inline-block',
            background: 'white',
            color: '#4A90E2',
            fontWeight: 'bold',
            fontSize: 12,
            padding: '4px 12px',
            borderRadius: 20,
            border: '1px solid #DCEBFF',
          }}
        >
          育成中：{activePlant.stageTitle}（Lv.{activePlant.level}）
        </div>

        {/* 吹き出しメッセージ */}
        <div
          style={{
            background: 'white',
            border: '1px solid #DCEBFF',
            borderRadius: 18,
            padding: '10px 16px',
            margin: '10px auto 4px',
            maxWidth: 340,
            fontSize: 13,
            fontWeight: 'bold',
            color: '#2E3A59',
            boxShadow: '0 4px 10px rgba(122, 184, 255, 0.15)',
          }}
        >
          {bubbleText}
        </div>

        {/* 映像アニメーションステージ */}
        <div className="garden-stage-box">
          {/* ガチャ前兆バナー */}
          {animPhase === 'charging' && (
            <div className="gacha-alert-banner">
              ⚡ 何か起きそう…！！ ⚡
            </div>
          )}

          {/* ジョウロ＆水滴エフェクト */}
          {animPhase === 'watering' && (
            <>
              <div className="watering-can">🚿</div>
              <div className="water-drops-layer">
                <span className="drop-particle drop-1">💧</span>
                <span className="drop-particle drop-2">✨</span>
                <span className="drop-particle drop-3">💧</span>
                <span className="drop-particle drop-4">💧</span>
              </div>
            </>
          )}

          {/* 進化完了キラキラエフェクト */}
          {animPhase === 'evolved' && (
            <div className="sparkle-burst">✨🌸🎊✨</div>
          )}

          {/* 植物本体 */}
          <div
            onClick={handleWaterPlant}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleWaterPlant()}
            className={`plant-actor ${
              animPhase === 'watering'
                ? 'is-watered'
                : animPhase === 'charging'
                  ? 'is-charging'
                  : animPhase === 'evolved'
                    ? 'is-evolved'
                    : ''
            }`}
            title="タップしてジョウロで水やり！"
          >
            🪴{activePlant.icon}
          </div>
        </div>

        {/* 水やりアクションボタン */}
        <div>
          <button
            type="button"
            onClick={handleWaterPlant}
            disabled={animPhase !== 'idle'}
            style={{
              border: 'none',
              background:
                animPhase !== 'idle'
                  ? '#CBD5E1'
                  : 'linear-gradient(90deg, #6CC4A1 0%, #7AB8FF 100%)',
              color: 'white',
              fontWeight: 'bold',
              padding: '11px 24px',
              borderRadius: 24,
              fontSize: 14,
              boxShadow: '0 4px 12px rgba(108, 196, 161, 0.35)',
              marginBottom: 8,
            }}
          >
            {animPhase === 'watering'
              ? '🚿 水やり中…'
              : animPhase === 'charging'
                ? '✨ ドキドキ…！'
                : `🚿 ジョウロで水をあげる（あと${activePlant.dropsUntilNext}回で変化！）`}
          </button>
        </div>

        {/* 全体の水分ゲージ */}
        <div style={{ maxWidth: 360, margin: '10px auto 0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 13,
              fontWeight: 'bold',
              marginBottom: 6,
            }}
          >
            <span>💧 みんなの水：{displayTotalPt} pt</span>
            <span style={{ color: '#4A90E2' }}>
              次のLvまで {300 - (displayTotalPt % 300)} pt
            </span>
          </div>
          <div className="progress-bar" style={{ height: 10 }}>
            <div
              className="progress-fill"
              style={{ width: `${gardenProgress}%`, transition: 'width 0.4s ease' }}
            />
          </div>
        </div>

        <p className="garden-sub" style={{ marginTop: 10 }}>
          3回水をあげるごとにガチャ演出で植物が進化！投稿・共感でも育ちます
        </p>
      </div>

      {/* カテゴリ別植物カード（タップで切り替え） */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <h3 style={{ fontSize: 16, margin: 0 }}>
          🪴 育てる植物を選ぶ（タップで切り替え）
        </h3>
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
                if (animPhase !== 'idle') return
                setSelectedCategory(p.category)
                setBubbleText(`「${p.stageTitle}」にジョウロを向けたよ🚿`)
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
              <div style={{ fontWeight: 'bold', fontSize: 13, marginTop: 6 }}>
                {p.category}
              </div>
              <div
                style={{
                  color: '#4A90E2',
                  fontSize: 12,
                  fontWeight: 'bold',
                  margin: '2px 0 6px',
                }}
              >
                Lv.{p.level}（{p.stageTitle}）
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