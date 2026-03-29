import { View, Text } from 'react-native';
import type { EstadoEntrenador } from '../types';

interface Props {
  estado: EstadoEntrenador;
}

const config: Record<EstadoEntrenador, { label: string; bg: string; text: string }> = {
  pendiente: {
    label: 'Pendiente',
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
  },
  activo: {
    label: 'Activo',
    bg: 'bg-green-100',
    text: 'text-green-700',
  },
  rechazado: {
    label: 'Rechazado',
    bg: 'bg-red-100',
    text: 'text-red-700',
  },
};

export default function EstadoBadge({ estado }: Props) {
  const { label, bg, text } = config[estado] ?? config.pendiente;

  return (
    <View className={`rounded-full px-3 py-1 ${bg}`}>
      <Text className={`text-xs font-semibold ${text}`}>{label}</Text>
    </View>
  );
}
