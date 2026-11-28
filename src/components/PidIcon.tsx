import {
  Activity,
  BatteryCharging,
  Flame,
  Fuel,
  Gauge,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import type { PidSensor } from '../types/obd';

interface PidIconProps {
  icon: PidSensor['icon'];
  className?: string;
}

export function PidIcon({ icon, className = 'w-[18px] h-[18px]' }: PidIconProps) {
  switch (icon) {
    case 'speed':
      return <Gauge className={className} aria-hidden="true" />;
    case 'thermostat':
      return <Thermometer className={className} aria-hidden="true" />;
    case 'monitoring':
      return <Activity className={className} aria-hidden="true" />;
    case 'fuel':
      return <Fuel className={className} aria-hidden="true" />;
    case 'air':
      return <Wind className={className} aria-hidden="true" />;
    case 'battery':
      return <BatteryCharging className={className} aria-hidden="true" />;
    case 'lambda':
      return <Flame className={className} aria-hidden="true" />;
    case 'timing':
      return <Zap className={className} aria-hidden="true" />;
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
}
