import { SvgXml } from 'react-native-svg';
import { ICON_SVG, type IconName } from './aroponIconData';

export type { IconName };

interface AroponIconProps {
  name: IconName;
  size?: number;
}

export function AroponIcon({ name, size = 28 }: AroponIconProps) {
  return <SvgXml xml={ICON_SVG[name]} width={size} height={size} />;
}
