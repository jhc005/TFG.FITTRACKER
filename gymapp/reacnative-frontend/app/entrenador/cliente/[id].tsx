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
  TextInput,
  ScrollView,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../store/store';
import {
  getDietaUsuario,
  getMisRecetas,
  asignarReceta,
  eliminarDietaEntrada,
  getMisRutinas,
  crearRutina,
  eliminarRutina,
} from '../../../api/clienteApi';
import type {
  MiDietaResponse,
  RecetaResponse,
  RutinaResponse,
  RegistroEntrenamientoResponse,
  DiaSemana,
} from '../../../types';
import { getRegistrosCliente } from '../../../api/clienteApi';

type Tab = 'dieta' | 'rutinas' | 'progreso';

const DIAS: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export default function ClienteDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { token } = useAuthStore();

  const [tab, setTab] = useState<Tab>('dieta');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [dieta, setDieta] = useState<MiDietaResponse[]>([]);
  const [recetas, setRecetas] = useState<RecetaResponse[]>([]);
  const [rutinas, setRutinas] = useState<RutinaResponse[]>([]);
  const [registros, setRegistros] = useState<RegistroEntrenamientoResponse[]>([]);

  // Modal añadir receta
  const [modalDieta, setModalDieta] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState<DiaSemana>('lunes');
  const [recetaSeleccionada, setRecetaSeleccionada] = useState<number | null>(null);
  const [guardandoDieta, setGuardandoDieta] = useState(false);

  // Modal crear rutina
  const [modalRutina, setModalRutina] = useState(false);
  const [nombreRutina, setNombreRutina] = useState('');
  const [nivelRutina, setNivelRutina] = useState('1');
  const [guardandoRutina, setGuardandoRutina] = useState(false);

  const cargarDatos = useCallback(async () => {
    if (!token || !id) return;
    try {
      const [d, r, rt, reg] = await Promise.all([
        getDietaUsuario(id, token),
        getMisRecetas(token),
        getMisRutinas(token),
        getRegistrosCliente(id, token),
      ]);
      setDieta(d);
      setRecetas(r);
      setRutinas(rt);
      setRegistros(reg);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los datos del cliente.');
    }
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

  // ── Rutinas ────────────────────────────────────────────────────────────────

  const handleCrearRutina = async () => {
    if (!token || !nombreRutina.trim()) return;
    setGuardandoRutina(true);
    try {
      const nueva = await crearRutina(nombreRutina.trim(), parseInt(nivelRutina) || 1, token);
      setRutinas((prev) => [...prev, nueva]);
      setModalRutina(false);
      setNombreRutina('');
      setNivelRutina('1');
    } catch {
      Alert.alert('Error', 'No se pudo crear la rutina.');
    } finally {
      setGuardandoRutina(false);
    }
  };

  const handleEliminarRutina = (rutina: RutinaResponse) => {
    Alert.alert('Eliminar rutina', `¿Eliminar "${rutina.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          if (!token) return;
          try {
            await eliminarRutina(rutina.id, token);
            setRutinas((prev) => prev.filter((r) => r.id !== rutina.id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la rutina.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Cliente', headerStyle: { backgroundColor: '#4F46E5' }, headerTintColor: '#fff' }} />
        <View className="flex-1 items-center justify-center bg-gray-50">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Detalle cliente',
          headerStyle: { backgroundColor: '#4F46E5' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <View className="flex-1 bg-gray-50">
        {/* Tabs */}
        <View className="flex-row bg-white border-b border-gray-200">
          {([['dieta', 'nutrition-outline', 'Dieta'], ['rutinas', 'barbell-outline', 'Rutinas'], ['progreso', 'stats-chart-outline', 'Progreso']] as [Tab, string, string][]).map(
            ([key, icon, label]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setTab(key)}
                className={`flex-1 items-center py-3 border-b-2 ${tab === key ? 'border-indigo-600' : 'border-transparent'}`}
              >
                <Ionicons name={icon as any} size={18} color={tab === key ? '#4F46E5' : '#9CA3AF'} />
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
        {tab === 'rutinas' && (
          <TabRutinas
            rutinas={rutinas}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            onEliminar={handleEliminarRutina}
            onCrear={() => setModalRutina(true)}
            onDetalle={(rutina) => router.push(`/entrenador/cliente/rutina/${rutina.id}` as any)}
          />
        )}
        {tab === 'progreso' && (
          <TabProgreso
            registros={registros}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>

      {/* Modal añadir receta a dieta */}
      <Modal visible={modalDieta} animationType="slide" transparent onRequestClose={() => setModalDieta(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white p-6">
            <Text className="mb-4 text-lg font-bold text-gray-900">Añadir receta al plan</Text>

            <Text className="mb-2 text-sm font-medium text-gray-700">Día de la semana</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <View className="flex-row gap-2">
                {DIAS.map((dia) => (
                  <TouchableOpacity
                    key={dia}
                    onPress={() => setDiaSeleccionado(dia)}
                    className={`rounded-xl px-3 py-2 ${diaSeleccionado === dia ? 'bg-indigo-600' : 'bg-gray-100'}`}
                  >
                    <Text className={`text-xs font-semibold capitalize ${diaSeleccionado === dia ? 'text-white' : 'text-gray-600'}`}>
                      {dia}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text className="mb-2 text-sm font-medium text-gray-700">Receta</Text>
            <ScrollView className="mb-4 max-h-48">
              {recetas.length === 0 ? (
                <Text className="text-sm text-gray-400">No tienes recetas creadas.</Text>
              ) : (
                recetas.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    onPress={() => setRecetaSeleccionada(r.id)}
                    className={`mb-2 flex-row items-center rounded-xl p-3 ${recetaSeleccionada === r.id ? 'bg-indigo-50 border border-indigo-300' : 'bg-gray-50'}`}
                  >
                    <View className="flex-1">
                      <Text className="font-semibold text-gray-900">{r.nombre}</Text>
                      <Text className="text-xs text-gray-400 capitalize">{r.tipo} · {r.calorias_totales} kcal</Text>
                    </View>
                    {recetaSeleccionada === r.id && <Ionicons name="checkmark-circle" size={20} color="#4F46E5" />}
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalDieta(false)} className="flex-1 items-center rounded-xl border border-gray-200 py-3">
                <Text className="font-semibold text-gray-600">Cancelar</Text>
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

      {/* Modal crear rutina */}
      <Modal visible={modalRutina} animationType="slide" transparent onRequestClose={() => setModalRutina(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white p-6">
            <Text className="mb-4 text-lg font-bold text-gray-900">Nueva rutina</Text>

            <Text className="mb-2 text-sm font-medium text-gray-700">Nombre</Text>
            <TextInput
              value={nombreRutina}
              onChangeText={setNombreRutina}
              placeholder="Ej. Rutina de fuerza"
              placeholderTextColor="#9CA3AF"
              className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
            />

            <Text className="mb-2 text-sm font-medium text-gray-700">Nivel (1–5)</Text>
            <View className="mb-6 flex-row gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity
                  key={n}
                  onPress={() => setNivelRutina(String(n))}
                  className={`flex-1 items-center rounded-xl py-3 ${nivelRutina === String(n) ? 'bg-indigo-600' : 'bg-gray-100'}`}
                >
                  <Text className={`font-bold ${nivelRutina === String(n) ? 'text-white' : 'text-gray-600'}`}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalRutina(false)} className="flex-1 items-center rounded-xl border border-gray-200 py-3">
                <Text className="font-semibold text-gray-600">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCrearRutina}
                disabled={!nombreRutina.trim() || guardandoRutina}
                className={`flex-1 items-center rounded-xl py-3 ${nombreRutina.trim() ? 'bg-indigo-600' : 'bg-indigo-200'}`}
              >
                {guardandoRutina ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="font-semibold text-white">Crear</Text>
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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4F46E5']} />}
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
            <Text className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500 capitalize">{dia}</Text>
            {entradasDia.length === 0 ? (
              <Text className="text-xs text-gray-300 italic pl-1">Sin recetas</Text>
            ) : (
              entradasDia.map((entrada) => {
                const receta = recetaMap[entrada.recetaId];
                return (
                  <View key={entrada.id} className="mb-2 flex-row items-center rounded-xl bg-white p-3 shadow-sm">
                    <View className="flex-1">
                      <Text className="font-semibold text-gray-900">{receta?.nombre ?? `Receta #${entrada.recetaId}`}</Text>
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

function TabRutinas({
  rutinas, refreshing, onRefresh, onEliminar, onCrear, onDetalle,
}: {
  rutinas: RutinaResponse[];
  refreshing: boolean;
  onRefresh: () => void;
  onEliminar: (r: RutinaResponse) => void;
  onCrear: () => void;
  onDetalle: (r: RutinaResponse) => void;
}) {
  return (
    <FlatList
      data={rutinas}
      keyExtractor={(r) => String(r.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4F46E5']} />}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListHeaderComponent={
        <TouchableOpacity onPress={onCrear} className="mb-4 flex-row items-center justify-center rounded-2xl bg-indigo-600 py-3 gap-2">
          <Ionicons name="add" size={20} color="white" />
          <Text className="font-semibold text-white">Nueva rutina</Text>
        </TouchableOpacity>
      }
      ListEmptyComponent={
        <View className="items-center py-12">
          <Ionicons name="barbell-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-gray-400">No hay rutinas creadas todavía.</Text>
        </View>
      }
      renderItem={({ item: rutina }) => (
        <TouchableOpacity
          onPress={() => onDetalle(rutina)}
          className="mb-3 flex-row items-center rounded-2xl bg-white p-4 shadow-sm"
        >
          <View className="h-10 w-10 items-center justify-center rounded-full bg-indigo-100">
            <Text className="font-bold text-indigo-600">{rutina.nivel}</Text>
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-gray-900">{rutina.nombre}</Text>
            <Text className="text-xs text-gray-400">Nivel {rutina.nivel} · {rutina.esPersonalizada ? 'Personalizada' : 'Plantilla'}</Text>
          </View>
          <TouchableOpacity onPress={() => onEliminar(rutina)} className="p-2">
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
          <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
        </TouchableOpacity>
      )}
    />
  );
}

function TabProgreso({
  registros, refreshing, onRefresh,
}: {
  registros: RegistroEntrenamientoResponse[];
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <FlatList
      data={registros}
      keyExtractor={(r) => String(r.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4F46E5']} />}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      ListEmptyComponent={
        <View className="items-center py-12">
          <Ionicons name="stats-chart-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-gray-400">El cliente aún no tiene registros de entrenamiento.</Text>
        </View>
      }
      renderItem={({ item: reg }) => {
        const fecha = new Date(reg.fecha).toLocaleDateString('es-ES', {
          day: '2-digit', month: 'short', year: 'numeric',
        });
        return (
          <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
            <View className="flex-row items-center justify-between">
              <Text className="font-semibold text-gray-900">Ejercicio #{reg.ejercicioId}</Text>
              <Text className="text-xs text-gray-400">{fecha}</Text>
            </View>
            <View className="mt-2 flex-row gap-4">
              <Text className="text-sm text-gray-600">{reg.pesoLevantado} kg</Text>
              <Text className="text-sm text-gray-600">{reg.repeticiones} reps</Text>
            </View>
          </View>
        );
      }}
    />
  );
}
