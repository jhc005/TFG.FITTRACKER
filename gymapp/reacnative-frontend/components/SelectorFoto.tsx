import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import type { ImagenLocal } from '../api/imagenApi';

interface SelectorFotoProps {
  /** Foto remota actual (modo edición). */
  readonly fotoUrl?: string | null;
  /** Foto recién elegida del dispositivo, aún sin subir. */
  readonly fotoLocal: ImagenLocal | null;
  readonly onSeleccionar: (img: ImagenLocal) => void;
  readonly onQuitar: () => void;
  readonly label?: string;
  /** Vista previa circular (fotos de perfil) en vez de rectangular. */
  readonly circular?: boolean;
}

/**
 * Selector de foto desde el dispositivo (cámara o galería), con vista previa.
 * Mismo flujo que el chat de nutrición con IA: la imagen se elige aquí y la
 * pantalla la sube al guardar mediante `subirImagen()`.
 */
export function SelectorFoto({
  fotoUrl,
  fotoLocal,
  onSeleccionar,
  onQuitar,
  label = 'Foto (opcional)',
  circular = false,
}: SelectorFotoProps) {
  const previewUri = fotoLocal?.uri ?? (fotoUrl || null);

  const aImagenLocal = (asset: ImagePicker.ImagePickerAsset): ImagenLocal => ({
    uri: asset.uri,
    name: asset.fileName ?? `foto-${Date.now()}.jpg`,
    type: asset.mimeType ?? 'image/jpeg',
  });

  const elegirDeGaleria = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permisos', 'Necesitamos acceso a tu galería para seleccionar fotos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });
    if (!res.canceled && res.assets[0]) onSeleccionar(aImagenLocal(res.assets[0]));
  };

  const tomarFoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permisos', 'Necesitamos acceso a la cámara para tomar fotos.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
    });
    if (!res.canceled && res.assets[0]) onSeleccionar(aImagenLocal(res.assets[0]));
  };

  const seleccionar = () => {
    Alert.alert('Añadir foto', '¿De dónde quieres la imagen?', [
      { text: 'Cámara', onPress: tomarFoto },
      { text: 'Galería', onPress: elegirDeGaleria },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <View>
      <Text className="mb-2 text-sm font-medium text-neutral-200">{label}</Text>

      {previewUri ? (
        <View className="flex-row items-center">
          <Image
            source={{ uri: previewUri }}
            className={`h-20 w-20 border border-neutral-700 ${circular ? 'rounded-full' : 'rounded-xl'}`}
          />
          <View className="ml-4 flex-1 gap-2">
            <TouchableOpacity
              onPress={seleccionar}
              className="flex-row items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5"
            >
              <Ionicons name="camera" size={18} color="white" />
              <Text className="font-semibold text-white">Cambiar foto</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onQuitar}
              className="flex-row items-center justify-center gap-2 rounded-xl border border-neutral-700 py-2.5"
            >
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
              <Text className="font-semibold text-neutral-300">Quitar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          onPress={seleccionar}
          className="flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-700 bg-black py-6"
        >
          <Ionicons name="camera-outline" size={22} color="#DC2626" />
          <Text className="font-semibold text-neutral-300">Añadir foto desde el dispositivo</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
