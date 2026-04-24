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
import { signUp } from '@/api/authApi';
import { registrarEntrenador } from '@/api/entrenadorApi';
import { useAuthStore } from '@/store/store';

export default function RegisterEntrenadorScreen() {
  const router = useRouter();
  const { setToken, setRol, setUserId } = useAuthStore();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!nombre.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Por favor, rellena todos los campos obligatorios');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { user, token } = await signUp(email.trim(), password);
      await registrarEntrenador(token, {
        id: user.uid,
        nombre: nombre.trim(),
        fotoUrl: fotoUrl.trim() || undefined,
      });
      setToken(token);
      setUserId(user.uid);
      setRol('pendiente');
      router.replace('/pendiente' as any);
    } catch (e: any) {
      setError(traducirError(e?.code ?? e?.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Stack.Screen options={{ title: 'Registro de entrenador', headerBackTitle: 'Volver' }} />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-8 py-8">
          {/* Header */}
          <View className="mb-8 items-center">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600">
              <Ionicons name="barbell" size={34} color="white" />
            </View>
            <Text className="text-2xl font-bold text-gray-900">Únete como entrenador</Text>
            <Text className="mt-1 text-sm text-gray-500">
              Tu solicitud será revisada por un administrador
            </Text>
          </View>

          {/* Nombre */}
          <Campo label="Nombre completo *" icon="person-outline">
            <TextInput
              className="ml-3 flex-1 text-base text-gray-900"
              placeholder="Tu nombre"
              placeholderTextColor="#9CA3AF"
              value={nombre}
              onChangeText={setNombre}
              autoCapitalize="words"
            />
          </Campo>

          {/* Email */}
          <Campo label="Correo electrónico *" icon="mail-outline">
            <TextInput
              className="ml-3 flex-1 text-base text-gray-900"
              placeholder="tu@email.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </Campo>

          {/* Password */}
          <Campo label="Contraseña *" icon="lock-closed-outline">
            <TextInput
              className="ml-3 flex-1 text-base text-gray-900"
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          </Campo>

          {/* Confirmar contraseña */}
          <Campo label="Confirmar contraseña *" icon="lock-closed-outline">
            <TextInput
              className="ml-3 flex-1 text-base text-gray-900"
              placeholder="Repite la contraseña"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showConfirm}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity onPress={() => setShowConfirm((v) => !v)}>
              <Ionicons
                name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          </Campo>

          {/* Foto URL (opcional) */}
          <Campo label="URL de foto de perfil (opcional)" icon="image-outline">
            <TextInput
              className="ml-3 flex-1 text-base text-gray-900"
              placeholder="https://..."
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              value={fotoUrl}
              onChangeText={setFotoUrl}
            />
          </Campo>

          {/* Info aviso */}
          <View className="mb-6 rounded-xl bg-indigo-50 px-4 py-3">
            <View className="flex-row items-start">
              <Ionicons name="information-circle-outline" size={18} color="#4F46E5" />
              <Text className="ml-2 flex-1 text-xs leading-5 text-indigo-700">
                Una vez registrado, un administrador revisará tu solicitud. Recibirás acceso completo
                a la plataforma cuando sea aprobada.
              </Text>
            </View>
          </View>

          {/* Error */}
          {error && (
            <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text className="ml-2 flex-1 text-sm text-red-600">{error}</Text>
            </View>
          )}

          {/* Botón submit */}
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            className={`items-center rounded-xl py-4 shadow ${
              loading ? 'bg-indigo-300' : 'bg-indigo-600'
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-bold text-white">Crear cuenta</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} className="mt-4 items-center py-2">
            <Text className="text-sm text-gray-500">
              ¿Ya tienes cuenta?{' '}
              <Text className="font-semibold text-indigo-600">Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Campo({
  label,
  icon,
  children,
}: {
  label: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-medium text-gray-700">{label}</Text>
      <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <Ionicons name={icon as any} size={20} color="#6B7280" />
        {children}
      </View>
    </View>
  );
}

function traducirError(code: string | undefined): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta con ese correo electrónico';
    case 'auth/invalid-email':
      return 'El correo electrónico no es válido';
    case 'auth/weak-password':
      return 'La contraseña es demasiado débil (mínimo 6 caracteres)';
    case 'auth/network-request-failed':
      return 'Error de conexión. Comprueba tu red';
    default:
      return 'Error al crear la cuenta. Inténtalo de nuevo';
  }
}
