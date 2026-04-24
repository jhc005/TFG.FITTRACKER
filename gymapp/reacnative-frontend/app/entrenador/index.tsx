import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SectionList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Clipboard,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../api/authApi';
import { getEntrenadorPerfil, getMisUsuarios } from '../../api/entrenadorApi';
import {
  getMisEjercicios,
  crearEjercicio,
  actualizarEjercicio,
  eliminarEjercicio,
  getMisRecetas,
  crearReceta,
  actualizarReceta,
  eliminarReceta,
  type EjercicioPayload,
  type RecetaPayload,
} from '../../api/clienteApi';
import { useAuthStore } from '../../store/store';
import type {
  EntrenadorResponse,
  UsuarioResponse,
  EjercicioResponse,
  RecetaResponse,
  TipoReceta,
  ObjetivoReceta,
} from '../../types';

type Tab = 'clientes' | 'ejercicios' | 'recetas';

const TIPOS_RECETA: { valor: TipoReceta; etiqueta: string }[] = [
  { valor: 'desayuno', etiqueta: 'Desayuno' },
  { valor: 'comida', etiqueta: 'Comida' },
  { valor: 'cena', etiqueta: 'Cena' },
  { valor: 'snack', etiqueta: 'Snack' },
];

const OBJETIVOS_RECETA: { valor: ObjetivoReceta; etiqueta: string }[] = [
  { valor: 'volumen', etiqueta: 'Volumen' },
  { valor: 'definicion', etiqueta: 'Definición' },
  { valor: 'ambos', etiqueta: 'Ambos' },
];

