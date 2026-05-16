import { useState } from 'react';
import { View, Text, Image } from 'react-native';

interface AvatarProps {
  /** URL remota de la foto de perfil. */
  readonly fotoUrl?: string | null;
  /** Nombre, para calcular las iniciales del fallback. */
  readonly nombre?: string | null;
  /** Diámetro en píxeles. */
  readonly size?: number;
}

function iniciales(nombre?: string | null): string {
  if (!nombre) return '?';
  return (
    nombre.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?'
  );
}

/**
 * Avatar circular: muestra la foto si hay `fotoUrl`; si no existe o falla
 * la carga, cae a un círculo con las iniciales del nombre (mismo aspecto
 * que los avatares previos: bg-indigo-100 / text-indigo-600).
 */
export function Avatar({ fotoUrl, nombre, size = 56 }: AvatarProps) {
  const [error, setError] = useState(false);

  if (fotoUrl && !error) {
    return (
      <Image
        source={{ uri: fotoUrl }}
        onError={() => setError(true)}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View
      className="items-center justify-center rounded-full bg-indigo-100"
      style={{ width: size, height: size }}
    >
      <Text
        className="font-bold text-indigo-600"
        style={{ fontSize: Math.round(size * 0.34) }}
      >
        {iniciales(nombre)}
      </Text>
    </View>
  );
}
