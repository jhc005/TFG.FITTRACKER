import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../store/store';
import {
  analizarReceta,
  getHistorialAnalisis,
  type AnalisisNutricionalResponse,
  type ImagenSubida,
} from '../../api/analisisNutricionalApi';

type MensajeUsuario = {
  tipo: 'usuario';
  id: string;
  fotoUri: string;
  texto?: string;
};

type MensajeIa = {
  tipo: 'ia';
  id: string;
  analisis: AnalisisNutricionalResponse;
};

type MensajePendiente = { tipo: 'pendiente'; id: string };

type Mensaje = MensajeUsuario | MensajeIa | MensajePendiente;

export default function ChatNutricionScreen() {
  const { token, userId } = useAuthStore();

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [imagenSeleccionada, setImagenSeleccionada] = useState<ImagenSubida | null>(null);
  const [texto, setTexto] = useState('');
  const listRef = useRef<FlatList<Mensaje>>(null);

  // ── Cargar historial ──────────────────────────────────────────────────
  useEffect(() => {
    if (!token || !userId) return;
    (async () => {
      try {
        const historial = await getHistorialAnalisis(userId, token);
        // El backend devuelve DESC (más reciente primero). Para la lista invertida
        // necesitamos el más reciente al PRINCIPIO del array (renderiza abajo).
        const msgs: Mensaje[] = [];
        for (const a of historial) {
          msgs.push({ tipo: 'ia', id: `ia-${a.id}`, analisis: a });
          msgs.push({
            tipo: 'usuario',
            id: `u-${a.id}`,
            fotoUri: a.fotoUrl,
            texto: a.mensajeUsuario ?? undefined,
          });
        }
        setMensajes(msgs);
      } catch {
        // historial vacío o error puntual: no bloqueamos la pantalla
      } finally {
        setCargando(false);
      }
    })();
  }, [token, userId]);

  // ── Imagen ────────────────────────────────────────────────────────────
  const elegirDeGaleria = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permisos', 'Necesitamos acceso a tu galería para seleccionar fotos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: false,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setImagenSeleccionada({
        uri: asset.uri,
        name: asset.fileName ?? `foto-${Date.now()}.jpg`,
        type: asset.mimeType ?? 'image/jpeg',
      });
    }
  };

  const tomarFoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permisos', 'Necesitamos acceso a la cámara para tomar fotos.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: false,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      setImagenSeleccionada({
        uri: asset.uri,
        name: asset.fileName ?? `foto-${Date.now()}.jpg`,
        type: asset.mimeType ?? 'image/jpeg',
      });
    }
  };

  const seleccionarImagen = () => {
    Alert.alert('Añadir foto', '¿De dónde quieres la imagen?', [
      { text: 'Cámara', onPress: tomarFoto },
      { text: 'Galería', onPress: elegirDeGaleria },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  // ── Enviar ────────────────────────────────────────────────────────────
  const enviar = async () => {
    if (!imagenSeleccionada || !token) return;
    if (enviando) return;

    const tempUserId = `u-temp-${Date.now()}`;
    const pendienteId = `p-${Date.now()}`;
    const fotoLocal = imagenSeleccionada;
    const textoActual = texto.trim();

    // Insertar al inicio (invertida → aparece abajo)
    setMensajes((prev) => [
      { tipo: 'pendiente', id: pendienteId },
      {
        tipo: 'usuario',
        id: tempUserId,
        fotoUri: fotoLocal.uri,
        texto: textoActual || undefined,
      },
      ...prev,
    ]);
    setImagenSeleccionada(null);
    setTexto('');
    setEnviando(true);

    try {
      const respuesta = await analizarReceta(fotoLocal, textoActual || undefined, token);
      setMensajes((prev) =>
        prev.map((m) =>
          m.id === pendienteId
            ? { tipo: 'ia', id: `ia-${respuesta.id}`, analisis: respuesta }
            : m
        )
      );
    } catch (err: any) {
      const status = err?.response?.status;
      const apiMsg = err?.response?.data?.error;

      // Limpiar pendiente y burbuja optimista
      setMensajes((prev) => prev.filter((m) => m.id !== pendienteId && m.id !== tempUserId));

      if (status === 429) {
        Alert.alert('Límite alcanzado', apiMsg ?? 'Has llegado al límite diario de 5 análisis.');
      } else if (status === 400) {
        Alert.alert('Imagen no válida', apiMsg ?? 'Revisa el formato o tamaño de la imagen.');
      } else if (status === 502) {
        Alert.alert('Servicio no disponible', apiMsg ?? 'El análisis no está disponible ahora mismo.');
      } else {
        Alert.alert('Error', 'No se pudo enviar la imagen. Inténtalo de nuevo.');
      }
    } finally {
      setEnviando(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────
  if (cargando) {
    return (
      <>
        <Stack.Screen options={headerOpts} />
        <View className="flex-1 items-center justify-center bg-black">
          <ActivityIndicator size="large" color="#DC2626" />
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={headerOpts} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        className="flex-1 bg-black"
      >
        {mensajes.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Ionicons name="chatbubble-ellipses-outline" size={64} color="#D1D5DB" />
            <Text className="mt-4 text-center font-semibold text-neutral-400">
              Envía una foto de tu plato
            </Text>
            <Text className="mt-2 text-center text-sm text-gray-400">
              Te diré los macronutrientes estimados (proteínas, carbohidratos, grasas y calorías).
            </Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={mensajes}
            keyExtractor={(m) => m.id}
            inverted
            contentContainerStyle={{ padding: 12 }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => <Burbuja mensaje={item} />}
          />
        )}

        {/* Input inferior */}
        <View className="border-t border-neutral-800 bg-neutral-900 p-3">
          {imagenSeleccionada && (
            <View className="mb-2 flex-row items-center rounded-xl bg-indigo-50 p-2">
              <Image
                source={{ uri: imagenSeleccionada.uri }}
                className="h-14 w-14 rounded-lg"
              />
              <Text className="ml-3 flex-1 text-xs text-indigo-700" numberOfLines={1}>
                Foto lista para enviar
              </Text>
              <TouchableOpacity
                onPress={() => setImagenSeleccionada(null)}
                className="rounded-full p-1"
              >
                <Ionicons name="close-circle" size={22} color="#EF4444" />
              </TouchableOpacity>
            </View>
          )}

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={seleccionarImagen}
              disabled={enviando}
              className={`h-11 w-11 items-center justify-center rounded-full ${
                enviando ? 'bg-neutral-700' : 'bg-indigo-100'
              }`}
            >
              <Ionicons
                name="camera"
                size={22}
                color={enviando ? '#9CA3AF' : '#DC2626'}
              />
            </TouchableOpacity>

            <TextInput
              value={texto}
              onChangeText={setTexto}
              placeholder={imagenSeleccionada ? 'Pregunta opcional...' : 'Añade una foto primero'}
              placeholderTextColor="#9CA3AF"
              editable={!enviando}
              multiline
              maxLength={500}
              className="max-h-24 flex-1 rounded-2xl border border-neutral-700 bg-black px-4 py-2.5 text-white"
            />

            <TouchableOpacity
              onPress={enviar}
              disabled={!imagenSeleccionada || enviando}
              className={`h-11 w-11 items-center justify-center rounded-full ${
                !imagenSeleccionada || enviando ? 'bg-indigo-300' : 'bg-indigo-600'
              }`}
            >
              {enviando ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="send" size={18} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

// ── Burbujas ────────────────────────────────────────────────────────────
function Burbuja({ mensaje }: { mensaje: Mensaje }) {
  if (mensaje.tipo === 'pendiente') {
    return (
      <View className="mb-3 mr-12 self-start rounded-2xl rounded-tl-sm bg-neutral-900 p-4 shadow-sm">
        <View className="flex-row items-center gap-2">
          <ActivityIndicator size="small" color="#DC2626" />
          <Text className="text-sm text-neutral-400">Analizando la imagen…</Text>
        </View>
      </View>
    );
  }

  if (mensaje.tipo === 'usuario') {
    return (
      <View className="mb-3 ml-12 max-w-[80%] self-end rounded-2xl rounded-tr-sm bg-indigo-600 p-2.5">
        <Image
          source={{ uri: mensaje.fotoUri }}
          className="h-44 w-44 rounded-xl"
          resizeMode="cover"
        />
        {mensaje.texto ? (
          <Text className="mt-2 px-1 text-sm text-white">{mensaje.texto}</Text>
        ) : null}
      </View>
    );
  }

  // mensaje.tipo === 'ia'
  const a = mensaje.analisis;
  return (
    <View className="mb-3 mr-12 max-w-[88%] self-start rounded-2xl rounded-tl-sm bg-neutral-900 p-4 shadow-sm">
      <View className="mb-2 flex-row items-center gap-2">
        <View className="h-7 w-7 items-center justify-center rounded-full bg-indigo-100">
          <Ionicons name="sparkles" size={14} color="#DC2626" />
        </View>
        <Text className="flex-1 text-base font-bold text-white" numberOfLines={2}>
          {a.nombrePlato ?? 'Análisis'}
        </Text>
        {a.confianza != null && (
          <View className="rounded-full bg-neutral-800 px-2 py-0.5">
            <Text className="text-[10px] font-semibold text-neutral-400">
              {Math.round(a.confianza * 100)}%
            </Text>
          </View>
        )}
      </View>

      {/* Grid 2x2 macros */}
      <View className="mb-2 flex-row flex-wrap">
        <MacroCelda label="Proteínas" value={a.proteinas} unit="g" color="blue" />
        <MacroCelda label="Carbos" value={a.carbohidratos} unit="g" color="green" />
        <MacroCelda label="Grasas" value={a.grasas} unit="g" color="yellow" />
        <MacroCelda label="Calorías" value={a.calorias} unit="kcal" color="orange" />
      </View>

      {a.resumen ? (
        <Text className="mt-1 text-sm text-neutral-300">{a.resumen}</Text>
      ) : null}

      {a.ingredientes && a.ingredientes.length > 0 && (
        <View className="mt-3 border-t border-neutral-800 pt-2">
          <Text className="mb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Ingredientes
          </Text>
          <Text className="text-xs text-neutral-400">{a.ingredientes.join(' · ')}</Text>
        </View>
      )}
    </View>
  );
}

function MacroCelda({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: number | null | undefined;
  unit: string;
  color: 'blue' | 'green' | 'yellow' | 'orange';
}) {
  const styles = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-700' },
    green: { bg: 'bg-green-50', text: 'text-green-700' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-700' },
  };
  const s = styles[color];
  return (
    <View className="w-1/2 p-1">
      <View className={`items-center rounded-xl py-2 ${s.bg}`}>
        <Text className={`text-base font-bold ${s.text}`}>
          {value != null ? `${value}${unit}` : '—'}
        </Text>
        <Text className="text-[10px] uppercase tracking-wider text-neutral-400">{label}</Text>
      </View>
    </View>
  );
}

const headerOpts = {
  title: 'Asistente nutricional',
  headerStyle: { backgroundColor: '#DC2626' },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: 'bold' as const },
  headerBackTitle: 'Atrás',
};
