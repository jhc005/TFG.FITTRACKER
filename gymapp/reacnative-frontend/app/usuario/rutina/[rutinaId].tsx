import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  getEjerciciosDeRutinaUsuario,
  getEjerciciosEntrenador,
  getMisRegistros,
  crearRegistro,
} from '../../../api/usuarioApi';
import { useAuthStore } from '../../../store/store';
import type {
  RutinaEjercicioResponse,
  EjercicioResponse,
  RegistroEntrenamientoResponse,
} from '../../../types';

export default function RutinaDetalle() {
  const { rutinaId, entrenadorId, nombre, nivel } = useLocalSearchParams<{
    rutinaId: string;
    entrenadorId: string;
    nombre: string;
    nivel: string;
  }>();
  const { token, userId } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<RutinaEjercicioResponse[]>([]);
  const [ejercicios, setEjercicios] = useState<Map<number, EjercicioResponse>>(new Map());
  const [registros, setRegistros] = useState<RegistroEntrenamientoResponse[]>([]);

  // Modal registro
  const [modalItem, setModalItem] = useState<RutinaEjercicioResponse | null>(null);
  const [inputReps, setInputReps] = useState('');
  const [inputPeso, setInputPeso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!token || !userId || !rutinaId || !entrenadorId) return;
    setError(null);
    try {
      const [rutinaEjs, ejs, regs] = await Promise.all([
        getEjerciciosDeRutinaUsuario(Number(rutinaId), token),
        getEjerciciosEntrenador(entrenadorId, token),
        getMisRegistros(userId, token),
      ]);
      setItems(rutinaEjs);
      setEjercicios(new Map(ejs.map((e) => [e.id, e])));
      setRegistros(regs);
    } catch {
      setError('No se pudo cargar la rutina. Comprueba tu conexión.');
    }
  }, [token, userId, rutinaId, entrenadorId]);

  useEffect(() => {
    cargar().finally(() => setLoading(false));
  }, [cargar]);

  const abrirModal = (item: RutinaEjercicioResponse) => {
    const last = registros
      .filter((r) => r.ejercicioId === item.ejercicioId)
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0];
    setInputReps(last ? String(last.repeticiones) : '');
    setInputPeso(last ? String(last.pesoLevantado) : '');
    setErrorModal(null);
    setModalItem(item);
  };

  const handleGuardar = async () => {
    if (!modalItem || !token || !userId) return;
    const reps = parseInt(inputReps);
    const peso = parseFloat(inputPeso.replace(',', '.'));
    if (!reps || reps <= 0) { setErrorModal('Introduce las repeticiones realizadas'); return; }
    if (isNaN(peso) || peso < 0) { setErrorModal('Introduce un peso válido (0 si es sin peso)'); return; }
    setGuardando(true);
    setErrorModal(null);
    try {
      const nuevo = await crearRegistro(
        { usuarioId: userId, ejercicioId: modalItem.ejercicioId, pesoLevantado: peso, repeticiones: reps },
        token
      );
      setRegistros((prev) => [...prev, nuevo]);
      setModalItem(null);
      Alert.alert('Registrado', 'Serie guardada. Tu entrenador podrá ver tu progreso.');
    } catch {
      setErrorModal('No se pudo guardar el registro. Inténtalo de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const screenOpts = {
    title: nombre ?? 'Rutina',
    headerStyle: { backgroundColor: '#DC2626' },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: 'bold' as const },
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={screenOpts} />
        <View className="flex-1 items-center justify-center bg-black">
          <ActivityIndicator size="large" color="#DC2626" />
        </View>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen options={screenOpts} />
        <View className="flex-1 items-center justify-center bg-black px-8">
          <Ionicons name="cloud-offline-outline" size={48} color="#9CA3AF" />
          <Text className="mt-4 text-center text-neutral-400">{error}</Text>
          <TouchableOpacity
            onPress={() => { setLoading(true); cargar().finally(() => setLoading(false)); }}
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
      <Stack.Screen options={screenOpts} />

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListHeaderComponent={
          <View className="mb-5 rounded-2xl bg-indigo-600 p-5">
            <Text className="text-sm font-semibold text-indigo-200">Nivel {nivel}</Text>
            <Text className="mt-0.5 text-2xl font-bold text-white">{nombre}</Text>
            <Text className="mt-1 text-xs text-indigo-300">
              {items.length} ejercicio{items.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center py-20">
            <Ionicons name="barbell-outline" size={56} color="#D1D5DB" />
            <Text className="mt-4 text-center font-semibold text-gray-400">
              Esta rutina aún no tiene ejercicios asignados.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const ej = ejercicios.get(item.ejercicioId);
          const registrosEj = registros
            .filter((r) => r.ejercicioId === item.ejercicioId)
            .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
          const last = registrosEj[0];

          return (
            <View className="mb-3 rounded-2xl bg-neutral-900 p-4 shadow-sm">
              <View className="flex-row items-start">
                {/* Número */}
                <View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-indigo-100">
                  <Text className="font-bold text-indigo-600">{index + 1}</Text>
                </View>

                {/* Contenido */}
                <View className="flex-1">
                  <Text className="font-semibold text-white">
                    {ej?.nombre ?? `Ejercicio #${item.ejercicioId}`}
                  </Text>
                  {ej?.descripcion ? (
                    <Text className="mt-0.5 text-xs text-gray-400" numberOfLines={2}>
                      {ej.descripcion}
                    </Text>
                  ) : null}

                  {/* Series y reps objetivo */}
                  <View className="mt-2 flex-row gap-2">
                    <View className="rounded-lg bg-indigo-50 px-3 py-1">
                      <Text className="text-xs font-semibold text-indigo-600">{item.series} series</Text>
                    </View>
                    <View className="rounded-lg bg-indigo-50 px-3 py-1">
                      <Text className="text-xs font-semibold text-indigo-600">
                        {item.repeticiones} reps
                      </Text>
                    </View>
                  </View>

                  {/* Último registro */}
                  {last && (
                    <View className="mt-2 flex-row items-center gap-1">
                      <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
                      <Text className="text-xs text-green-600">
                        Último: {last.repeticiones} reps · {last.pesoLevantado} kg
                      </Text>
                    </View>
                  )}
                </View>

                {/* Botón registrar */}
                <TouchableOpacity
                  onPress={() => abrirModal(item)}
                  className="ml-2 items-center justify-center rounded-xl bg-indigo-600 px-3 py-3"
                >
                  <Ionicons name="add" size={22} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* ── Modal Registrar Serie ──────────────────────────────────────────── */}
      <Modal
        visible={!!modalItem}
        animationType="slide"
        transparent
        onRequestClose={() => setModalItem(null)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 p-6">
            <View className="mb-1 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-white">
                {modalItem ? (ejercicios.get(modalItem.ejercicioId)?.nombre ?? 'Registrar serie') : ''}
              </Text>
              <TouchableOpacity onPress={() => setModalItem(null)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {modalItem && (
              <Text className="mb-5 text-sm text-gray-400">
                Objetivo: {modalItem.series} series × {modalItem.repeticiones} reps
              </Text>
            )}

            <View className="mb-5 flex-row gap-4">
              <View className="flex-1">
                <Text className="mb-2 text-sm font-medium text-neutral-200">Repeticiones</Text>
                <TextInput
                  value={inputReps}
                  onChangeText={(t) => { setInputReps(t); setErrorModal(null); }}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-4 text-center text-2xl font-bold text-white"
                />
              </View>
              <View className="flex-1">
                <Text className="mb-2 text-sm font-medium text-neutral-200">Peso (kg)</Text>
                <TextInput
                  value={inputPeso}
                  onChangeText={(t) => { setInputPeso(t); setErrorModal(null); }}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  className="rounded-xl border border-neutral-700 bg-black px-4 py-4 text-center text-2xl font-bold text-white"
                />
              </View>
            </View>

            {errorModal && (
              <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
                <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                <Text className="ml-2 flex-1 text-sm text-red-600">{errorModal}</Text>
              </View>
            )}

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setModalItem(null)}
                className="flex-1 items-center rounded-xl border border-neutral-700 py-3.5"
              >
                <Text className="font-semibold text-neutral-300">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGuardar}
                disabled={guardando}
                className={`flex-1 items-center rounded-xl py-3.5 ${guardando ? 'bg-indigo-300' : 'bg-indigo-600'}`}
              >
                {guardando ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="font-semibold text-white">Guardar serie</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
