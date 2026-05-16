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
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../../../store/store';
import {
  getMisRutinas,
  getMisEjercicios,
  getEjerciciosDeRutina,
  añadirEjercicioARutina,
  actualizarEjercicioEnRutina,
  eliminarEjercicioDeRutina,
  actualizarRutina,
} from '../../../../api/clienteApi';
import type { RutinaResponse, EjercicioResponse, RutinaEjercicioResponse } from '../../../../types';

export default function RutinaDetalle() {
  const { rutinaId } = useLocalSearchParams<{ rutinaId: string }>();
  const { token } = useAuthStore();

  const [rutina, setRutina] = useState<RutinaResponse | null>(null);
  const [ejerciciosRutina, setEjerciciosRutina] = useState<RutinaEjercicioResponse[]>([]);
  const [ejerciciosDisponibles, setEjerciciosDisponibles] = useState<EjercicioResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal editar rutina
  const [modalEditarRutina, setModalEditarRutina] = useState(false);
  const [nombreEdit, setNombreEdit] = useState('');
  const [nivelEdit, setNivelEdit] = useState('1');
  const [guardandoRutina, setGuardandoRutina] = useState(false);

  // Modal añadir ejercicio
  const [modalAñadir, setModalAñadir] = useState(false);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState<number | null>(null);
  const [series, setSeries] = useState('3');
  const [reps, setReps] = useState('10');
  const [guardandoEjercicio, setGuardandoEjercicio] = useState(false);

  // Modal editar ejercicio en rutina
  const [modalEditarEj, setModalEditarEj] = useState(false);
  const [entradaEditando, setEntradaEditando] = useState<RutinaEjercicioResponse | null>(null);
  const [seriesEdit, setSeriesEdit] = useState('3');
  const [repsEdit, setRepsEdit] = useState('10');
  const [guardandoEj, setGuardandoEj] = useState(false);

  const cargarDatos = useCallback(async () => {
    if (!token || !rutinaId) return;
    try {
      const id = parseInt(rutinaId);
      const [todasRutinas, ejercicios, enRutina] = await Promise.all([
        getMisRutinas(token),
        getMisEjercicios(token),
        getEjerciciosDeRutina(id, token),
      ]);
      const found = todasRutinas.find((r) => r.id === id) ?? null;
      setRutina(found);
      setEjerciciosDisponibles(ejercicios);
      setEjerciciosRutina(enRutina);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los datos de la rutina.');
    }
  }, [token, rutinaId]);

  useEffect(() => {
    cargarDatos().finally(() => setLoading(false));
  }, [cargarDatos]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await cargarDatos();
    setRefreshing(false);
  };

  // ── Editar rutina ──────────────────────────────────────────────────────────

  const abrirEditarRutina = () => {
    if (!rutina) return;
    setNombreEdit(rutina.nombre);
    setNivelEdit(String(rutina.nivel));
    setModalEditarRutina(true);
  };

  const handleGuardarRutina = async () => {
    if (!token || !rutina || !nombreEdit.trim()) return;
    setGuardandoRutina(true);
    try {
      const actualizada = await actualizarRutina(rutina.id, nombreEdit.trim(), parseInt(nivelEdit) || 1, token);
      setRutina(actualizada);
      setModalEditarRutina(false);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar la rutina.');
    } finally {
      setGuardandoRutina(false);
    }
  };

  // ── Añadir ejercicio ───────────────────────────────────────────────────────

  const handleAñadirEjercicio = async () => {
    if (!token || !rutinaId || ejercicioSeleccionado === null) return;
    setGuardandoEjercicio(true);
    try {
      const nueva = await añadirEjercicioARutina(
        parseInt(rutinaId),
        ejercicioSeleccionado,
        parseInt(series) || 3,
        parseInt(reps) || 10,
        token
      );
      setEjerciciosRutina((prev) => [...prev, nueva]);
      setModalAñadir(false);
      setEjercicioSeleccionado(null);
      setSeries('3');
      setReps('10');
    } catch {
      Alert.alert('Error', 'No se pudo añadir el ejercicio.');
    } finally {
      setGuardandoEjercicio(false);
    }
  };

  // ── Editar ejercicio en rutina ─────────────────────────────────────────────

  const abrirEditarEjercicio = (entrada: RutinaEjercicioResponse) => {
    setEntradaEditando(entrada);
    setSeriesEdit(String(entrada.series));
    setRepsEdit(String(entrada.repeticiones));
    setModalEditarEj(true);
  };

  const handleGuardarEjercicio = async () => {
    if (!token || !entradaEditando) return;
    setGuardandoEj(true);
    try {
      const actualizada = await actualizarEjercicioEnRutina(
        entradaEditando.id,
        parseInt(seriesEdit) || 1,
        parseInt(repsEdit) || 1,
        token
      );
      setEjerciciosRutina((prev) => prev.map((e) => (e.id === actualizada.id ? actualizada : e)));
      setModalEditarEj(false);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar el ejercicio.');
    } finally {
      setGuardandoEj(false);
    }
  };

  // ── Eliminar ejercicio de rutina ───────────────────────────────────────────

  const handleEliminarEjercicio = (entrada: RutinaEjercicioResponse) => {
    Alert.alert('Eliminar ejercicio', '¿Quitar este ejercicio de la rutina?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          if (!token) return;
          try {
            await eliminarEjercicioDeRutina(entrada.id, token);
            setEjerciciosRutina((prev) => prev.filter((e) => e.id !== entrada.id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar el ejercicio.');
          }
        },
      },
    ]);
  };

  const ejercicioMap = Object.fromEntries(ejerciciosDisponibles.map((e) => [e.id, e]));

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Rutina', headerStyle: { backgroundColor: '#DC2626' }, headerTintColor: '#fff' }} />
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
          title: rutina?.nombre ?? 'Rutina',
          headerStyle: { backgroundColor: '#DC2626' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={abrirEditarRutina} className="mr-1 p-1">
              <Ionicons name="pencil-outline" size={22} color="white" />
            </TouchableOpacity>
          ),
        }}
      />

      <FlatList
        className="flex-1 bg-black"
        data={ejerciciosRutina}
        keyExtractor={(e) => String(e.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#DC2626']} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <View className="mb-4">
            {/* Info rutina */}
            <View className="mb-4 rounded-2xl bg-indigo-600 p-4">
              <Text className="text-lg font-bold text-white">{rutina?.nombre}</Text>
              <Text className="mt-1 text-sm text-indigo-200">Nivel {rutina?.nivel} · {rutina?.esPersonalizada ? 'Personalizada' : 'Plantilla'}</Text>
            </View>

            <TouchableOpacity
              onPress={() => setModalAñadir(true)}
              className="flex-row items-center justify-center rounded-2xl bg-indigo-600 py-3 gap-2"
            >
              <Ionicons name="add" size={20} color="white" />
              <Text className="font-semibold text-white">Añadir ejercicio</Text>
            </TouchableOpacity>

            <Text className="mt-4 mb-2 text-xs font-bold uppercase tracking-wide text-neutral-400">
              Ejercicios ({ejerciciosRutina.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center py-8">
            <Ionicons name="fitness-outline" size={40} color="#9CA3AF" />
            <Text className="mt-3 text-center text-gray-400">Esta rutina no tiene ejercicios todavía.</Text>
          </View>
        }
        renderItem={({ item: entrada }) => {
          const ej = ejercicioMap[entrada.ejercicioId];
          return (
            <View className="mb-3 rounded-2xl bg-neutral-900 p-4 shadow-sm">
              <View className="flex-row items-start">
                <View className="flex-1">
                  <Text className="font-semibold text-white">
                    {ej?.nombre ?? `Ejercicio #${entrada.ejercicioId}`}
                  </Text>
                  {ej?.descripcion ? (
                    <Text className="mt-0.5 text-xs text-gray-400" numberOfLines={2}>{ej.descripcion}</Text>
                  ) : null}
                </View>
                <View className="flex-row gap-2 ml-2">
                  <TouchableOpacity onPress={() => abrirEditarEjercicio(entrada)} className="p-1">
                    <Ionicons name="pencil-outline" size={18} color="#DC2626" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleEliminarEjercicio(entrada)} className="p-1">
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
              <View className="mt-3 flex-row gap-3">
                <View className="flex-row items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1">
                  <Ionicons name="repeat-outline" size={14} color="#DC2626" />
                  <Text className="text-xs font-semibold text-indigo-600">{entrada.series} series</Text>
                </View>
                <View className="flex-row items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1">
                  <Ionicons name="flash-outline" size={14} color="#DC2626" />
                  <Text className="text-xs font-semibold text-indigo-600">{entrada.repeticiones} reps</Text>
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Modal editar rutina */}
      <Modal visible={modalEditarRutina} animationType="slide" transparent onRequestClose={() => setModalEditarRutina(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 p-6">
            <Text className="mb-4 text-lg font-bold text-white">Editar rutina</Text>

            <Text className="mb-2 text-sm font-medium text-neutral-200">Nombre</Text>
            <TextInput
              value={nombreEdit}
              onChangeText={setNombreEdit}
              className="mb-4 rounded-xl border border-neutral-700 bg-black px-4 py-3 text-white"
            />

            <Text className="mb-2 text-sm font-medium text-neutral-200">Nivel (1–5)</Text>
            <View className="mb-6 flex-row gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity
                  key={n}
                  onPress={() => setNivelEdit(String(n))}
                  className={`flex-1 items-center rounded-xl py-3 ${nivelEdit === String(n) ? 'bg-indigo-600' : 'bg-neutral-800'}`}
                >
                  <Text className={`font-bold ${nivelEdit === String(n) ? 'text-white' : 'text-neutral-300'}`}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalEditarRutina(false)} className="flex-1 items-center rounded-xl border border-neutral-700 py-3">
                <Text className="font-semibold text-neutral-300">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGuardarRutina}
                disabled={!nombreEdit.trim() || guardandoRutina}
                className={`flex-1 items-center rounded-xl py-3 ${nombreEdit.trim() ? 'bg-indigo-600' : 'bg-indigo-200'}`}
              >
                {guardandoRutina ? <ActivityIndicator color="white" size="small" /> : <Text className="font-semibold text-white">Guardar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal añadir ejercicio */}
      <Modal visible={modalAñadir} animationType="slide" transparent onRequestClose={() => setModalAñadir(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 p-6">
            <Text className="mb-4 text-lg font-bold text-white">Añadir ejercicio</Text>

            <Text className="mb-2 text-sm font-medium text-neutral-200">Ejercicio</Text>
            <FlatList
              data={ejerciciosDisponibles}
              keyExtractor={(e) => String(e.id)}
              style={{ maxHeight: 160, marginBottom: 16 }}
              ListEmptyComponent={<Text className="text-sm text-gray-400">No tienes ejercicios creados.</Text>}
              renderItem={({ item: ej }) => (
                <TouchableOpacity
                  onPress={() => setEjercicioSeleccionado(ej.id)}
                  className={`mb-2 flex-row items-center rounded-xl p-3 ${ejercicioSeleccionado === ej.id ? 'bg-indigo-600' : 'bg-neutral-800'}`}
                >
                  <Text className="flex-1 font-semibold text-white">{ej.nombre}</Text>
                  {ejercicioSeleccionado === ej.id && <Ionicons name="checkmark-circle" size={20} color="white" />}
                </TouchableOpacity>
              )}
            />

            <View className="mb-6 flex-row gap-4">
              <View className="flex-1">
                <Text className="mb-1 text-sm font-medium text-neutral-200">Series</Text>
                <TextInput
                  value={series}
                  onChangeText={setSeries}
                  keyboardType="numeric"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-3 text-center text-white"
                />
              </View>
              <View className="flex-1">
                <Text className="mb-1 text-sm font-medium text-neutral-200">Repeticiones</Text>
                <TextInput
                  value={reps}
                  onChangeText={setReps}
                  keyboardType="numeric"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-3 text-center text-white"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalAñadir(false)} className="flex-1 items-center rounded-xl border border-neutral-700 py-3">
                <Text className="font-semibold text-neutral-300">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAñadirEjercicio}
                disabled={ejercicioSeleccionado === null || guardandoEjercicio}
                className={`flex-1 items-center rounded-xl py-3 ${ejercicioSeleccionado !== null ? 'bg-indigo-600' : 'bg-indigo-200'}`}
              >
                {guardandoEjercicio ? <ActivityIndicator color="white" size="small" /> : <Text className="font-semibold text-white">Añadir</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal editar series/reps de ejercicio */}
      <Modal visible={modalEditarEj} animationType="slide" transparent onRequestClose={() => setModalEditarEj(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 p-6">
            <Text className="mb-4 text-lg font-bold text-white">Editar ejercicio</Text>
            <Text className="mb-4 text-sm text-neutral-400">
              {entradaEditando ? (ejercicioMap[entradaEditando.ejercicioId]?.nombre ?? `Ejercicio #${entradaEditando.ejercicioId}`) : ''}
            </Text>

            <View className="mb-6 flex-row gap-4">
              <View className="flex-1">
                <Text className="mb-1 text-sm font-medium text-neutral-200">Series</Text>
                <TextInput
                  value={seriesEdit}
                  onChangeText={setSeriesEdit}
                  keyboardType="numeric"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-3 text-center text-white"
                />
              </View>
              <View className="flex-1">
                <Text className="mb-1 text-sm font-medium text-neutral-200">Repeticiones</Text>
                <TextInput
                  value={repsEdit}
                  onChangeText={setRepsEdit}
                  keyboardType="numeric"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-3 text-center text-white"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalEditarEj(false)} className="flex-1 items-center rounded-xl border border-neutral-700 py-3">
                <Text className="font-semibold text-neutral-300">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGuardarEjercicio}
                disabled={guardandoEj}
                className="flex-1 items-center rounded-xl bg-indigo-600 py-3"
              >
                {guardandoEj ? <ActivityIndicator color="white" size="small" /> : <Text className="font-semibold text-white">Guardar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
