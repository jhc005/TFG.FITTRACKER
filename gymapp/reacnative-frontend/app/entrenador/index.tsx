import { View, Text, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from '../../api/authApi';
import { useAuthStore } from '../../store/store';

export default function EntrenadorHome() {
  const router = useRouter();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const handleLogout = async () => {
    await signOut();
    clearAuth();
    router.replace('/' as any);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Panel Entrenador',
          headerStyle: { backgroundColor: '#4F46E5' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerRight: () => (
            <TouchableOpacity onPress={handleLogout} className="mr-1 p-1">
              <Ionicons name="log-out-outline" size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />
      <View className="flex-1 items-center justify-center bg-gray-50 px-8">
        <View className="items-center rounded-2xl bg-white p-8 shadow">
          <Ionicons name="barbell-outline" size={64} color="#4F46E5" />
          <Text className="mt-4 text-2xl font-bold text-gray-800">Panel Entrenador</Text>
          <Text className="mt-3 text-center text-gray-500">
            Esta sección está en desarrollo.{'\n'}Próximamente podrás gestionar tus ejercicios,
            rutinas y recetas.
          </Text>
        </View>
      </View>
    </>
  );
}
