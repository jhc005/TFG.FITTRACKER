import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../api/authApi';
import {
  getMiPerfil,
  getMiEntrenador,
  getMiDieta,
  getRecetasEntrenador,
  getRutinasEntrenador,
  getMiActividadDiaria,
  crearActividadDiaria,
  actualizarActividadDiaria,
  actualizarUsuario,
  type ActividadDiaria,
  type Objetivo,
} from '../../api/usuarioApi';
import { useAuthStore } from '../../store/store';
import type {
  UsuarioResponse,
  RutinaResponse,
  MiDietaResponse,
  RecetaResponse,
  ActividadDiariaResponse,
  DiaSemana,
  TipoReceta,
  SexoUsuario,
  NivelActividad,
} from '../../types';


type Tab = 'perfil' | 'rutinas' | 'comidas' | 'actividad';

const DIAS: { valor: DiaSemana; label: string; short: string }[] = [
  { valor: 'lunes', label: 'Lunes', short: 'L' },
  { valor: 'martes', label: 'Martes', short: 'M' },
  { valor: 'miercoles', label: 'Miércoles', short: 'X' },
  { valor: 'jueves', label: 'Jueves', short: 'J' },
  { valor: 'viernes', label: 'Viernes', short: 'V' },
  { valor: 'sabado', label: 'Sábado', short: 'S' },
  { valor: 'domingo', label: 'Domingo', short: 'D' },
];

const TIPOS_COMIDA: { valor: TipoReceta; label: string; icon: string }[] = [
  { valor: 'desayuno', label: 'Desayuno', icon: 'sunny-outline' },
  { valor: 'comida', label: 'Comida', icon: 'restaurant-outline' },
  { valor: 'cena', label: 'Cena', icon: 'moon-outline' },
  { valor: 'snack', label: 'Snack', icon: 'cafe-outline' },
];

const ACTIVIDADES: { valor: NivelActividad; label: string }[] = [
  { valor: 'sedentario', label: 'Sedentario' },
  { valor: 'ligero', label: 'Ligero' },
  { valor: 'moderado', label: 'Moderado' },
  { valor: 'activo', label: 'Activo' },
  { valor: 'muy_activo', label: 'Muy activo' },
];

const LABEL_ACTIVIDAD: Record<NivelActividad, string> = {
  sedentario: 'Sedentario',
  ligero: 'Ligero',
  moderado: 'Moderado',
  activo: 'Activo',
  muy_activo: 'Muy activo',
};

const LABEL_SEXO: Record<SexoUsuario, string> = {
  masculino: 'Masculino',
  femenino: 'Femenino',
  otro: 'Otro',
};

function getDiaHoy(): DiaSemana {
  const map: DiaSemana[] = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  return map[new Date().getDay()];
}

function fechaHoy() {
  return new Date().toISOString().split('T')[0];
}

