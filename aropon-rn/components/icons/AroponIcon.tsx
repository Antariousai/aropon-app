import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

export type IconName =
  | 'home'
  | 'ledger'
  | 'settings'
  | 'bell'
  | 'profile'
  | 'income'
  | 'expense'
  | 'profit'
  | 'cash'
  | 'mobilepay'
  | 'wallet'
  | 'savings'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'garment'
  | 'grocery'
  | 'tag'
  | 'book'
  | 'more'
  | 'backup'
  | 'help'
  | 'staff';

const ICON_MAP: Record<IconName, { name: keyof typeof MaterialCommunityIcons.glyphMap; color: string }> = {
  home: { name: 'home', color: '#ff6b6b' },
  ledger: { name: 'notebook', color: '#16b886' },
  settings: { name: 'cog', color: '#7b8aa3' },
  bell: { name: 'bell', color: '#ffc24b' },
  profile: { name: 'account-circle', color: '#27a7e1' },
  income: { name: 'arrow-down-bold-circle', color: '#16b886' },
  expense: { name: 'arrow-up-bold-circle', color: '#ff5a78' },
  profit: { name: 'chart-line', color: '#16b886' },
  cash: { name: 'cash', color: '#16b886' },
  mobilepay: { name: 'cellphone', color: '#2a3550' },
  wallet: { name: 'wallet', color: '#b07d56' },
  savings: { name: 'piggy-bank', color: '#ffc24b' },
  orders: { name: 'cart', color: '#27a7e1' },
  customers: { name: 'account-group', color: '#ff8a80' },
  inventory: { name: 'package-variant', color: '#d49a5a' },
  garment: { name: 'tshirt-crew', color: '#27a7e1' },
  grocery: { name: 'shopping', color: '#ff8a3d' },
  tag: { name: 'tag', color: '#ff5a78' },
  book: { name: 'book-open-page-variant', color: '#8b5cf6' },
  more: { name: 'dots-horizontal-circle', color: colors.brand },
  backup: { name: 'cloud-upload', color: '#27a7e1' },
  help: { name: 'help-circle', color: '#ffc24b' },
  staff: { name: 'account-multiple', color: '#ff8a80' },
};

interface AroponIconProps {
  name: IconName;
  size?: number;
}

export function AroponIcon({ name, size = 24 }: AroponIconProps) {
  const icon = ICON_MAP[name];
  return <MaterialCommunityIcons name={icon.name} size={size} color={icon.color} />;
}
