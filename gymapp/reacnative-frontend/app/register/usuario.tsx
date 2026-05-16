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
import { registrarUsuario, type Sexo, type ActividadDiaria, type Objetivo } from '@/api/usuarioApi';
import { subirImagen, type ImagenLocal } from '@/api/imagenApi';
import { SelectorFoto } from '@/components/SelectorFoto';
import { useAuthStore } from '@/store/store';

type Paso = 1 | 2;

const ACTIVIDADES: { valor: ActividadDiaria; etiqueta: string }[] = [
  { valor: 'sedentario', etiqueta: 'Sedentario' },
  { valor: 'ligero', etiqueta: 'Ligero' },
  { valor: 'moderado', etiqueta: 'Moderado' },
  { valor: 'activo', etiqueta: 'Activo' },
  { valor: 'muy_activo', etiqueta: 'Muy activo' },
];

const OBJETIVOS: { valor: Objetivo; etiqueta: string; icono: string }[] = [
  { valor: 'definicion', etiqueta: 'Definición', icono: 'trending-down-outline' },
  { valor: 'volumen', etiqueta: 'Volumen', icono: 'trending-up-outline' },
];

export default function RegisterUsuarioScreen() {
  const router = useRouter();
  const { setToken, setRol, setUserId } = useAuthStore();

  const [paso, setPaso] = useState<Paso>(1);

  // Paso 1 — cuenta
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [fotoLocal, setFotoLocal] = useState<ImagenLocal | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Paso 2 — perfil físico
  const [edad, setEdad] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [sexo, setSexo] = useState<Sexo | null>(null);
  const [actividad, setActividad] = useState<ActividadDiaria | null>(null);
  const [objetivo, setObjetivo] = useState<Objetivo | null>(null);
  const [caloriasObjetivo, setCaloriasObjetivo] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validarPaso1 = (): boolean => {
    if (!nombre.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Por favor, rellena todos los campos obligatorios');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    return true;
  };

  const validarPaso2 = (): boolean => {
    if (!edad || !peso || !altura || !sexo || !actividad || !objetivo) {
      setError('Por favor, rellena todos los campos obligatorios');
      return false;
    }
    if (isNaN(Number(edad)) || isNaN(Number(peso)) || isNaN(Number(altura))) {
      setError('Edad, peso y altura deben ser números');
      return false;
    }
    return true;
  };

  const irAlPaso2 = () => {
    setError(null);
    if (validarPaso1()) setPaso(2);
  };

  const handleRegister = async () => {
    setError(null);
    if (!validarPaso2()) return;

    setLoading(true);
    try {
      const { user, token } = await signUp(email.trim(), password);
      let fotoFinal = fotoUrl.trim() || undefined;
      if (fotoLocal) {
        try {
          fotoFinal = await subirImagen(fotoLocal, token);
        } catch {
          fotoFinal = undefined; // si la subida falla, se registra sin foto
        }
      }
      await registrarUsuario(token, {
        id: user.uid,
        nombre: nombre.trim(),
        fotoUrl: fotoFinal,
        edad: Number(edad),
        peso: Number(peso),
        altura: Number(altura),
        sexo: sexo!,
        actividadDiaria: actividad!,
        objetivo: objetivo!,
        caloriasObjetivo: caloriasObjetivo ? Number(caloriasObjetivo) : undefined,
      });
      setToken(token);
      setUserId(user.uid);
      setRol('usuario');
      router.replace('/codigo-entrenador' as any);
    } catch (e: any) {
      setError(traducirError(e?.code ?? e?.message));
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
      <Stack.Screen options={{ title: 'Registro de usuario', headerBackTitle: 'Volver' }} />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-8 py-8">
          {/* Header */}
          <View className="mb-6 items-center">
            <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600">
              <Ionicons name="person" size={34} color="white" />
            </View>
            <Text className="text-2xl font-bold text-white">Crea tu cuenta</Text>
            <Text className="mt-1 text-sm text-neutral-400">Registro de usuario</Text>
          </View>

          {/* Indicador de pasos */}
          <View className="mb-8 flex-row items-center justify-center gap-2">
            <View className="h-2 w-20 rounded-full bg-indigo-600" />
            <View className={`h-2 w-20 rounded-full ${paso === 2 ? 'bg-indigo-600' : 'bg-neutral-700'}`} />
          </View>

          {paso === 1 ? (
            <>
              <Text className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">
                Paso 1 — Datos de acceso
              </Text>

              <Campo label="Nombre completo *" icon="person-outline">
                <TextInput
                  className="ml-3 flex-1 text-base text-white"
                  placeholder="Tu nombre"
                  placeholderTextColor="#9CA3AF"
                  value={nombre}
                  onChangeText={setNombre}
                  autoCapitalize="words"
                />
              </Campo>

              <Campo label="Correo electrónico *" icon="mail-outline">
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
              </Campo>

              <Campo label="Contraseña *" icon="lock-closed-outline">
                <TextInput
                  className="ml-3 flex-1 text-base text-white"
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
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </Campo>

              <Campo label="Confirmar contraseña *" icon="lock-closed-outline">
                <TextInput
                  className="ml-3 flex-1 text-base text-white"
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
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </Campo>

              <View className="mb-4">
                <SelectorFoto
                  label="Foto de perfil (opcional)"
                  circular
                  fotoUrl={fotoUrl}
                  fotoLocal={fotoLocal}
                  onSeleccionar={setFotoLocal}
                  onQuitar={() => { setFotoLocal(null); setFotoUrl(''); }}
                />
              </View>

              {error && <ErrorBox mensaje={error} />}

              <TouchableOpacity
                onPress={irAlPaso2}
                className="items-center rounded-xl bg-indigo-600 py-4 shadow"
              >
                <Text className="text-base font-bold text-white">Siguiente</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">
                Paso 2 — Perfil físico
              </Text>

              {/* Fila edad / peso / altura */}
              <View className="mb-4 flex-row gap-3">
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-neutral-200">Edad *</Text>
                  <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-3 py-3">
                    <TextInput
                      className="flex-1 text-base text-white"
                      placeholder="25"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                      value={edad}
                      onChangeText={setEdad}
                    />
                    <Text className="text-xs text-gray-400">años</Text>
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-neutral-200">Peso *</Text>
                  <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-3 py-3">
                    <TextInput
                      className="flex-1 text-base text-white"
                      placeholder="70"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                      value={peso}
                      onChangeText={setPeso}
                    />
                    <Text className="text-xs text-gray-400">kg</Text>
                  </View>
                </View>
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-neutral-200">Altura *</Text>
                  <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-3 py-3">
                    <TextInput
                      className="flex-1 text-base text-white"
                      placeholder="175"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                      value={altura}
                      onChangeText={setAltura}
                    />
                    <Text className="text-xs text-gray-400">cm</Text>
                  </View>
                </View>
              </View>

              {/* Sexo */}
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium text-neutral-200">Sexo *</Text>
                <View className="flex-row gap-3">
                  {(['masculino', 'femenino'] as Sexo[]).map((s) => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setSexo(s)}
                      className={`flex-1 items-center rounded-xl border py-3 ${
                        sexo === s
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-neutral-700 bg-black'
                      }`}
                    >
                      <Ionicons
                        name={s === 'masculino' ? 'male-outline' : 'female-outline'}
                        size={20}
                        color={sexo === s ? 'white' : '#6B7280'}
                      />
                      <Text
                        className={`mt-1 text-sm font-medium ${
                          sexo === s ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        {s === 'masculino' ? 'Masculino' : 'Femenino'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Actividad diaria */}
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium text-neutral-200">Nivel de actividad *</Text>
                <View className="flex-row flex-wrap gap-2">
                  {ACTIVIDADES.map((a) => (
                    <TouchableOpacity
                      key={a.valor}
                      onPress={() => setActividad(a.valor)}
                      className={`rounded-lg border px-3 py-2 ${
                        actividad === a.valor
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-neutral-700 bg-black'
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          actividad === a.valor ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        {a.etiqueta}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Objetivo */}
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium text-neutral-200">Objetivo *</Text>
                <View className="flex-row gap-2">
                  {OBJETIVOS.map((o) => (
                    <TouchableOpacity
                      key={o.valor}
                      onPress={() => setObjetivo(o.valor)}
                      className={`flex-1 items-center rounded-xl border py-3 ${
                        objetivo === o.valor
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-neutral-700 bg-black'
                      }`}
                    >
                      <Ionicons
                        name={o.icono as any}
                        size={20}
                        color={objetivo === o.valor ? 'white' : '#6B7280'}
                      />
                      <Text
                        className={`mt-1 text-center text-xs font-medium ${
                          objetivo === o.valor ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        {o.etiqueta}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Calorías objetivo (opcional) */}
              <Campo label="Calorías objetivo/día (opcional)" icon="flame-outline">
                <TextInput
                  className="ml-3 flex-1 text-base text-white"
                  placeholder="Ej: 2000"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={caloriasObjetivo}
                  onChangeText={setCaloriasObjetivo}
                />
                <Text className="text-xs text-gray-400">kcal</Text>
              </Campo>

              {error && <ErrorBox mensaje={error} />}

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

              <TouchableOpacity
                onPress={() => { setError(null); setPaso(1); }}
                className="mt-3 items-center py-2"
              >
                <Text className="text-sm text-indigo-600 font-semibold">← Volver al paso anterior</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity onPress={() => router.back()} className="mt-4 items-center py-2">
            <Text className="text-sm text-neutral-400">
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
      <Text className="mb-2 text-sm font-medium text-neutral-200">{label}</Text>
      <View className="flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-3">
        <Ionicons name={icon as any} size={20} color="#9CA3AF" />
        {children}
      </View>
    </View>
  );
}

function ErrorBox({ mensaje }: { mensaje: string }) {
  return (
    <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
      <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
      <Text className="ml-2 flex-1 text-sm text-red-600">{mensaje}</Text>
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
