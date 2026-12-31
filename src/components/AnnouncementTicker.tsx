import { useEffect, useState } from 'react';
import { Megaphone, Pause, Play } from 'lucide-react';

type Props = { items: { id: string; body: string }[]; label: string; pauseLabel: string; playLabel: string };

/** Site-wide announcements across the top. Rotates only when there are several, and never for reduced-motion visitors. */
export function AnnouncementTicker({ items, label, pauseLabel, playLabel }: Props) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  useEffect(() => {
    if (!playing || items.length < 2) return;
    const id = window.setInterval(() => setIndex(i => (i + 1) % items.length), 6000);
    return () => window.clearInterval(id);
  }, [playing, items.length]);
  const current = items[index % Math.max(items.length, 1)];
  if (!current) return null;
  return <section className="ticker" aria-label={label} data-testid="ticker">
    <span className="ticker-label"><Megaphone size={14} />{label}</span>
    <p key={current.id} className={playing ? 'ticker-text is-moving' : 'ticker-text'}>{current.body}</p>
    {items.length > 1 && <button type="button" aria-label={playing ? pauseLabel : playLabel} onClick={() => setPlaying(p => !p)}>{playing ? <Pause size={13} /> : <Play size={13} />}</button>}
  </section>;
}
