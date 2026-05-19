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
  ScrollView,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { enviarRecuperacionUsuario, enviarRecuperacionEntrenador } from '@/api/authApi';

export default function RecuperarContrasenaScreen() {
  const router = useRouter();
  const { modo } = useLocalSearchParams<{ modo?: string }>();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const esEntrenador = modo === 'entrenador';

  const handleEnviar = async () => {
    if (!email.trim()) {
      setError('Introduce tu correo electrónico');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (esEntrenador) {
        await enviarRecuperacionEntrenador(email.trim());
      } else {
        await enviarRecuperacionUsuario(email.trim());
      }
      setEnviado(true);
    } catch (e: any) {
      setError(traducirError(e?.code));
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-900 px-8">
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <Stack.Screen options={{ headerShown: false }} />
        <View className="mb-6 h-20 w-20 items-center justify-center rounded-3xl bg-green-100">
          <Ionicons name="checkmark-circle-outline" size={44} color="#16A34A" />
        </View>
        <Text className="mb-2 text-2xl font-bold text-white">Correo enviado</Text>
        <Text className="mb-8 text-center text-sm leading-5 text-neutral-400">
          Revisa tu bandeja de entrada en{' '}
          <Text className="font-semibold text-neutral-200">{email}</Text> y sigue las instrucciones
          para restablecer tu contraseña.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace('/' as any)}
          className="w-full items-center rounded-xl bg-indigo-600 py-4"
        >
          <Text className="text-base font-bold text-white">Volver al inicio de sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-neutral-900"
    >
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 justify-center px-8 py-12">
          {/* Cabecera */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="mb-8 flex-row items-center"
          >
            <Ionicons name="arrow-back" size={22} color="#DC2626" />
            <Text className="ml-2 text-sm font-medium text-indigo-600">Volver</Text>
          </TouchableOpacity>

          <View className="mb-8 items-center">
            <View className="mb-4 h-20 w-20 items-center justify-center rounded-3xl bg-indigo-100">
              <Ionicons name="lock-open-outline" size={44} color="#DC2626" />
            </View>
            <Text className="text-2xl font-bold text-white">Recuperar contraseña</Text>
            <Text className="mt-2 text-center text-sm leading-5 text-neutral-400">
              {esEntrenador
                ? 'Solo se enviará el correo si tu cuenta de entrenador está activa.'
                : 'Te enviaremos un enlace para restablecer tu contraseña.'}
            </Text>
          </View>

          {/* Email */}
          <View className="mb-6">
            <Text className="mb-2 text-sm font-medium text-neutral-200">Correo electrónico</Text>
            <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-3">
              <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
              <TextInput
                className="ml-3 flex-1 text-base text-white"
                placeholder="tu@email.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={(v) => { setEmail(v); setError(null); }}
                onSubmitEditing={handleEnviar}
              />
            </View>
          </View>

          {/* Error */}
          {error && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
            </View>
          )}

          {/* Botón */}
          <TouchableOpacity
            onPress={handleEnviar}
            disabled={loading}
            className={`items-center rounded-xl py-4 shadow ${
              loading ? 'bg-indigo-300' : 'bg-indigo-600'
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-bold text-white">Enviar enlace</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function traducirError(code: string | undefined): string {
  switch (code) {
    case 'cuenta_no_activa':
      return 'Tu cuenta de entrenador aún no está activa. Contacta con el administrador.';
    case 'usuario_no_encontrado':
      return 'No existe ninguna cuenta con ese correo electrónico.';
    case 'error_servidor':
      return 'No se pudo contactar con el servidor. Comprueba tu conexión e inténtalo de nuevo.';
    case 'auth/invalid-email':
      return 'El correo electrónico no es válido.';
    case 'auth/user-not-found':
      return 'No existe ninguna cuenta con ese correo electrónico.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Inténtalo más tarde.';
    case 'auth/network-request-failed':
      return 'Error de conexión. Comprueba tu red.';
    default:
      return 'No se pudo enviar el correo. Inténtalo de nuevo.';
  }
}
