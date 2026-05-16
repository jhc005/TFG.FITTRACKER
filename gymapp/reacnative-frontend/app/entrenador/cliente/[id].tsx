import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../store/store';
import {
  getDietaUsuario,
  getMisRecetas,
  asignarReceta,
  eliminarDietaEntrada,
  getMisEjercicios,
  getRegistrosCliente,
} from '../../../api/clienteApi';
import type {
  MiDietaResponse,
  RecetaResponse,
  EjercicioResponse,
  RegistroEntrenamientoResponse,
  DiaSemana,
} from '../../../types';

type Tab = 'dieta' | 'progreso';

const DIAS: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export default function ClienteDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuthStore();

  const [tab, setTab] = useState<Tab>('dieta');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [dieta, setDieta] = useState<MiDietaResponse[]>([]);
  const [recetas, setRecetas] = useState<RecetaResponse[]>([]);
  const [ejercicios, setEjercicios] = useState<EjercicioResponse[]>([]);
  const [registros, setRegistros] = useState<RegistroEntrenamientoResponse[]>([]);

  // Modal añadir receta
  const [modalDieta, setModalDieta] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState<DiaSemana>('lunes');
  const [recetaSeleccionada, setRecetaSeleccionada] = useState<number | null>(null);
  const [guardandoDieta, setGuardandoDieta] = useState(false);

  const cargarDatos = useCallback(async () => {
    if (!token || !id) return;
    const [d, r, ej, reg] = await Promise.allSettled([
      getDietaUsuario(id, token),
      getMisRecetas(token),
      getMisEjercicios(token),
      getRegistrosCliente(id, token),
    ]);
    if (d.status === 'fulfilled') setDieta(d.value);
    else console.warn('Error dieta:', d.reason);
    if (r.status === 'fulfilled') setRecetas(r.value);
    else console.warn('Error recetas:', r.reason);
    if (ej.status === 'fulfilled') setEjercicios(ej.value);
    else console.warn('Error ejercicios:', ej.reason);
    if (reg.status === 'fulfilled') setRegistros(reg.value);
    else console.warn('Error registros:', reg.reason);
  }, [token, id]);

  useEffect(() => {
    cargarDatos().finally(() => setLoading(false));
  }, [cargarDatos]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  // ── Dieta ──────────────────────────────────────────────────────────────────

  const handleAsignarReceta = async () => {
    if (!token || !id || recetaSeleccionada === null) return;
    setGuardandoDieta(true);
    try {
      const nueva = await asignarReceta(id, recetaSeleccionada, diaSeleccionado, token);
      setDieta((prev) => [...prev, nueva]);
      setModalDieta(false);
      setRecetaSeleccionada(null);
    } catch {
      Alert.alert('Error', 'No se pudo asignar la receta.');
    } finally {
      setGuardandoDieta(false);
    }
  };

  const handleEliminarDieta = (entrada: MiDietaResponse) => {
    Alert.alert('Eliminar', '¿Quitar esta receta del plan?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          if (!token) return;
          try {
            await eliminarDietaEntrada(entrada.id, token);
            setDieta((prev) => prev.filter((e) => e.id !== entrada.id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la entrada.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Cliente', headerStyle: { backgroundColor: '#DC2626' }, headerTintColor: '#fff' }} />
        <View className="flex-1 items-center justify-center bg-black">
          <ActivityIndicator size="large" color="#DC2626" />
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Detalle cliente',
          headerStyle: { backgroundColor: '#DC2626' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <View className="flex-1 bg-black">
        {/* Tabs */}
        <View className="flex-row bg-neutral-900 border-b border-neutral-700">
          {([['dieta', 'nutrition-outline', 'Dieta'], ['progreso', 'stats-chart-outline', 'Progreso']] as [Tab, string, string][]).map(
            ([key, icon, label]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setTab(key)}
                className={`flex-1 items-center py-3 border-b-2 ${tab === key ? 'border-indigo-600' : 'border-transparent'}`}
              >
                <Ionicons name={icon as any} size={18} color={tab === key ? '#DC2626' : '#9CA3AF'} />
                <Text className={`mt-1 text-xs font-semibold ${tab === key ? 'text-indigo-600' : 'text-gray-400'}`}>
                  {label}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Contenido por tab */}
        {tab === 'dieta' && (
          <TabDieta
            dieta={dieta}
            recetas={recetas}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            onEliminar={handleEliminarDieta}
            onAñadir={() => setModalDieta(true)}
          />
        )}
        {tab === 'progreso' && (
          <TabProgreso
            registros={registros}
            ejercicios={ejercicios}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>

      {/* Modal añadir receta a dieta */}
      <Modal visible={modalDieta} animationType="slide" transparent onRequestClose={() => setModalDieta(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 p-6">
            <Text className="mb-4 text-lg font-bold text-white">Añadir receta al plan</Text>

            <Text className="mb-2 text-sm font-medium text-neutral-200">Día de la semana</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <View className="flex-row gap-2">
                {DIAS.map((dia) => (
                  <TouchableOpacity
                    key={dia}
                    onPress={() => setDiaSeleccionado(dia)}
                    className={`rounded-xl px-3 py-2 ${diaSeleccionado === dia ? 'bg-indigo-600' : 'bg-neutral-800'}`}
                  >
                    <Text className={`text-xs font-semibold capitalize ${diaSeleccionado === dia ? 'text-white' : 'text-neutral-300'}`}>
                      {dia}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text className="mb-2 text-sm font-medium text-neutral-200">Receta</Text>
            <ScrollView className="mb-4 max-h-48">
              {recetas.length === 0 ? (
                <Text className="text-sm text-gray-400">No tienes recetas creadas.</Text>
              ) : (
                recetas.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    onPress={() => setRecetaSeleccionada(r.id)}
                    className={`mb-2 flex-row items-center rounded-xl p-3 ${recetaSeleccionada === r.id ? 'bg-indigo-600' : 'bg-neutral-800'}`}
                  >
                    <View className="flex-1">
                      <Text className="font-semibold text-white">{r.nombre}</Text>
                      <Text className="text-xs text-indigo-100 capitalize">{r.tipo} · {r.calorias_totales} kcal</Text>
                    </View>
                    {recetaSeleccionada === r.id && <Ionicons name="checkmark-circle" size={20} color="white" />}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalDieta(false)} className="flex-1 items-center rounded-xl border border-neutral-700 py-3">
                <Text className="font-semibold text-neutral-300">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAsignarReceta}
                disabled={recetaSeleccionada === null || guardandoDieta}
                className={`flex-1 items-center rounded-xl py-3 ${recetaSeleccionada !== null ? 'bg-indigo-600' : 'bg-indigo-200'}`}
              >
                {guardandoDieta ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="font-semibold text-white">Asignar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </>
  );
}

// ── Sub-componentes de tabs ────────────────────────────────────────────────────

function TabDieta({
  dieta, recetas, refreshing, onRefresh, onEliminar, onAñadir,
}: {
  dieta: MiDietaResponse[];
  recetas: RecetaResponse[];
  refreshing: boolean;
  onRefresh: () => void;
  onEliminar: (e: MiDietaResponse) => void;
  onAñadir: () => void;
}) {
  const recetaMap = Object.fromEntries(recetas.map((r) => [r.id, r]));

  return (
    <FlatList
      data={DIAS}
      keyExtractor={(d) => d}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#DC2626']} />}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListHeaderComponent={
        <TouchableOpacity onPress={onAñadir} className="mb-4 flex-row items-center justify-center rounded-2xl bg-indigo-600 py-3 gap-2">
          <Ionicons name="add" size={20} color="white" />
          <Text className="font-semibold text-white">Añadir receta al plan</Text>
        </TouchableOpacity>
      }
      renderItem={({ item: dia }) => {
        const entradasDia = dieta.filter((e) => e.diaSemana === dia);
        return (
          <View className="mb-4">
            <Text className="mb-2 text-xs font-bold uppercase tracking-wide text-neutral-400 capitalize">{dia}</Text>
            {entradasDia.length === 0 ? (
              <Text className="text-xs text-gray-300 italic pl-1">Sin recetas</Text>
            ) : (
              entradasDia.map((entrada) => {
                const receta = recetaMap[entrada.recetaId];
                return (
                  <View key={entrada.id} className="mb-2 flex-row items-center rounded-xl bg-neutral-900 p-3 shadow-sm">
                    <View className="flex-1">
                      <Text className="font-semibold text-white">{receta?.nombre ?? `Receta #${entrada.recetaId}`}</Text>
                      {receta && (
                        <Text className="text-xs text-gray-400 capitalize">{receta.tipo} · {receta.calorias_totales} kcal</Text>
                      )}
                    </View>
                    <TouchableOpacity onPress={() => onEliminar(entrada)} className="p-2">
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        );
      }}
    />
  );
}

function TabProgreso({
  registros, ejercicios, refreshing, onRefresh,
}: {
  registros: RegistroEntrenamientoResponse[];
  ejercicios: EjercicioResponse[];
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const ejercicioMap = Object.fromEntries(ejercicios.map((e) => [e.id, e]));

  return (
    <FlatList
      data={[...registros].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())}
      keyExtractor={(r) => String(r.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#DC2626']} />}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListEmptyComponent={
        <View className="items-center py-12">
          <Ionicons name="stats-chart-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-gray-400">El cliente aún no tiene registros de entrenamiento.</Text>
        </View>
      }
      renderItem={({ item: reg }) => {
        const nombre = ejercicioMap[reg.ejercicioId]?.nombre ?? `Ejercicio #${reg.ejercicioId}`;
        const fecha = new Date(reg.fecha).toLocaleDateString('es-ES', {
          day: '2-digit', month: 'short', year: 'numeric',
        });
        return (
          <View className="mb-3 rounded-2xl bg-neutral-900 p-4 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="font-semibold text-white">{nombre}</Text>
              <Text className="text-xs text-gray-400">{fecha}</Text>
            </View>
            <View className="mt-2 flex-row gap-4">
              <Text className="text-sm text-neutral-300">{reg.pesoLevantado} kg</Text>
              <Text className="text-sm text-neutral-300">{reg.repeticiones} reps</Text>
            </View>
          </View>
        );
      }}
    />
  );
}