export default function EntrenadorHome() {
  const router = useRouter();
  const { token, userId, clearAuth } = useAuthStore();

  const [tab, setTab] = useState<Tab>('clientes');
  const [entrenador, setEntrenador] = useState<EntrenadorResponse | null>(null);
  const [clientes, setClientes] = useState<UsuarioResponse[]>([]);
  const [ejercicios, setEjercicios] = useState<EjercicioResponse[]>([]);
  const [recetas, setRecetas] = useState<RecetaResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Modal ejercicio ──────────────────────────────────────────────────────────
  const [modalEj, setModalEj] = useState(false);
  const [ejEditando, setEjEditando] = useState<EjercicioResponse | null>(null);
  const [ejNombre, setEjNombre] = useState('');
  const [ejDescripcion, setEjDescripcion] = useState('');
  const [ejVideoUrl, setEjVideoUrl] = useState('');
  const [guardandoEj, setGuardandoEj] = useState(false);
  const [errorEj, setErrorEj] = useState<string | null>(null);

  // ── Modal receta ─────────────────────────────────────────────────────────────
  const [modalRec, setModalRec] = useState(false);
  const [recEditando, setRecEditando] = useState<RecetaResponse | null>(null);
  const [recNombre, setRecNombre] = useState('');
  const [recTipo, setRecTipo] = useState<TipoReceta | null>(null);
  const [recObjetivo, setRecObjetivo] = useState<ObjetivoReceta | null>(null);
  const [recProteinas, setRecProteinas] = useState('');
  const [recCarbos, setRecCarbos] = useState('');
  const [recGrasas, setRecGrasas] = useState('');
  const [recCalorias, setRecCalorias] = useState('');
  const [recInstrucciones, setRecInstrucciones] = useState('');
  const [recFotoUrl, setRecFotoUrl] = useState('');
  const [guardandoRec, setGuardandoRec] = useState(false);
  const [errorRec, setErrorRec] = useState<string | null>(null);

  // ── Carga de datos ───────────────────────────────────────────────────────────

  const cargarDatos = useCallback(async () => {
    if (!token || !userId) return;
    try {
      setError(null);
      const [perfil, usuarios, ejs, recs] = await Promise.all([
        getEntrenadorPerfil(userId, token),
        getMisUsuarios(token),
        getMisEjercicios(token),
        getMisRecetas(token),
      ]);
      setEntrenador(perfil);
      setClientes(usuarios);
      setEjercicios(ejs);
      setRecetas(recs);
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
    nombre.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();

  // ── Handlers ejercicios ──────────────────────────────────────────────────────

  const abrirModalEjercicio = (ej?: EjercicioResponse) => {
    setEjEditando(ej ?? null);
    setEjNombre(ej?.nombre ?? '');
    setEjDescripcion(ej?.descripcion ?? '');
    setEjVideoUrl(ej?.videoUrl ?? '');
    setErrorEj(null);
    setModalEj(true);
  };

  const handleGuardarEjercicio = async () => {
    if (!ejNombre.trim()) { setErrorEj('El nombre es obligatorio'); return; }
    if (!token) return;
    setGuardandoEj(true);
    setErrorEj(null);
    const payload: EjercicioPayload = {
      nombre: ejNombre.trim(),
      descripcion: ejDescripcion.trim() || undefined,
      videoUrl: ejVideoUrl.trim() || undefined,
    };
    try {
      if (ejEditando) {
        const actualizado = await actualizarEjercicio(ejEditando.id, payload, token);
        setEjercicios((prev: EjercicioResponse[]) => prev.map((e) => e.id === actualizado.id ? actualizado : e));
      } else {
        const nuevo = await crearEjercicio(payload, token);
        setEjercicios((prev: EjercicioResponse[]) => [...prev, nuevo]);
      }
      setModalEj(false);
    } catch {
      setErrorEj('No se pudo guardar el ejercicio. Inténtalo de nuevo.');
    } finally {
      setGuardandoEj(false);
    }
  };

  const handleEliminarEjercicio = (ej: EjercicioResponse) => {
    Alert.alert('Eliminar ejercicio', `¿Eliminar "${ej.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          if (!token) return;
          try {
            await eliminarEjercicio(ej.id, token);
            setEjercicios((prev: EjercicioResponse[]) => prev.filter((e) => e.id !== ej.id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar el ejercicio.');
          }
        },
      },
    ]);
  };

  // ── Handlers recetas ─────────────────────────────────────────────────────────

  const abrirModalReceta = (rec?: RecetaResponse) => {
    setRecEditando(rec ?? null);
    setRecNombre(rec?.nombre ?? '');
    setRecTipo(rec?.tipo ?? null);
    setRecObjetivo(rec?.objetivoApto ?? null);
    setRecProteinas(rec?.proteinas != null ? String(rec.proteinas) : '');
    setRecCarbos(rec?.carbohidratos != null ? String(rec.carbohidratos) : '');
    setRecGrasas(rec?.grasas != null ? String(rec.grasas) : '');
    setRecCalorias(rec?.calorias_totales != null ? String(rec.calorias_totales) : '');
    setRecInstrucciones(rec?.instrucciones ?? '');
    setRecFotoUrl(rec?.fotoUrl ?? '');
    setErrorRec(null);
    setModalRec(true);
  };

  const handleGuardarReceta = async () => {
    if (!recNombre.trim()) { setErrorRec('El nombre es obligatorio'); return; }
    if (!recTipo) { setErrorRec('Selecciona el tipo de receta'); return; }
    if (!recObjetivo) { setErrorRec('Selecciona el objetivo'); return; }
    if (!token) return;
    setGuardandoRec(true);
    setErrorRec(null);
    const payload: RecetaPayload = {
      nombre: recNombre.trim(),
      tipo: recTipo,
      objetivoApto: recObjetivo,
      proteinas: recProteinas ? Number(recProteinas) : undefined,
      carbohidratos: recCarbos ? Number(recCarbos) : undefined,
      grasas: recGrasas ? Number(recGrasas) : undefined,
      calorias_totales: recCalorias ? Number(recCalorias) : undefined,
      instrucciones: recInstrucciones.trim() || undefined,
      fotoUrl: recFotoUrl.trim() || undefined,
    };
    try {
      if (recEditando) {
        const actualizada = await actualizarReceta(recEditando.id, payload, token);
        setRecetas((prev: RecetaResponse[]) => prev.map((r) => r.id === actualizada.id ? actualizada : r));
      } else {
        const nueva = await crearReceta(payload, token);
        setRecetas((prev: RecetaResponse[]) => [...prev, nueva]);
      }
      setModalRec(false);
    } catch {
      setErrorRec('No se pudo guardar la receta. Inténtalo de nuevo.');
    } finally {
      setGuardandoRec(false);
    }
  };

  const handleEliminarReceta = (rec: RecetaResponse) => {
    Alert.alert('Eliminar receta', `¿Eliminar "${rec.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          if (!token) return;
          try {
            await eliminarReceta(rec.id, token);
            setRecetas((prev: RecetaResponse[]) => prev.filter((r) => r.id !== rec.id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la receta.');
          }
        },
      },
    ]);
  };

  // ── Render ───────────────────────────────────────────────────────────────────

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

      <View className="flex-1 bg-gray-50">
        {/* Perfil + código (fijo en la parte superior) */}
        <View className="bg-white px-4 pt-5 pb-3 shadow-sm">
          <View className="mb-4 flex-row items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-indigo-100">
              <Text className="text-lg font-bold text-indigo-600">
                {entrenador ? iniciales(entrenador.nombre) : '?'}
              </Text>
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-medium uppercase tracking-wide text-gray-400">Entrenador</Text>
              <Text className="text-lg font-bold text-gray-900">{entrenador?.nombre ?? '—'}</Text>
            </View>
          </View>

          {/* Código de acceso */}
          <View className="mb-4 flex-row items-center rounded-2xl bg-indigo-600 px-4 py-3">
            <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-wide text-indigo-200">
                Código para clientes
              </Text>
              <Text className="mt-0.5 text-2xl font-bold tracking-widest text-white">
                {entrenador?.codigoAcceso ?? '--------'}
              </Text>
            </View>
            <TouchableOpacity onPress={copiarCodigo} className="items-center justify-center rounded-xl bg-white/20 p-3">
              <Ionicons name="copy-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Tab bar */}
          <View className="flex-row">
            {([
              ['clientes', 'people-outline', `Clientes (${clientes.length})`],
              ['ejercicios', 'barbell-outline', `Ejercicios (${ejercicios.length})`],
              ['recetas', 'nutrition-outline', `Recetas (${recetas.length})`],
            ] as [Tab, string, string][]).map(([key, icon, label]) => (
              <TouchableOpacity
                key={key}
                onPress={() => setTab(key)}
                className={`flex-1 items-center border-b-2 pb-2 pt-1 ${
                  tab === key ? 'border-indigo-600' : 'border-transparent'
                }`}
              >
                <Ionicons name={icon as any} size={16} color={tab === key ? '#4F46E5' : '#9CA3AF'} />
                <Text
                  className={`mt-0.5 text-center text-xs font-semibold ${
                    tab === key ? 'text-indigo-600' : 'text-gray-400'
                  }`}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Contenido de cada tab */}
        {tab === 'clientes' && (
          <FlatList
            data={clientes}
            keyExtractor={(item) => item.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            ListEmptyComponent={
              <View className="items-center py-16">
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                <Text className="mt-4 text-center text-gray-400">
                  Aún no tienes clientes vinculados.{'\n'}Comparte tu código para que se unan.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <ClienteCard
                cliente={item}
                onPress={() => router.push(`/entrenador/cliente/${item.id}` as any)}
              />
            )}
          />
        )}

        {tab === 'ejercicios' && (
          <FlatList
            data={ejercicios}
            keyExtractor={(e) => String(e.id)}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            ListHeaderComponent={
              <TouchableOpacity
                onPress={() => abrirModalEjercicio()}
                className="mb-4 flex-row items-center justify-center rounded-2xl bg-indigo-600 py-3 gap-2"
              >
                <Ionicons name="add" size={20} color="white" />
                <Text className="font-semibold text-white">Nuevo ejercicio</Text>
              </TouchableOpacity>
            }
            ListEmptyComponent={
              <View className="items-center py-12">
                <Ionicons name="barbell-outline" size={48} color="#9CA3AF" />
                <Text className="mt-4 text-center text-gray-400">
                  Aún no tienes ejercicios.{'\n'}Crea el primero para poder usarlo en las rutinas.
                </Text>
              </View>
            }
            renderItem={({ item: ej }) => (
              <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
                <View className="flex-row items-start">
                  <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                    <Ionicons name="fitness-outline" size={20} color="#4F46E5" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900">{ej.nombre}</Text>
                    {ej.descripcion ? (
                      <Text className="mt-0.5 text-xs text-gray-400" numberOfLines={2}>{ej.descripcion}</Text>
                    ) : null}
                    {ej.videoUrl ? (
                      <Text className="mt-0.5 text-xs text-indigo-500" numberOfLines={1}>{ej.videoUrl}</Text>
                    ) : null}
                  </View>
                  <View className="ml-2 flex-row gap-2">
                    <TouchableOpacity onPress={() => abrirModalEjercicio(ej)} className="p-1">
                      <Ionicons name="pencil-outline" size={18} color="#4F46E5" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleEliminarEjercicio(ej)} className="p-1">
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          />
        )}

        {tab === 'recetas' && (
          <SectionList
            sections={(['desayuno', 'comida', 'cena', 'snack'] as const)
              .map((tipo) => ({
                tipo,
                title: { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Snack' }[tipo],
                data: recetas.filter((r: RecetaResponse) => r.tipo === tipo),
              }))
              .filter((s) => s.data.length > 0)}
            keyExtractor={(r) => String(r.id)}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#4F46E5']} />}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            ListHeaderComponent={
              <TouchableOpacity
                onPress={() => abrirModalReceta()}
                className="mb-4 flex-row items-center justify-center rounded-2xl bg-indigo-600 py-3 gap-2"
              >
                <Ionicons name="add" size={20} color="white" />
                <Text className="font-semibold text-white">Nueva receta</Text>
              </TouchableOpacity>
            }
            ListEmptyComponent={
              <View className="items-center py-12">
                <Ionicons name="nutrition-outline" size={48} color="#9CA3AF" />
                <Text className="mt-4 text-center text-gray-400">
                  Aún no tienes recetas.{'\n'}Crea la primera para poder asignarla a la dieta de tus clientes.
                </Text>
              </View>
            }
            renderSectionHeader={({ section }: { section: { title: string } }) => (
              <View className="mb-3 mt-2 flex-row items-center gap-2">
                <View className="h-px flex-1 bg-gray-200" />
                <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  {section.title}
                </Text>
                <View className="h-px flex-1 bg-gray-200" />
              </View>
            )}
            renderItem={({ item: rec }: { item: RecetaResponse }) => (
              <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
                <View className="flex-row items-start">
                  <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-green-100">
                    <Ionicons name="nutrition-outline" size={20} color="#16A34A" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900">{rec.nombre}</Text>
                    <Text className="mt-0.5 text-xs text-gray-400 capitalize">
                      {rec.objetivoApto}{rec.calorias_totales ? ` · ${rec.calorias_totales} kcal` : ''}
                    </Text>
                    {(rec.proteinas || rec.carbohidratos || rec.grasas) ? (
                      <View className="mt-1.5 flex-row gap-2">
                        {rec.proteinas != null && (
                          <Text className="text-xs text-gray-500">P: {rec.proteinas}g</Text>
                        )}
                        {rec.carbohidratos != null && (
                          <Text className="text-xs text-gray-500">C: {rec.carbohidratos}g</Text>
                        )}
                        {rec.grasas != null && (
                          <Text className="text-xs text-gray-500">G: {rec.grasas}g</Text>
                        )}
                      </View>
                    ) : null}
                  </View>
                  <View className="ml-2 flex-row gap-2">
                    <TouchableOpacity onPress={() => abrirModalReceta(rec)} className="p-1">
                      <Ionicons name="pencil-outline" size={18} color="#4F46E5" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleEliminarReceta(rec)} className="p-1">
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          />
        )}
      </View>

      {/* ── Modal Ejercicio ─────────────────────────────────────────────────── */}
      <Modal visible={modalEj} animationType="slide" transparent onRequestClose={() => setModalEj(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white p-6">
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">
                {ejEditando ? 'Editar ejercicio' : 'Nuevo ejercicio'}
              </Text>
              <TouchableOpacity onPress={() => setModalEj(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <Text className="mb-2 text-sm font-medium text-gray-700">Nombre *</Text>
            <TextInput
              value={ejNombre}
              onChangeText={(t) => { setEjNombre(t); setErrorEj(null); }}
              placeholder="Ej. Press banca"
              placeholderTextColor="#9CA3AF"
              className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
            />

            <Text className="mb-2 text-sm font-medium text-gray-700">Descripción (opcional)</Text>
            <TextInput
              value={ejDescripcion}
              onChangeText={setEjDescripcion}
              placeholder="Describe cómo se realiza el ejercicio..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
              style={{ textAlignVertical: 'top' }}
            />

            <Text className="mb-2 text-sm font-medium text-gray-700">URL de vídeo (opcional)</Text>
            <TextInput
              value={ejVideoUrl}
              onChangeText={setEjVideoUrl}
              placeholder="https://youtube.com/..."
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="url"
              className="mb-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
            />

            {errorEj && (
              <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
                <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                <Text className="ml-2 flex-1 text-sm text-red-600">{errorEj}</Text>
              </View>
            )}

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={() => setModalEj(false)} className="flex-1 items-center rounded-xl border border-gray-200 py-3">
                <Text className="font-semibold text-gray-600">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleGuardarEjercicio}
                disabled={guardandoEj}
                className={`flex-1 items-center rounded-xl py-3 ${guardandoEj ? 'bg-indigo-300' : 'bg-indigo-600'}`}
              >
                {guardandoEj
                  ? <ActivityIndicator color="white" size="small" />
                  : <Text className="font-semibold text-white">Guardar</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Modal Receta ────────────────────────────────────────────────────── */}
      <Modal visible={modalRec} animationType="slide" transparent onRequestClose={() => setModalRec(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-white" style={{ maxHeight: '90%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24 }}>
              <View className="mb-5 flex-row items-center justify-between">
                <Text className="text-lg font-bold text-gray-900">
                  {recEditando ? 'Editar receta' : 'Nueva receta'}
                </Text>
                <TouchableOpacity onPress={() => setModalRec(false)}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Nombre */}
              <Text className="mb-2 text-sm font-medium text-gray-700">Nombre *</Text>
              <TextInput
                value={recNombre}
                onChangeText={(t) => { setRecNombre(t); setErrorRec(null); }}
                placeholder="Ej. Tortilla de avena"
                placeholderTextColor="#9CA3AF"
                className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
              />

              {/* Tipo */}
              <Text className="mb-2 text-sm font-medium text-gray-700">Tipo *</Text>
              <View className="mb-4 flex-row gap-2">
                {TIPOS_RECETA.map((t) => (
                  <TouchableOpacity
                    key={t.valor}
                    onPress={() => { setRecTipo(t.valor); setErrorRec(null); }}
                    className={`flex-1 items-center rounded-xl border py-2.5 ${
                      recTipo === t.valor ? 'border-indigo-600 bg-indigo-600' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <Text className={`text-xs font-semibold ${recTipo === t.valor ? 'text-white' : 'text-gray-600'}`}>
                      {t.etiqueta}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Objetivo */}
              <Text className="mb-2 text-sm font-medium text-gray-700">Objetivo *</Text>
              <View className="mb-4 flex-row gap-2">
                {OBJETIVOS_RECETA.map((o) => (
                  <TouchableOpacity
                    key={o.valor}
                    onPress={() => { setRecObjetivo(o.valor); setErrorRec(null); }}
                    className={`flex-1 items-center rounded-xl border py-2.5 ${
                      recObjetivo === o.valor ? 'border-indigo-600 bg-indigo-600' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <Text className={`text-xs font-semibold ${recObjetivo === o.valor ? 'text-white' : 'text-gray-600'}`}>
                      {o.etiqueta}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Macros */}
              <Text className="mb-2 text-sm font-medium text-gray-700">Macronutrientes (g) — opcional</Text>
              <View className="mb-4 flex-row gap-2">
                {([
                  [recProteinas, setRecProteinas, 'Prot.'],
                  [recCarbos, setRecCarbos, 'Carb.'],
                  [recGrasas, setRecGrasas, 'Gras.'],
                  [recCalorias, setRecCalorias, 'kcal'],
                ] as [string, (v: string) => void, string][]).map(([val, setter, label]) => (
                  <View key={label} className="flex-1">
                    <Text className="mb-1 text-center text-xs text-gray-400">{label}</Text>
                    <TextInput
                      value={val}
                      onChangeText={setter}
                      placeholder="0"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                      className="rounded-xl border border-gray-200 bg-gray-50 px-2 py-3 text-center text-gray-900"
                    />
                  </View>
                ))}
              </View>

              {/* Instrucciones */}
              <Text className="mb-2 text-sm font-medium text-gray-700">Instrucciones (opcional)</Text>
              <TextInput
                value={recInstrucciones}
                onChangeText={setRecInstrucciones}
                placeholder="Pasos para preparar la receta..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                className="mb-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
                style={{ textAlignVertical: 'top' }}
              />

              {/* Foto URL */}
              <Text className="mb-2 text-sm font-medium text-gray-700">URL de foto (opcional)</Text>
              <TextInput
                value={recFotoUrl}
                onChangeText={setRecFotoUrl}
                placeholder="https://..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="url"
                className="mb-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
              />

              {errorRec && (
                <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
                  <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                  <Text className="ml-2 flex-1 text-sm text-red-600">{errorRec}</Text>
                </View>
              )}

              <View className="flex-row gap-3">
                <TouchableOpacity onPress={() => setModalRec(false)} className="flex-1 items-center rounded-xl border border-gray-200 py-3">
                  <Text className="font-semibold text-gray-600">Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleGuardarReceta}
                  disabled={guardandoRec}
                  className={`flex-1 items-center rounded-xl py-3 ${guardandoRec ? 'bg-indigo-300' : 'bg-indigo-600'}`}
                >
                  {guardandoRec
                    ? <ActivityIndicator color="white" size="small" />
                    : <Text className="font-semibold text-white">Guardar</Text>
                  }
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

function ClienteCard({
  cliente,
  onPress,
}: {
  readonly cliente: UsuarioResponse;
  readonly onPress: () => void;
}) {
  const iniciales = cliente.nombre
    .split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();

  const fecha = new Date(cliente.fechaRegistro).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mb-3 flex-row items-center rounded-2xl bg-white p-4 shadow-sm"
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
