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
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signIn, detectarRol } from '@/api/authApi';
import { useAuthStore } from '@/store/store';

type Modo = 'entrenador' | 'usuario';

export default function LoginScreen() {
  const router = useRouter();
  const { setToken, setRol, setUserId } = useAuthStore();

  const [modo, setModo] = useState<Modo>('entrenador');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Por favor, introduce email y contraseña');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { user, token } = await signIn(email.trim(), password);
      setToken(token);
      setUserId(user.uid);

      const rol = await detectarRol(token, modo);
      setRol(rol);

      if (rol === 'admin') {
        router.replace('/admin' as any);
      } else if (rol === 'entrenador') {
        router.replace('/entrenador' as any);
      } else if (rol === 'pendiente') {
        router.replace('/pendiente' as any);
      } else {
        router.replace('/usuario' as any);
      }
    } catch (e: any) {
      setError(traducirError(e?.code));
    } finally {
      setLoading(false);
    }
  };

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
          {/* Logo / Título */}
          <View className="mb-10 items-center">
            <View className="mb-4 h-20 w-20 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg">
              <Ionicons name="fitness" size={44} color="white" />
            </View>
            <Text className="text-3xl font-bold text-white">FitTracker</Text>
            <Text className="mt-1 text-sm text-neutral-400">Tu plataforma de fitness</Text>
          </View>

          {/* Selector de modo */}
          <View className="mb-6 flex-row rounded-xl bg-neutral-800 p-1">
            {(['entrenador', 'usuario'] as Modo[]).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => { setModo(m); setError(null); }}
                className={`flex-1 items-center rounded-lg py-3 ${
                  modo === m ? 'bg-indigo-600' : 'bg-transparent'
                }`}
              >
                <Ionicons
                  name={m === 'entrenador' ? 'barbell-outline' : 'person-outline'}
                  size={16}
                  color={modo === m ? 'white' : '#6B7280'}
                />
                <Text
                  className={`mt-1 text-xs font-semibold ${
                    modo === m ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  {m === 'entrenador' ? 'Entrenador' : 'Usuario'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Email */}
          <View className="mb-4">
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
                onChangeText={setEmail}
              />
            </View>
          </View>

          {/* Contraseña */}
          <View className="mb-6">
            <Text className="mb-2 text-sm font-medium text-neutral-200">Contraseña</Text>
            <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-3">
              <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
              <TextInput
                className="ml-3 flex-1 text-base text-white"
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Error */}
          {error && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
            </View>
          )}

          {/* Botón login */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className={`items-center rounded-xl py-4 shadow ${
              loading ? 'bg-indigo-300' : 'bg-indigo-600'
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-bold text-white">Iniciar sesión</Text>
            )}
          </TouchableOpacity>

          {/* Link a recuperación */}
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/recuperar-contrasena' as any, params: { modo } })}
            className="mt-4 items-center"
          >
            <Text className="text-sm text-indigo-600">¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>

          {/* Link a registro */}
          <View className="mt-5 items-center">
            <Text className="text-sm text-neutral-400">¿No tienes cuenta?</Text>
            <TouchableOpacity
              onPress={() =>
                router.push(
                  modo === 'entrenador'
                    ? ('/register/entrenador' as any)
                    : ('/register/usuario' as any)
                )
              }
              className="mt-1"
            >
              <Text className="text-sm font-semibold text-indigo-600">Regístrate aquí</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function traducirError(code: string | undefined): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'El correo electrónico no es válido';
    case 'auth/user-not-found':
      return 'No existe ninguna cuenta con ese correo';
    case 'auth/wrong-password':
      return 'Contraseña incorrecta';
    case 'auth/invalid-credential':
      return 'Credenciales incorrectas';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Inténtalo más tarde';
    case 'auth/network-request-failed':
      return 'Error de conexión. Comprueba tu red';
    default:
      return 'Error al iniciar sesión. Comprueba tus credenciales';
  }
}
