import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '@/api/authApi';
import { getMisDocumentos, subirDocumento, eliminarDocumento } from '@/api/documentoApi';
import { useAuthStore } from '@/store/store';
import type { DocumentoEntrenadorResponse, DocumentoTipo } from '@/types';

const TIPOS: { valor: DocumentoTipo; etiqueta: string; icono: string }[] = [
  { valor: 'dni', etiqueta: 'DNI / Pasaporte', icono: 'card-outline' },
  { valor: 'titulacion', etiqueta: 'Titulación', icono: 'school-outline' },
  { valor: 'certificacion', etiqueta: 'Certificación', icono: 'ribbon-outline' },
  { valor: 'otro', etiqueta: 'Otro', icono: 'document-outline' },
];

export default function PendienteScreen() {
  const router = useRouter();
  const { token, clearAuth } = useAuthStore();

  const [documentos, setDocumentos] = useState<DocumentoEntrenadorResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [tipoSeleccionado, setTipoSeleccionado] = useState<DocumentoTipo | null>(null);
  const [url, setUrl] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const cargarDocumentos = useCallback(async () => {
    if (!token) return;
    try {
      const docs = await getMisDocumentos(token);
      setDocumentos(docs);
    } catch {
      // Si falla silenciosamente, la lista queda vacía
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarDocumentos();
  }, [cargarDocumentos]);

  const handleSubir = async () => {
    if (!tipoSeleccionado) {
      setErrorModal('Selecciona el tipo de documento');
      return;
    }
    if (!url.trim()) {
      setErrorModal('Introduce la URL del documento');
      return;
    }
    if (!token) return;

    setSubiendo(true);
    setErrorModal(null);
    try {
      const nuevo = await subirDocumento(token, tipoSeleccionado, url.trim());
      setDocumentos((prev: DocumentoEntrenadorResponse[]) => [...prev, nuevo]);
      setModalVisible(false);
      setTipoSeleccionado(null);
      setUrl('');
    } catch {
      setErrorModal('No se pudo subir el documento. Inténtalo de nuevo');
    } finally {
      setSubiendo(false);
    }
  };

  const handleEliminar = (id: number) => {
    Alert.alert(
      'Eliminar documento',
      '¿Seguro que quieres eliminar este documento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (!token) return;
            try {
              await eliminarDocumento(token, id);
              setDocumentos((prev: DocumentoEntrenadorResponse[]) => prev.filter((d: DocumentoEntrenadorResponse) => d.id !== id));
            } catch {
              Alert.alert('Error', 'No se pudo eliminar el documento');
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    await signOut();
    clearAuth();
    router.replace('/' as any);
  };

  const abrirModal = () => {
    setTipoSeleccionado(null);
    setUrl('');
    setErrorModal(null);
    setModalVisible(true);
  };

  return (
    <View className="flex-1 bg-neutral-900">
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 pb-10 pt-16">

          {/* Estado de la solicitud */}
          <View className="mb-8 items-center">
            <View className="mb-4 h-20 w-20 items-center justify-center rounded-3xl bg-yellow-100">
              <Ionicons name="time-outline" size={44} color="#D97706" />
            </View>
            <Text className="text-2xl font-bold text-white">Solicitud en revisión</Text>
            <Text className="mt-2 text-center text-sm leading-5 text-neutral-400">
              Tu cuenta está pendiente de validación por un administrador
            </Text>
          </View>

          {/* Pasos del proceso */}
          <View className="mb-6 rounded-2xl bg-black p-5">
            <Text className="mb-4 text-sm font-semibold text-neutral-200">Estado del proceso</Text>
            <Paso numero={1} texto="Cuenta creada correctamente" completado />
            <Paso
              numero={2}
              texto={
                documentos.length > 0
                  ? `${documentos.length} documento${documentos.length > 1 ? 's' : ''} enviado${documentos.length > 1 ? 's' : ''}`
                  : 'Sube tus documentos de validación (recomendado)'
              }
              completado={documentos.length > 0}
            />
            <Paso numero={3} texto="Revisión por el administrador" completado={false} />
            <Paso numero={4} texto="Acceso completo como entrenador" completado={false} ultimo />
          </View>

          {/* Sección documentos */}
          <View className="mb-6">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-base font-semibold text-white">Mis documentos</Text>
              <TouchableOpacity
                onPress={abrirModal}
                className="flex-row items-center rounded-lg bg-indigo-600 px-3 py-2"
              >
                <Ionicons name="add" size={16} color="white" />
                <Text className="ml-1 text-sm font-semibold text-white">Añadir</Text>
              </TouchableOpacity>
            </View>

            {cargando ? (
              <ActivityIndicator color="#DC2626" className="py-6" />
            ) : documentos.length === 0 ? (
              <View className="rounded-xl border border-dashed border-neutral-600 px-4 py-8 items-center">
                <Ionicons name="document-outline" size={36} color="#D1D5DB" />
                <Text className="mt-2 text-sm text-gray-400">
                  No hay documentos. Añade tu DNI, titulación o certificaciones
                </Text>
              </View>
            ) : (
              documentos.map((doc) => {
                const tipo = TIPOS.find((t) => t.valor === doc.tipo);
                return (
                  <View
                    key={doc.id}
                    className="mb-3 flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-3"
                  >
                    <View className="mr-3 h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                      <Ionicons name={tipo?.icono as any ?? 'document-outline'} size={20} color="#DC2626" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-neutral-100">{tipo?.etiqueta ?? doc.tipo}</Text>
                      <Text className="text-xs text-gray-400" numberOfLines={1}>
                        {doc.url}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleEliminar(doc.id)}
                      className="ml-2 p-1"
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>

          {/* Info */}
          <View className="mb-8 flex-row items-start rounded-xl bg-indigo-50 px-4 py-3">
            <Ionicons name="information-circle-outline" size={18} color="#DC2626" />
            <Text className="ml-2 flex-1 text-xs leading-5 text-indigo-700">
              El administrador revisará tus documentos antes de aprobar tu cuenta. El proceso suele
              tardar entre 24 y 48 horas.
            </Text>
          </View>

          {/* Logout */}
          <TouchableOpacity
            onPress={handleLogout}
            className="flex-row items-center justify-center rounded-xl border border-neutral-700 bg-black py-4"
          >
            <Ionicons name="log-out-outline" size={20} color="#9CA3AF" />
            <Text className="ml-2 text-base font-medium text-neutral-300">Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal añadir documento */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="rounded-t-3xl bg-neutral-900 px-6 pb-10 pt-6">
            <View className="mb-5 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-white">Añadir documento</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* Selector de tipo */}
            <Text className="mb-2 text-sm font-medium text-neutral-200">Tipo de documento *</Text>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {TIPOS.map((t) => (
                <TouchableOpacity
                  key={t.valor}
                  onPress={() => setTipoSeleccionado(t.valor)}
                  className={`flex-row items-center rounded-lg border px-3 py-2 ${
                    tipoSeleccionado === t.valor
                      ? 'border-indigo-600 bg-indigo-600'
                      : 'border-neutral-700 bg-black'
                  }`}
                >
                  <Ionicons
                    name={t.icono as any}
                    size={14}
                    color={tipoSeleccionado === t.valor ? 'white' : '#6B7280'}
                  />
                  <Text
                    className={`ml-1 text-sm font-medium ${
                      tipoSeleccionado === t.valor ? 'text-white' : 'text-neutral-300'
                    }`}
                  >
                    {t.etiqueta}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* URL */}
            <Text className="mb-2 text-sm font-medium text-neutral-200">URL del documento *</Text>
            <View className="mb-1 flex-row items-center rounded-xl border border-neutral-700 bg-black px-4 py-3">
              <Ionicons name="link-outline" size={20} color="#9CA3AF" />
              <TextInput
                className="ml-3 flex-1 text-base text-white"
                placeholder="https://drive.google.com/..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                value={url}
                onChangeText={(t) => { setUrl(t); setErrorModal(null); }}
              />
            </View>
            <Text className="mb-5 text-xs text-gray-400">
              Puedes usar Google Drive, Dropbox u otro servicio de almacenamiento
            </Text>

            {errorModal && (
              <View className="mb-4 flex-row items-center rounded-xl bg-red-50 px-4 py-3">
                <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
                <Text className="ml-2 flex-1 text-sm text-red-600">{errorModal}</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleSubir}
              disabled={subiendo}
              className={`items-center rounded-xl py-4 ${subiendo ? 'bg-indigo-300' : 'bg-indigo-600'}`}
            >
              {subiendo ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-base font-bold text-white">Guardar documento</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Paso({
  numero,
  texto,
  completado,
  ultimo = false,
}: {
  numero: number;
  texto: string;
  completado: boolean;
  ultimo?: boolean;
}) {
  return (
    <View className={`flex-row items-start ${ultimo ? '' : 'mb-4'}`}>
      <View className="mr-3 items-center">
        <View
          className={`h-7 w-7 items-center justify-center rounded-full ${
            completado ? 'bg-indigo-600' : 'bg-neutral-700'
          }`}
        >
          {completado ? (
            <Ionicons name="checkmark" size={14} color="white" />
          ) : (
            <Text className="text-xs font-bold text-neutral-400">{numero}</Text>
          )}
        </View>
        {!ultimo && (
          <View className={`mt-1 h-6 w-0.5 ${completado ? 'bg-indigo-300' : 'bg-neutral-700'}`} />
        )}
      </View>
      <Text className={`flex-1 pt-1 text-sm leading-5 ${completado ? 'font-medium text-neutral-100' : 'text-neutral-400'}`}>
        {texto}
      </Text>
    </View>
  );
}
