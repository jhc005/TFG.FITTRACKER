import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EstadoBadge from './EstadoBadge';
import type { EntrenadorResponse } from '../types';

interface Props {
  entrenador: EntrenadorResponse;
  onPress: () => void;
}

function formatFecha(fecha: string): string {
  return new Date(fecha).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(nombre: string): string {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export default function EntrenadorCard({ entrenador, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="mx-4 mb-3 flex-row items-center rounded-2xl bg-neutral-900 p-4 shadow-sm"
      style={{ elevation: 2 }}
    >
      {/* Avatar */}
      {entrenador.fotoUrl ? (
        <Image
          source={{ uri: entrenador.fotoUrl }}
          className="h-14 w-14 rounded-full"
        />
      ) : (
        <View className="h-14 w-14 items-center justify-center rounded-full bg-indigo-100">
          <Text className="text-lg font-bold text-indigo-600">
            {getInitials(entrenador.nombre)}
          </Text>
        </View>
      )}

      {/* Info */}
      <View className="ml-3 flex-1">
        <Text className="text-base font-semibold text-white" numberOfLines={1}>
          {entrenador.nombre}
        </Text>
        <Text className="mt-0.5 text-xs text-gray-400">
          Solicitud: {formatFecha(entrenador.fechaSolicitud)}
        </Text>
        <View className="mt-2">
          <EstadoBadge estado={entrenador.estado} />
        </View>
      </View>

      {/* Arrow */}
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );
}
