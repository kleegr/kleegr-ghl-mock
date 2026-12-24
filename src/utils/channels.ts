import { Facebook, Globe, Instagram, Mail, MessageCircle, MessageSquare, Phone, Send } from 'lucide-react';
import type { ElementType } from 'react';
import type { Channel } from '@/types';

/** Name, sign and color of each way to write. */
export const CHANNEL_META: Record<Channel, { label: string; Icon: ElementType; badge: string }> = {
  sms: { label: 'SMS', Icon: MessageSquare, badge: 'bg-brand-soft text-brand-link' },
  email: { label: 'Email', Icon: Mail, badge: 'bg-surface-sunken text-ink-gray' },
  webchat: { label: 'Live Chat', Icon: Globe, badge: 'bg-[#e7f7ef] text-good' },
  facebook: { label: 'Facebook', Icon: Facebook, badge: 'bg-brand-soft text-brand-link' },
  instagram: { label: 'Instagram', Icon: Instagram, badge: 'bg-[#fdeaf3] text-[#c13584]' },
  whatsapp: { label: 'WhatsApp', Icon: MessageCircle, badge: 'bg-[#dcf8e8] text-[#1faf55]' },
  telegram: { label: 'Telegram', Icon: Send, badge: 'bg-brand-soft text-[#229ed9]' },
  call: { label: 'Call', Icon: Phone, badge: 'bg-[#ede9fe] text-[#7c3aed]' },
};
