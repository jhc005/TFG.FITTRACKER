import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Clipboard,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../api/authApi';
import { getEntrenadorPerfil, getMisUsuarios } from '../../api/entrenadorApi';
import { useAuthStore } from '../../store/store';
import type { EntrenadorResponse, UsuarioResponse } from '../../types';

export default function EntrenadorHome() {
  const router = useRouter();
  const { token, userId, clearAuth } = useAuthStore();

  const [entrenador, setEntrenador] = useState<EntrenadorResponse | null>(null);
  const [clientes, setClientes] = useState<UsuarioResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    if (!token || !userId) return;
    try {
      setError(null);
      const [perfil, usuarios] = await Promise.all([
        getEntrenadorPerfil(userId, token),
        getMisUsuarios(token),
      ]);
      setEntrenador(perfil);
      setClientes(usuarios);
    } catch {
      setError('No se pudieron cargar los datos. Comprueba tu conexión.');
    }
  }, [token, userId]);

  useEffect(() => {
    cargarDatos().finally(() => setLoading(false));
  }, [cargarDatos]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await signOut();
    clearAuth();
    router.replace('/' as any);
  };

  const copiarCodigo = () => {
    if (!entrenador) return;
    Clipboard.setString(entrenador.codigoAcceso);
    Alert.alert('Copiado', 'El código se ha copiado al portapapeles.');
  };

  const iniciales = (nombre: string) =>
    nombre
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();

  if (loading) {
    return (
      <>
        <Stack.Screen options={headerOptions(handleLogout)} />
        <View className="flex-1 items-center justify-center bg-gray-50">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen options={headerOptions(handleLogout)} />
        <View className="flex-1 items-center justify-center bg-gray-50 px-8">
          <Ionicons name="cloud-offline-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-gray-500">{error}</Text>
          <TouchableOpacity
            onPress={() => { setLoading(true); cargarDatos().finally(() => setLoading(false)); }}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3"
          >
            <Text className="font-semibold text-white">Reintentar</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={headerOptions(handleLogout)} />
      <FlatList
        className="flex-1 bg-gray-50"
        data={clientes}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />}
        ListHeaderComponent={
          <View className="px-4 pt-6 pb-2">
            {/* Perfil del entrenador */}
            <View className="mb-4 flex-row items-center rounded-2xl bg-white p-5 shadow-sm">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-indigo-100">
                <Text className="text-xl font-bold text-indigo-600">
                  {entrenador ? iniciales(entrenador.nombre) : '?'}
                </Text>
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Entrenador
                </Text>
                <Text className="mt-0.5 text-xl font-bold text-gray-900">
                  {entrenador?.nombre ?? '—'}
                </Text>
              </View>
            </View>

            {/* Código de acceso */}
            <View className="mb-6 rounded-2xl bg-indigo-600 p-5 shadow-sm">
              <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-200">
                Código para clientes
              </Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-3xl font-bold tracking-widest text-white">
                  {entrenador?.codigoAcceso ?? '--------'}
                </Text>
                <TouchableOpacity
                  onPress={copiarCodigo}
                  className="ml-4 items-center justify-center rounded-xl bg-white/20 p-3"
                >
                  <Ionicons name="copy-outline" size={20} color="white" />
                </TouchableOpacity>
              </View>
              <Text className="mt-2 text-xs text-indigo-200">
                Comparte este código con tus clientes para que puedan vincularse contigo.
              </Text>
            </View>

            {/* Cabecera lista */}
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Mis clientes</Text>
              <View className="rounded-full bg-indigo-100 px-3 py-1">
                <Text className="text-xs font-semibold text-indigo-600">{clientes.length}</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center px-8 py-12">
            <Ionicons name="people-outline" size={48} color="#9CA3AF" />
            <Text className="mt-4 text-center text-gray-400">
              Aún no tienes clientes vinculados.{'\n'}Comparte tu código para que se unan.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ClienteCard cliente={item} onPress={() => router.push(`/entrenador/cliente/${item.id}` as any)} />
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </>
  );
}

function ClienteCard({
  cliente,
  onPress,
}: {
  readonly cliente: UsuarioResponse;
  readonly onPress: () => void;
}) {
  const iniciales = cliente.nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const fecha = new Date(cliente.fechaRegistro).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mx-4 mb-3 flex-row items-center rounded-2xl bg-white p-4 shadow-sm"
    >
      <View className="h-12 w-12 items-center justify-center rounded-full bg-gray-100">
        <Text className="text-sm font-bold text-gray-600">{iniciales}</Text>
      </View>
      <View className="ml-3 flex-1">
        <Text className="font-semibold text-gray-900">{cliente.nombre}</Text>
        <Text className="mt-0.5 text-xs text-gray-400">Registrado el {fecha}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

function headerOptions(onLogout: () => void) {
  return {
    title: 'Panel Entrenador',
    headerStyle: { backgroundColor: '#4F46E5' },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: 'bold' as const },
    headerRight: () => (
      <TouchableOpacity onPress={onLogout} className="mr-1 p-1">
        <Ionicons name="log-out-outline" size={24} color="white" />
      </TouchableOpacity>
    ),
  };
}
