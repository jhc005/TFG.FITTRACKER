import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getAllEntrenadores } from '../../api/adminApi';
import { signOut } from '../../api/authApi';
import { useAuthStore } from '../../store/store';
import EntrenadorCard from '../../components/EntrenadorCard';
import type { EntrenadorResponse, EstadoEntrenador } from '../../types';

type Filtro = 'todos' | EstadoEntrenador;

const FILTROS: { label: string; value: Filtro }[] = [
  { label: 'Todos', value: 'todos' },
  { label: 'Pendientes', value: 'pendiente' },
  { label: 'Activos', value: 'activo' },
  { label: 'Rechazados', value: 'rechazado' },
];

export default function AdminEntrenadoresScreen() {
  const router = useRouter();
  const { token, clearAuth } = useAuthStore();

  const handleLogout = async () => {
    await signOut();
    clearAuth();
    router.replace('/' as any);
  };

  const [entrenadores, setEntrenadores] = useState<EntrenadorResponse[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('pendiente');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEntrenadores = useCallback(
    async (isRefresh = false) => {
      if (!token) return;
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const data = await getAllEntrenadores(token);
        setEntrenadores(data);
      } catch (e: any) {
        setError(e?.message ?? 'Error al cargar los entrenadores');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  // Recarga cuando la pantalla vuelve a estar en foco (ej. tras aprobar/rechazar)
  useFocusEffect(
    useCallback(() => {
      fetchEntrenadores();
    }, [fetchEntrenadores])
  );

  const entrenadorFiltrados =
    filtro === 'todos'
      ? entrenadores
      : entrenadores.filter((e) => e.estado === filtro);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Panel de Administración',
          headerStyle: { backgroundColor: '#DC2626' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={handleLogout} className="mr-1 p-1">
              <Ionicons name="log-out-outline" size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />

      <View className="flex-1 bg-black">
        {/* Resumen */}
        <View className="bg-indigo-600 px-4 pb-5 pt-2">
          <Text className="text-center text-sm text-indigo-200">
            {entrenadores.filter((e) => e.estado === 'pendiente').length} solicitudes
            pendientes · {entrenadores.filter((e) => e.estado === 'activo').length} activos
          </Text>
        </View>

        {/* Tabs de filtro */}
        <View className="flex-row bg-neutral-900 px-2 py-2 shadow-sm">
          {FILTROS.map((f) => {
            const active = filtro === f.value;
            return (
              <TouchableOpacity
                key={f.value}
                onPress={() => setFiltro(f.value)}
                className={`flex-1 items-center rounded-xl py-2 ${
                  active ? 'bg-indigo-600' : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? 'text-white' : 'text-neutral-400'
                  }`}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Contenido */}
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#DC2626" />
            <Text className="mt-3 text-gray-400">Cargando entrenadores...</Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-center text-red-500">{error}</Text>
            <TouchableOpacity
              onPress={() => fetchEntrenadores()}
              className="mt-4 rounded-xl bg-indigo-600 px-6 py-3"
            >
              <Text className="font-semibold text-white">Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={entrenadorFiltrados}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchEntrenadores(true)}
                colors={['#DC2626']}
                tintColor="#DC2626"
              />
            }
            renderItem={({ item }) => (
              <EntrenadorCard
                entrenador={item}
                onPress={() => router.push(`/admin/${item.id}`)}
              />
            )}
            ListEmptyComponent={
              <View className="mt-16 items-center px-8">
                <Text className="text-center text-gray-400">
                  No hay entrenadores en esta categoría
                </Text>
              </View>
            }
          />
        )}
      </View>
    </>
  );
}
