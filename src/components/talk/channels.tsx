import { Facebook, Globe, Instagram, Mail, MessageCircle, MessageCircleMore, Phone, Send, type LucideIcon } from 'lucide-react';
import type { Channel } from '@/types';
import { Avatar } from '@/components/ui/primitives';
import { cx } from '@/utils';

export const CHANNEL: Record<Channel, { label: string; icon: LucideIcon; color: string }> = {
  sms: { label: 'SMS', icon: MessageCircleMore, color: '#155eef' },
  email: { label: 'Email', icon: Mail, color: '#667085' },
  whatsapp: { label: 'WhatsApp', icon: MessageCircle, color: '#16a34a' },
  webchat: { label: 'Live Chat', icon: Globe, color: '#0e7090' },
  facebook: { label: 'Facebook', icon: Facebook, color: '#1877f2' },
  instagram: { label: 'Instagram', icon: Instagram, color: '#d6249f' },
  telegram: { label: 'Telegram', icon: Send, color: '#229ed9' },
  call: { label: 'Call', icon: Phone, color: '#475467' },
};

/** Round initials with the small sign of the channel at the corner. */
export function Face({ name, channel, size = 32 }: { name: string; channel?: Channel; size?: 24 | 32 }) {
  const c = channel ? CHANNEL[channel] : undefined;
  return (
    <span className="relative shrink-0 self-start leading-none">
      <Avatar name={name} size={size === 24 ? 'xs' : 'sm'} />
      {c && (
        <span title={c.label} className={cx('absolute grid place-items-center rounded-full bg-surface', size === 24 ? '-bottom-1.5 -right-1.5 h-4 w-4' : '-bottom-1 -right-1.5 h-[18px] w-[18px]')} style={{ color: c.color }}>
          <c.icon size={size === 24 ? 12 : 13} strokeWidth={2} />
        </span>
      )}
    </span>
  );
}

/** "04:52 PM", as the real one writes it. */
export const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const dayYear = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
/** (845) 555-0142 */
export const phoneWords = (p: string) => {
  const d = p.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
};
