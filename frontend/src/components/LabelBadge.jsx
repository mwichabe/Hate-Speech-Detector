export default function LabelBadge({ label }) {
  if (label === 'hate_speech') return <span className="badge-hate">Hate Speech</span>
  if (label === 'offensive') return <span className="badge-offensive">Offensive</span>
  return <span className="badge-neutral">Neutral</span>
}
