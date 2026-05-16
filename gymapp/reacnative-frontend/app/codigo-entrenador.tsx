import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { vincularConEntrenador } from '@/api/vinculacionApi';
import { useAuthStore } from '@/store/store';

export default function CodigoEntrenadorScreen() {
  const router = useRouter();
  const { token } = useAuthStore();

  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  const handleVincular = async () => {
    if (!codigo.trim()) {
      setError('Introduce el código de tu entrenador');
      return;
    }
    if (!token) return;

    setLoading(true);
    setError(null);
    try {
      await vincularConEntrenador(token, codigo.trim().toUpperCase());
      setExito(true);
      setTimeout(() => router.replace('/usuario' as any), 1500);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 404) {
        setError('Código de entrenador no encontrado. Comprueba que sea correcto');
      } else if (status === 409) {
        setError('Ya estás vinculado a un entrenador');
      } else if (status === 400) {
        setError('El entrenador no está activo todavía');
      } else {
        setError('No se pudo vincular. Inténtalo de nuevo');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOmitir = () => {
    router.replace('/usuario' as any);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-neutral-900"
    >
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-1 justify-center px-8">
        {/* Icono */}
        <View className="mb-8 items-center">
          <View className="mb-4 h-20 w-20 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg">
            <Ionicons name="link" size={44} color="white" />
          </View>
          <Text className="text-2xl font-bold text-white">Vincula tu entrenador</Text>
          <Text className="mt-2 text-center text-sm leading-5 text-neutral-400">
            Introduce el código de acceso que te ha dado tu entrenador para conectar con él
          </Text>
        </View>

        {/* Input código */}
        <View className="mb-2">
          <Text className="mb-2 text-sm font-medium text-neutral-200">Código de acceso</Text>
          <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-4">
            <Ionicons name="key-outline" size={20} color="#9CA3AF" />
            <TextInput
              className="ml-3 flex-1 text-center text-xl font-bold tracking-widest text-white"
              placeholder="XXXXXXXX"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={8}
              value={codigo}
              onChangeText={(t) => { setCodigo(t.toUpperCase()); setError(null); }}
            />
          </View>
        </View>

        <Text className="mb-6 text-center text-xs text-gray-400">
          El código tiene 8 caracteres y lo genera tu entrenador
        </Text>

        {/* Error */}
        {error && (
          <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
            <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
            <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
          </View>
        )}

        {/* Éxito */}
        {exito && (
          <View className="mb-4 flex-row items-center rounded-xl bg-green-50 px-4 py-3">
            <Ionicons name="checkmark-circle-outline" size={18} color="#16A34A" />
            <Text className="ml-2 flex-1 text-sm text-green-700">
              ¡Vinculado correctamente! Redirigiendo...
            </Text>
          </View>
        )}

        {/* Botón vincular */}
        <TouchableOpacity
          onPress={handleVincular}
          disabled={loading || exito}
          className={`mb-3 items-center rounded-xl py-4 shadow ${
            loading || exito ? 'bg-indigo-300' : 'bg-indigo-600'
          }`}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-base font-bold text-white">Vincular entrenador</Text>
          )}
        </TouchableOpacity>

        {/* Omitir */}
        <TouchableOpacity onPress={handleOmitir} className="items-center py-3">
          <Text className="text-sm text-neutral-400">
            Omitir por ahora —{' '}
            <Text className="font-semibold text-indigo-600">ir a mi panel</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
