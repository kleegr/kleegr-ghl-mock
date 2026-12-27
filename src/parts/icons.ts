import {
  AlarmClock, Armchair, Award, Baby, BadgeCheck, Banknote, BedDouble, Book, Box, Boxes, Briefcase, Building2, Bus, Cake, Calculator, Calendar, Camera, Car, BarChart3, CheckSquare, ClipboardList, Clock, Coins, CreditCard,
  Droplet, Factory, FileCheck2, FileText, Flag, Flame, Gem, Gift, GraduationCap, Hammer, Handshake, HardHat, Heart, Home, Key, Landmark, Lightbulb, List, MapPin, MessageSquareWarning, Music, Package, Paintbrush, PartyPopper,
  Phone, Plane, Plug, Receipt, Repeat, Scale, Scissors, Shield, Shirt, ShoppingBag, Sofa, Star, Stethoscope, Tag, Target, Ticket, Trash2, TreePine, Truck, Umbrella, User, UserCheck, Users, Utensils, Wallet, Warehouse, Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import { IdCard } from '@/components/shell/icons';

const ICONS: Record<string, LucideIcon> = {
  list: List, wrench: Wrench, truck: Truck, car: Car, bus: Bus, key: Key, box: Box, boxes: Boxes, package: Package, file: FileText, permit: FileCheck2, card: IdCard, shield: Shield, home: Home, building: Building2, bed: BedDouble, sofa: Sofa, chair: Armchair,
  user: User, users: Users, worker: HardHat, usercheck: UserCheck, badge: BadgeCheck, award: Award, school: GraduationCap, book: Book, baby: Baby, plane: Plane, food: Utensils, cake: Cake, party: PartyPopper, gift: Gift, shirt: Shirt, scissors: Scissors,
  gem: Gem, bag: ShoppingBag, trash: Trash2, tree: TreePine, drop: Droplet, flame: Flame, zap: Zap, plug: Plug, light: Lightbulb, paint: Paintbrush, hammer: Hammer, factory: Factory, warehouse: Warehouse, clock: Clock, alarm: AlarmClock, calendar: Calendar,
  receipt: Receipt, wallet: Wallet, coins: Coins, money: Banknote, credit: CreditCard, bank: Landmark, calculator: Calculator, scale: Scale, stethoscope: Stethoscope, heart: Heart, star: Star, flag: Flag, tag: Tag, target: Target, ticket: Ticket, phone: Phone,
  camera: Camera, music: Music, map: MapPin, complaint: MessageSquareWarning, clipboard: ClipboardList, check: CheckSquare, repeat: Repeat, umbrella: Umbrella, handshake: Handshake, briefcase: Briefcase, chart: BarChart3,
};
const GUESS: [RegExp, string][] = [
  [/dumpster|garbage|trash|waste/, 'trash'], [/\b(vans?|trucks?|rides?|deliver|haul|fleet|route)/, 'truck'], [/\bbus/, 'bus'], [/\b(cars?|vehicles?|leases?|drivers?)\b/, 'car'], [/\bkeys?\b|gate|lock ?box/, 'key'], [/permit|inspection|licen[sc]e|certificat|approval/, 'permit'], [/\bcards?\b|badge|\bids?\b|passport/, 'card'],
  [/insur|polic(y|ies)|warrant/, 'shield'], [/apartment|unit|propert|building|site/, 'building'], [/house|home|listing/, 'home'], [/tenant|patient|student|child|member|people|worker|staff|crew|shift/, 'users'], [/helper|aide|sub ?contractor/, 'worker'], [/complain|issue|problem|neighbou?r/, 'complaint'], [/order|shipment|parcel|package/, 'package'],
  [/box|wig|stock|inventory|item/, 'box'], [/material|part|suppl/, 'boxes'], [/warehouse|storage/, 'warehouse'], [/tool|equipment|machine|repair|boiler/, 'wrench'], [/loan|mortgage|bank|escrow/, 'bank'], [/fee|payment|deposit|money|price|commission|tip/, 'money'], [/invoice|bill|receipt/, 'receipt'], [/hour|time|punch/, 'clock'],
  [/date|day|visit|event|schedul|appointment/, 'calendar'], [/party|wedding|hall|simcha/, 'party'], [/menu|food|meal|cater|dish/, 'food'], [/trip|flight|travel/, 'plane'], [/class|course|school|lesson/, 'school'], [/donat|pledge/, 'heart'], [/sample|color|paint|finish/, 'paint'], [/photo|picture/, 'camera'], [/call/, 'phone'],
  [/check ?list|punch ?list|to ?do/, 'check'], [/contract|paper|document|form|change/, 'file'], [/tree|garden|plant|lawn/, 'tree'], [/review|rating/, 'star'], [/goal|target/, 'target'], [/address|location|route|stop/, 'map'],
];
export const iconFor = (words: string) => { const w = words.toLowerCase(); return GUESS.find(([re]) => re.test(w))?.[1] ?? 'list'; };
export const icon = (name?: string): LucideIcon => ICONS[name ?? ''] ?? List;
export const ICON_NAMES = Object.keys(ICONS);