// Handles both ISO string and Jackson array format [year, month, day, ...]
function fechaMatchesDate(fecha: string | number[] | null | undefined, dateStr: string): boolean {
  if (!fecha) return false;
  if (Array.isArray(fecha)) {
    const [year, month, day] = fecha as number[];
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${year}-${pad(month)}-${pad(day)}` === dateStr;
  }
  return String(fecha).startsWith(dateStr);
}

function fechaMatchesToday(fecha: string | number[] | null | undefined): boolean {
  return fechaMatchesDate(fecha, fechaHoy());
}

function stepsToKm(steps: number) {
  return +(steps * 0.00075).toFixed(2);
}

function stepsToCal(steps: number) {
  return Math.round(steps * 0.04);
}

export default function UsuarioHome() {
  const router = useRouter();
  const { token, userId, clearAuth } = useAuthStore();

  const [tab, setTab] = useState<Tab>('perfil');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [perfil, setPerfil] = useState<UsuarioResponse | null>(null);
  const [entrenadorId, setEntrenadorId] = useState<string | null>(null);
  const [rutinas, setRutinas] = useState<RutinaResponse[]>([]);
  const [dieta, setDieta] = useState<MiDietaResponse[]>([]);
  const [recetas, setRecetas] = useState<RecetaResponse[]>([]);
  const [actividades, setActividades] = useState<ActividadDiariaResponse[]>([]);

  const [diaSeleccionado, setDiaSeleccionado] = useState<DiaSemana>(getDiaHoy());
  const [pasosInput, setPasosInput] = useState('');
  const [guardandoPasos, setGuardandoPasos] = useState(false);

  // Modal editar perfil
  const [modalPerfil, setModalPerfil] = useState(false);
  const [editNombre, setEditNombre] = useState('');
  const [editFotoUrl, setEditFotoUrl] = useState('');
  const [editPeso, setEditPeso] = useState('');
  const [editAltura, setEditAltura] = useState('');
  const [editEdad, setEditEdad] = useState('');
  const [editActividad, setEditActividad] = useState<NivelActividad | null>(null);
  const [editObjetivo, setEditObjetivo] = useState<Objetivo | null>(null);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    if (!token || !userId) return;
    setError(null);
    try {
      const [userPerfil, vinculacion] = await Promise.all([
        getMiPerfil(userId, token),
        getMiEntrenador(token),
      ]);
      setPerfil(userPerfil);

      const entId = vinculacion?.entrenadorId ?? null;
      setEntrenadorId(entId);

      if (entId) {
        try {
          const [ruts, dietaEntries, recs, acts] = await Promise.all([
            getRutinasEntrenador(entId, token),
            getMiDieta(userId, token),
            getRecetasEntrenador(entId, token),
            getMiActividadDiaria(userId, token),
          ]);
          setRutinas(ruts);
          setDieta(dietaEntries);
          setRecetas(recs);
          setActividades(acts);
          const actHoy = acts.find((a) => fechaMatchesToday(a.fecha));
          if (actHoy?.pasos != null) setPasosInput(String(actHoy.pasos));
        } catch {
          // Trainer content failed but link state is already set correctly
        }
      }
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

  const abrirModalPerfil = () => {
    setEditNombre(perfil?.nombre ?? '');
    setEditFotoUrl(perfil?.fotoUrl ?? '');
    setEditPeso(perfil?.peso != null ? String(perfil.peso) : '');
    setEditAltura(perfil?.altura != null ? String(perfil.altura) : '');
    setEditEdad(perfil?.edad != null ? String(perfil.edad) : '');
    setEditActividad(perfil?.actividadDiaria ?? null);
    setEditObjetivo(perfil?.objetivo ?? null);
    setErrorPerfil(null);
    setModalPerfil(true);
  };

  const handleGuardarPerfil = async () => {
    if (!editNombre.trim()) { setErrorPerfil('El nombre es obligatorio'); return; }
    if (!token || !userId) return;
    setGuardandoPerfil(true);
    setErrorPerfil(null);
    try {
      const updated = await actualizarUsuario(
        userId,
        {
          nombre: editNombre.trim(),
          fotoUrl: editFotoUrl.trim() || null,
          peso: editPeso ? Number(editPeso) : undefined,
          altura: editAltura ? Number(editAltura) : undefined,
          edad: editEdad ? Number(editEdad) : undefined,
          actividadDiaria: editActividad as ActividadDiaria ?? undefined,
          objetivo: editObjetivo ?? undefined,
        },
        token
      );
      setPerfil(updated);
      setModalPerfil(false);
    } catch {
      setErrorPerfil('No se pudo guardar el perfil.');
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const handleGuardarActividad = async () => {
    if (!token || !userId) return;
    const pasos = Math.max(0, parseInt(pasosInput) || 0);
    setGuardandoPasos(true);
    try {
      const km = stepsToKm(pasos);
      const cal = stepsToCal(pasos);
      const actHoy = actividades.find((a) => fechaMatchesToday(a.fecha));
      let updated: ActividadDiariaResponse;
      if (actHoy) {
        updated = await actualizarActividadDiaria(actHoy.id, { usuarioId: userId, pasos, kmRecorridos: km, caloriasGastadas: cal }, token);
        setActividades((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      } else {
        updated = await crearActividadDiaria({ usuarioId: userId, pasos, kmRecorridos: km, caloriasGastadas: cal }, token);
        setActividades((prev) => [...prev, updated]);
      }
      Alert.alert('Guardado', 'Actividad de hoy actualizada.');
    } catch {
      Alert.alert('Error', 'No se pudo guardar la actividad.');
    } finally {
      setGuardandoPasos(false);
    }
  };

  const recetaMap = new Map(recetas.map((r) => [r.id, r]));
  const comidasDelDia = dieta.filter((d) => d.diaSemana === diaSeleccionado);

  const chart7Days = (() => {
    const dayLetters = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const act = actividades.find((a) => fechaMatchesDate(a.fecha, dateStr));
      return { label: dayLetters[d.getDay()], value: act?.pasos ?? 0 };
    });
  })();

  const actHoy = actividades.find((a) => fechaMatchesToday(a.fecha));
  const pasosActuales = parseInt(pasosInput) || 0;

  const iniciales = (nombre: string) =>
    nombre.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';

  // ── Render ───────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <>
        <Stack.Screen options={headerOpts(handleLogout)} />
        <View className="flex-1 items-center justify-center bg-gray-50">
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen options={headerOpts(handleLogout)} />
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
      <Stack.Screen options={headerOpts(handleLogout)} />

      <View className="flex-1 bg-gray-50">
        {/* Tab bar */}
        <View className="flex-row border-b border-gray-100 bg-white shadow-sm">
          {(
            [
              ['perfil', 'person-outline', 'Perfil'],
              ['rutinas', 'barbell-outline', 'Rutinas'],
              ['comidas', 'nutrition-outline', 'Comidas'],
              ['actividad', 'walk-outline', 'Actividad'],
            ] as [Tab, string, string][]
          ).map(([key, icon, label]) => (
            <TouchableOpacity
              key={key}
              onPress={() => setTab(key)}
              className={`flex-1 items-center border-b-2 pb-2 pt-3 ${
                tab === key ? 'border-indigo-600' : 'border-transparent'
              }`}
            >
              <Ionicons name={icon as any} size={20} color={tab === key ? '#4F46E5' : '#9CA3AF'} />
              <Text
                className={`mt-0.5 text-xs font-semibold ${
                  tab === key ? 'text-indigo-600' : 'text-gray-400'
                }`}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── PERFIL ─────────────────────────────────────────────────────────── */}
        {tab === 'perfil' && (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />
            }
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          >
            {/* Avatar + nombre + objetivo */}
            <View className="mb-4 items-center rounded-2xl bg-white p-6 shadow-sm">
              <View className="mb-3 h-20 w-20 items-center justify-center rounded-full bg-indigo-100">
                <Text className="text-2xl font-bold text-indigo-600">
                  {perfil ? iniciales(perfil.nombre) : '?'}
                </Text>
              </View>
              <Text className="text-xl font-bold text-gray-900">{perfil?.nombre ?? '—'}</Text>
              {perfil?.objetivo && (
                <View
                  className={`mt-2 rounded-full px-4 py-1 ${
                    perfil.objetivo === 'volumen' ? 'bg-blue-100' : 'bg-orange-100'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      perfil.objetivo === 'volumen' ? 'text-blue-600' : 'text-orange-600'
                    }`}
                  >
                    {perfil.objetivo === 'volumen' ? 'Volumen' : 'Definición'}
                  </Text>
                </View>
              )}
              {perfil?.caloriasObjetivo != null && (
                <View className="mt-3 flex-row items-center gap-1">
                  <Ionicons name="flame-outline" size={16} color="#6B7280" />
                  <Text className="text-sm text-gray-500">
                    <Text className="font-semibold text-gray-800">{perfil.caloriasObjetivo} kcal</Text>
                    {' '}objetivo diario
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={abrirModalPerfil}
                className="mt-4 flex-row items-center gap-2 rounded-xl bg-indigo-50 px-5 py-2.5"
              >
                <Ionicons name="pencil-outline" size={16} color="#4F46E5" />
                <Text className="font-semibold text-indigo-600">Editar perfil</Text>
              </TouchableOpacity>
            </View>

            {/* Stats */}
            <View className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
              <Text className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                Mis datos
              </Text>
              <View className="mb-2 flex-row gap-2">
                <StatCard label="Peso" value={perfil?.peso != null ? `${perfil.peso} kg` : '—'} icon="scale-outline" />
                <StatCard label="Altura" value={perfil?.altura != null ? `${perfil.altura} cm` : '—'} icon="body-outline" />
                <StatCard label="Edad" value={perfil?.edad != null ? `${perfil.edad} años` : '—'} icon="calendar-outline" />
              </View>
              <View className="flex-row gap-2">
                <StatCard label="Sexo" value={perfil?.sexo ? LABEL_SEXO[perfil.sexo] : '—'} icon="person-outline" />
                <StatCard
                  label="Actividad"
                  value={perfil?.actividadDiaria ? LABEL_ACTIVIDAD[perfil.actividadDiaria] : '—'}
                  icon="pulse-outline"
                />
              </View>
            </View>

            {/* Asistente nutricional IA */}
            <TouchableOpacity
              onPress={() => router.push('/usuario/chat-nutricion' as any)}
              className="mb-4 flex-row items-center rounded-2xl bg-white p-4 shadow-sm"
            >
              <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
                <Ionicons name="sparkles" size={22} color="#4F46E5" />
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-gray-900">Asistente nutricional IA</Text>
                <Text className="mt-0.5 text-xs text-gray-400">
                  Envía una foto de un plato y descubre sus macros
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>

            {!entrenadorId && (
              <View className="rounded-2xl bg-amber-50 p-4">
                <View className="flex-row items-center gap-2">
                  <Ionicons name="warning-outline" size={20} color="#D97706" />
                  <Text className="font-semibold text-amber-700">Sin entrenador vinculado</Text>
                </View>
                <Text className="mt-1 text-xs text-amber-600">
                  Introduce el código de tu entrenador para acceder a rutinas y dieta personalizadas.
                </Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* ── RUTINAS ────────────────────────────────────────────────────────── */}
        {tab === 'rutinas' && (
          <FlatList
            data={rutinas}
            keyExtractor={(r) => String(r.id)}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />
            }
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            ListEmptyComponent={
              <View className="items-center py-20">
                <Ionicons name="barbell-outline" size={56} color="#D1D5DB" />
                <Text className="mt-4 text-center font-semibold text-gray-400">
                  {entrenadorId
                    ? 'Tu entrenador aún no ha creado rutinas.'
                    : 'Vincula un entrenador para ver tus rutinas.'}
                </Text>
              </View>
            }
            renderItem={({ item: rut }) => (
              <TouchableOpacity
                onPress={() =>
                  router.push(
                    `/usuario/rutina/${rut.id}?entrenadorId=${entrenadorId}&nombre=${encodeURIComponent(rut.nombre)}&nivel=${rut.nivel}` as any
                  )
                }
                className="mb-3 flex-row items-center rounded-2xl bg-white p-4 shadow-sm"
              >
                <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
                  <Text className="text-lg font-bold text-indigo-600">{rut.nivel}</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900">{rut.nombre}</Text>
                  <Text className="mt-0.5 text-xs text-gray-400">
                    Nivel {rut.nivel} · {rut.esPersonalizada ? 'Personalizada' : 'General'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          />
        )}

        {/* ── COMIDAS ────────────────────────────────────────────────────────── */}
        {tab === 'comidas' && (
          <View className="flex-1">
            {/* Selector de día */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="max-h-16 bg-white"
              contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10, gap: 6 }}
            >
              {DIAS.map((d) => (
                <TouchableOpacity
                  key={d.valor}
                  onPress={() => setDiaSeleccionado(d.valor)}
                  className={`rounded-xl px-4 py-1.5 ${
                    diaSeleccionado === d.valor ? 'bg-indigo-600' : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`text-center text-xs font-bold ${
                      diaSeleccionado === d.valor ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {d.short}
                  </Text>
                  <Text
                    className={`text-center text-xs ${
                      diaSeleccionado === d.valor ? 'text-indigo-200' : 'text-gray-400'
                    }`}
                  >
                    {d.label.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <ScrollView
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />
              }
              contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            >
              {!entrenadorId ? (
                <View className="items-center py-20">
                  <Ionicons name="nutrition-outline" size={56} color="#D1D5DB" />
                  <Text className="mt-4 text-center font-semibold text-gray-400">
                    Vincula un entrenador para ver tu plan nutricional.
                  </Text>
                </View>
              ) : comidasDelDia.length === 0 ? (
                <View className="items-center py-20">
                  <Ionicons name="restaurant-outline" size={56} color="#D1D5DB" />
                  <Text className="mt-4 text-center font-semibold text-gray-400">
                    Tu entrenador aún no ha asignado comidas para este día.
                  </Text>
                </View>
              ) : (
                TIPOS_COMIDA.map((tipo) => {
                  const meals = comidasDelDia
                    .map((d) => recetaMap.get(d.recetaId))
                    .filter((r): r is RecetaResponse => r?.tipo === tipo.valor);
                  if (meals.length === 0) return null;
                  return (
                    <View key={tipo.valor} className="mb-5">
                      <View className="mb-2 flex-row items-center gap-2">
                        <Ionicons name={tipo.icon as any} size={18} color="#4F46E5" />
                        <Text className="text-xs font-bold uppercase tracking-wider text-gray-500">
                          {tipo.label}
                        </Text>
                      </View>
                      {meals.map((rec) => (
                        <View key={rec.id} className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
                          <Text className="font-semibold text-gray-900">{rec.nombre}</Text>
                          {rec.instrucciones ? (
                            <Text className="mt-1 text-xs text-gray-400" numberOfLines={2}>
                              {rec.instrucciones}
                            </Text>
                          ) : null}
                          <View className="mt-2 flex-row flex-wrap gap-2">
                            {rec.calorias_totales != null && (
                              <MacroBadge label="kcal" value={rec.calorias_totales} color="orange" />
                            )}
                            {rec.proteinas != null && (
                              <MacroBadge label="Prot" value={`${rec.proteinas}g`} color="blue" />
                            )}
                            {rec.carbohidratos != null && (
                              <MacroBadge label="Carb" value={`${rec.carbohidratos}g`} color="green" />
                            )}
                            {rec.grasas != null && (
                              <MacroBadge label="Gras" value={`${rec.grasas}g`} color="yellow" />
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  );
                })
              )}
            </ScrollView>
          </View>
        )}

        {/* ── ACTIVIDAD ──────────────────────────────────────────────────────── */}
        {tab === 'actividad' && (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />
            }
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          >
            {/* Tarjeta de hoy */}
            <View className="mb-4 rounded-2xl bg-white p-5 shadow-sm">
              <Text className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                Actividad de hoy
              </Text>
              <View className="mb-4 flex-row items-end gap-3">
                <View className="flex-1">
                  <Text className="mb-1 text-xs text-gray-400">Pasos realizados</Text>
                  <TextInput
                    value={pasosInput}
                    onChangeText={setPasosInput}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-2xl font-bold text-gray-900"
                  />
                </View>
                <TouchableOpacity
                  onPress={handleGuardarActividad}
                  disabled={guardandoPasos}
                  className={`rounded-xl px-5 py-3.5 ${guardandoPasos ? 'bg-indigo-300' : 'bg-indigo-600'}`}
                >
                  {guardandoPasos ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="font-semibold text-white">Guardar</Text>
                  )}
                </TouchableOpacity>
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1 items-center rounded-xl bg-gray-50 py-3">
                  <Ionicons name="map-outline" size={22} color="#4F46E5" />
                  <Text className="mt-1 text-lg font-bold text-gray-900">
                    {actHoy?.kmRecorridos ?? stepsToKm(pasosActuales)}
                  </Text>
                  <Text className="text-xs text-gray-400">Kilómetros</Text>
                </View>
                <View className="flex-1 items-center rounded-xl bg-gray-50 py-3">
                  <Ionicons name="flame-outline" size={22} color="#EF4444" />
                  <Text className="mt-1 text-lg font-bold text-gray-900">
                    {actHoy?.caloriasGastadas ?? stepsToCal(pasosActuales)}
                  </Text>
                  <Text className="text-xs text-gray-400">Calorías</Text>
                </View>
              </View>
            </View>

            {/* Gráfica 7 días */}
            <View className="rounded-2xl bg-white p-5 shadow-sm">
              <Text className="mb-1 text-xs font-bold uppercase tracking-wider text-gray-400">
                Últimos 7 días
              </Text>
              <Text className="mb-4 text-xs text-gray-400">Pasos por día</Text>
              <BarChart
                data={chart7Days.map((d) => ({
                  value: d.value,
                  label: d.label,
                  frontColor: d.value > 0 ? '#4F46E5' : '#E5E7EB',
                  labelTextStyle: { color: '#9CA3AF', fontSize: 11 },
                }))}
                barWidth={28}
                spacing={14}
                barBorderRadius={6}
                yAxisThickness={0}
                xAxisThickness={1}
                xAxisColor="#E5E7EB"
                noOfSections={3}
                isAnimated
                hideRules
                hideYAxisText
                width={Dimensions.get('window').width - 82}
              />
            </View>
          </ScrollView>
        )}
      </View>

      {/* ── Modal Editar Perfil ──────────────────────────────────────────────── */}
      <Modal
        visible={modalPerfil}
        animationType="slide"
        transparent
        onRequestClose={() => setModalPerfil(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white" style={{ maxHeight: '92%' }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 24 }}
            >
              <View className="mb-5 flex-row items-center justify-between">
                <Text className="text-lg font-bold text-gray-900">Editar perfil</Text>
                <TouchableOpacity onPress={() => setModalPerfil(false)}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <Text className="mb-2 text-sm font-medium text-gray-700">Nombre *</Text>
              <TextInput
                value={editNombre}
                onChangeText={(t) => { setEditNombre(t); setErrorPerfil(null); }}
                placeholder="Tu nombre"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
              />

              <Text className="mb-2 text-sm font-medium text-gray-700">URL de foto (opcional)</Text>
              <TextInput
                value={editFotoUrl}
                onChangeText={setEditFotoUrl}
                placeholder="https://..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="url"
                className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
              />

              <View className="mb-4 flex-row gap-2">
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-gray-700">Peso (kg)</Text>
                  <TextInput
                    value={editPeso}
                    onChangeText={setEditPeso}
                    placeholder="70"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="decimal-pad"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-center text-gray-900"
                  />
                </View>
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-gray-700">Altura (cm)</Text>
                  <TextInput
                    value={editAltura}
                    onChangeText={setEditAltura}
                    placeholder="175"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-center text-gray-900"
                  />
                </View>
                <View className="flex-1">
                  <Text className="mb-2 text-sm font-medium text-gray-700">Edad</Text>
                  <TextInput
                    value={editEdad}
                    onChangeText={setEditEdad}
                    placeholder="25"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-center text-gray-900"
                  />
                </View>
              </View>

              <Text className="mb-2 text-sm font-medium text-gray-700">Nivel de actividad diaria</Text>
              <View className="mb-4 flex-row flex-wrap gap-2">
                {ACTIVIDADES.map((a) => (
                  <TouchableOpacity
                    key={a.valor}
                    onPress={() => setEditActividad(a.valor)}
                    className={`rounded-xl border px-3 py-2 ${
                      editActividad === a.valor
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        editActividad === a.valor ? 'text-white' : 'text-gray-600'
                      }`}
                    >
                      {a.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="mb-2 text-sm font-medium text-gray-700">Objetivo</Text>
              <View className="mb-4 flex-row gap-2">
                {(['volumen', 'definicion'] as const).map((obj) => (
                  <TouchableOpacity
                    key={obj}
                    onPress={() => setEditObjetivo(obj)}
                    className={`flex-1 items-center rounded-xl border py-2.5 ${
                      editObjetivo === obj
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        editObjetivo === obj ? 'text-white' : 'text-gray-600'
                      }`}
                    >
                      {obj === 'volumen' ? 'Volumen' : 'Definición'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Calorías objetivo (solo lectura) */}
              {perfil?.caloriasObjetivo != null && (
                <View className="mb-5 flex-row items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3">
                  <Ionicons name="flame-outline" size={18} color="#4F46E5" />
                  <Text className="flex-1 text-sm text-indigo-700">
                    Calorías objetivo:{' '}
                    <Text className="font-bold">{perfil.caloriasObjetivo} kcal</Text>
                    {' '}(se recalculan automáticamente)
                  </Text>
                </View>
              )}

              {errorPerfil && (
                <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
                  <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                  <Text className="ml-2 flex-1 text-sm text-red-600">{errorPerfil}</Text>
                </View>
              )}

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setModalPerfil(false)}
                  className="flex-1 items-center rounded-xl border border-gray-200 py-3"
                >
                  <Text className="font-semibold text-gray-600">Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleGuardarPerfil}
                  disabled={guardandoPerfil}
                  className={`flex-1 items-center rounded-xl py-3 ${guardandoPerfil ? 'bg-indigo-300' : 'bg-indigo-600'}`}
                >
                  {guardandoPerfil ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="font-semibold text-white">Guardar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ── Subcomponentes ────────────────────────────────────────────────────────────

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View className="flex-1 items-center rounded-xl bg-gray-50 p-3">
      <Ionicons name={icon as any} size={18} color="#4F46E5" />
      <Text className="mt-1 text-sm font-semibold text-gray-800" numberOfLines={1}>
        {value}
      </Text>
      <Text className="text-xs text-gray-400">{label}</Text>
    </View>
  );
}

function MacroBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: 'orange' | 'blue' | 'green' | 'yellow';
}) {
  const styles = {
    orange: { bg: 'bg-orange-100', text: 'text-orange-700' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-700' },
    green: { bg: 'bg-green-100', text: 'text-green-700' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  };
  const s = styles[color];
  return (
    <View className={`rounded-lg px-2 py-1 ${s.bg}`}>
      <Text className={`text-xs font-semibold ${s.text}`}>
        {label}: {value}
      </Text>
    </View>
  );
}


function headerOpts(onLogout: () => void) {
  return {
    title: 'Mi FitTracker',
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
