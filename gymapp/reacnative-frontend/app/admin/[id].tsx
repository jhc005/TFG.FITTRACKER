import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  getEntrenadorDetalle,
  aprobarEntrenador,
  rechazarEntrenador,
  deshabilitarEntrenador,
  habilitarEntrenador,
} from '../../api/adminApi';
import { useAuthStore } from '../../store/store';
import EstadoBadge from '../../components/EstadoBadge';
import type { EntrenadorDetalleResponse, DocumentoEntrenadorResponse } from '../../types';

const DOCUMENTO_LABELS: Record<string, string> = {
  titulacion: 'Titulación',
  certificacion: 'Certificación',
  dni: 'DNI',
  otro: 'Otro documento',
};

function formatFecha(fecha: string | null): string {
  if (!fecha) return '—';
  return new Date(fecha).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function getInitials(nombre: string): string {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function DocumentoRow({ doc }: { doc: DocumentoEntrenadorResponse }) {
  return (
    <TouchableOpacity
      onPress={() => Linking.openURL(doc.url)}
      activeOpacity={0.7}
      className="mb-2 flex-row items-center rounded-xl bg-black px-4 py-3"
    >
      <Ionicons name="document-text-outline" size={22} color="#DC2626" />
      <View className="ml-3 flex-1">
        <Text className="font-semibold text-neutral-100">
          {DOCUMENTO_LABELS[doc.tipo] ?? doc.tipo}
        </Text>
        <Text className="text-xs text-gray-400">
          Subido el {formatFecha(doc.fechaSubida)}
        </Text>
      </View>
      <Ionicons name="open-outline" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  );
}

export default function EntrenadorDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  const [entrenador, setEntrenador] = useState<EntrenadorDetalleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !id) return;
    getEntrenadorDetalle(id, token)
      .then(setEntrenador)
      .catch((e) => setError(e?.message ?? 'Error al cargar el entrenador'))
      .finally(() => setLoading(false));
  }, [id, token]);

  async function handleAction(
    action: () => Promise<unknown>,
    successMessage: string
  ) {
    setActionLoading(true);
    try {
      await action();
      Alert.alert('Éxito', successMessage, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message ?? e?.message ?? 'Error desconocido');
    } finally {
      setActionLoading(false);
    }
  }

  function confirmarAccion(titulo: string, mensaje: string, onConfirm: () => void) {
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Confirmar', style: 'destructive', onPress: onConfirm },
    ]);
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#DC2626" />
      </View>
    );
  }

  if (error || !entrenador) {
    return (
      <View className="flex-1 items-center justify-center bg-black px-8">
        <Text className="text-center text-red-500">{error ?? 'No encontrado'}</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 rounded-xl bg-indigo-600 px-6 py-3"
        >
          <Text className="font-semibold text-white">Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Detalle del entrenador',
          headerStyle: { backgroundColor: '#DC2626' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      />

      <ScrollView className="flex-1 bg-black">
        {/* Cabecera del perfil */}
        <View className="items-center bg-indigo-600 pb-8 pt-6">
          {entrenador.fotoUrl ? (
            <Image
              source={{ uri: entrenador.fotoUrl }}
              className="h-24 w-24 rounded-full border-4 border-white"
            />
          ) : (
            <View className="h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-indigo-300">
              <Text className="text-3xl font-bold text-white">
                {getInitials(entrenador.nombre)}
              </Text>
            </View>
          )}
          <Text className="mt-3 text-xl font-bold text-white">{entrenador.nombre}</Text>
          <View className="mt-2">
            <EstadoBadge estado={entrenador.estado} />
          </View>
        </View>

        <View className="p-4">
          {/* Fechas */}
          <View className="mb-4 rounded-2xl bg-neutral-900 p-4" style={{ elevation: 1 }}>
            <Text className="mb-3 font-bold text-neutral-200">Información</Text>
            <View className="flex-row justify-between">
              <View className="flex-1">
                <Text className="text-xs text-gray-400">Fecha de solicitud</Text>
                <Text className="mt-1 font-semibold text-neutral-100">
                  {formatFecha(entrenador.fechaSolicitud)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-gray-400">Fecha de aprobación</Text>
                <Text className="mt-1 font-semibold text-neutral-100">
                  {formatFecha(entrenador.fechaAprobacion)}
                </Text>
              </View>
            </View>
            {entrenador.aprobadoPor && (
              <View className="mt-3">
                <Text className="text-xs text-gray-400">Aprobado por</Text>
                <Text className="mt-1 font-semibold text-neutral-100">
                  {entrenador.aprobadoPor}
                </Text>
              </View>
            )}
          </View>

          {/* Documentos */}
          <View className="mb-4 rounded-2xl bg-neutral-900 p-4" style={{ elevation: 1 }}>
            <Text className="mb-3 font-bold text-neutral-200">
              Documentos ({entrenador.documentos.length})
            </Text>
            {entrenador.documentos.length === 0 ? (
              <Text className="text-sm text-gray-400">
                No hay documentos adjuntos
              </Text>
            ) : (
              entrenador.documentos.map((doc) => (
                <DocumentoRow key={doc.id} doc={doc} />
              ))
            )}
          </View>

          {/* Botones de acción */}
          <View className="mb-6 rounded-2xl bg-neutral-900 p-4" style={{ elevation: 1 }}>
            <Text className="mb-3 font-bold text-neutral-200">Acciones</Text>

            {actionLoading ? (
              <ActivityIndicator color="#DC2626" />
            ) : (
              <>
                {/* Pendiente → Aprobar o Rechazar */}
                {entrenador.estado === 'pendiente' && (
                  <View className="gap-3">
                    <TouchableOpacity
                      onPress={() =>
                        confirmarAccion(
                          'Aprobar entrenador',
                          `¿Quieres aprobar a ${entrenador.nombre}? Su cuenta quedará activa.`,
                          () =>
                            handleAction(
                              () => aprobarEntrenador(entrenador.id, token!),
                              `${entrenador.nombre} ha sido aprobado correctamente.`
                            )
                        )
                      }
                      className="items-center rounded-xl bg-green-500 py-4"
                    >
                      <Text className="font-bold text-white">Aprobar entrenador</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        confirmarAccion(
                          'Rechazar entrenador',
                          `¿Quieres rechazar la solicitud de ${entrenador.nombre}?`,
                          () =>
                            handleAction(
                              () => rechazarEntrenador(entrenador.id, token!),
                              `La solicitud de ${entrenador.nombre} ha sido rechazada.`
                            )
                        )
                      }
                      className="items-center rounded-xl bg-red-500 py-4"
                    >
                      <Text className="font-bold text-white">Rechazar solicitud</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Activo → Deshabilitar */}
                {entrenador.estado === 'activo' && (
                  <TouchableOpacity
                    onPress={() =>
                      confirmarAccion(
                        'Deshabilitar entrenador',
                        `¿Quieres deshabilitar la cuenta de ${entrenador.nombre}?`,
                        () =>
                          handleAction(
                            () => deshabilitarEntrenador(entrenador.id, token!),
                            `La cuenta de ${entrenador.nombre} ha sido deshabilitada.`
                          )
                      )
                    }
                    className="items-center rounded-xl bg-orange-500 py-4"
                  >
                    <Text className="font-bold text-white">Deshabilitar cuenta</Text>
                  </TouchableOpacity>
                )}

                {/* Rechazado → Habilitar */}
                {entrenador.estado === 'rechazado' && (
                  <TouchableOpacity
                    onPress={() =>
                      confirmarAccion(
                        'Habilitar entrenador',
                        `¿Quieres volver a habilitar la cuenta de ${entrenador.nombre}?`,
                        () =>
                          handleAction(
                            () => habilitarEntrenador(entrenador.id, token!),
                            `La cuenta de ${entrenador.nombre} ha sido habilitada de nuevo.`
                          )
                      )
                    }
                    className="items-center rounded-xl bg-indigo-600 py-4"
                  >
                    <Text className="font-bold text-white">Habilitar cuenta</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}
