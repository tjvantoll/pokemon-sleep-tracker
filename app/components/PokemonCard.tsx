import Image from 'next/image';
import { useState } from 'react';
import type { Pokemon, SleepStyle, SleepType } from '../lib/catalog';

export function PokemonIdentity({ pokemon }: { pokemon: Pokemon }) {
  const [failed, setFailed] = useState(false);
  const icon = pokemon.icon ?? pokemon.iconSource;
  return <div className={`pokemon-identity type-${pokemon.type.toLowerCase()}`}>
    {icon && !failed ? <Image src={icon} onError={() => setFailed(true)} alt="" width={44} height={44} unoptimized className="pokemon-icon" /> : <span className="pokemon-placeholder" aria-hidden="true">{pokemon.name.slice(0, 2)}</span>}
    <div className="pokemon-name"><strong>{pokemon.name}</strong><small>{pokemon.type}</small></div>
  </div>;
}
export function SleepBadge({ type }: { type: SleepType }) {
  return <span className={`sleep-badge ${type.toLowerCase()}`}>{type}</span>;
}
const rankIcons: Record<string, string> = {
  Basic: '/rank-icons/poke-ball.png',
  Great: '/rank-icons/great-ball.png',
  Ultra: '/rank-icons/ultra-ball.png',
  Master: '/rank-icons/master-ball.png',
};
export function RankBadge({ rank }: { rank: string }) {
  const [tier, level] = rank.split(' ');
  return <span className="rank-display">
    {rankIcons[tier] && <Image className="rank-icon" src={rankIcons[tier]} width={30} height={30} alt="" unoptimized />}
    <span className={`rank-badge rank-${tier.toLowerCase()}`}><span className="rank-tier">{tier}</span><span className="rank-level">{level}</span></span>
  </span>;
}
export function StyleStars({ style, showLabel = true }: { style: SleepStyle; showLabel?: boolean }) {
  return <span className="style-stars">{style.stars}<span className="gold-star">★</span>{showLabel && style.label && <span className="style-label"> · {style.label}</span>}</span>;
}
