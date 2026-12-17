import { Icon } from './Icons'

// Small flame chip. Grey when the streak is 0.
export default function Streak({ value, label }) {
  return (
    <span className={value > 0 ? 'chip chip-ember num' : 'chip num'} title={`${value}-day streak`}>
      <Icon name="fire" size={12} strokeWidth={2} />
      {value}{label ? ` ${label}` : ''}
    </span>
  )
}
