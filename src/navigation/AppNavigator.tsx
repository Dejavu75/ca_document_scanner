import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CameraScreen } from '../screens/CameraScreen';
import { ConfirmScreen } from '../screens/ConfirmScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { HistoryScreen } from '../screens/HistoryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const HEADER = {
  headerStyle: { backgroundColor: '#0F172A' },
  headerTintColor: '#F8FAFC',
  headerTitleStyle: { fontWeight: '700' as const },
  contentStyle: { backgroundColor: '#0F172A' },
  animation: 'slide_from_right' as const,
};

interface Props {
  onReady?: () => void;
}

export function AppNavigator({ onReady }: Props) {
  return (
    <NavigationContainer onReady={onReady}>
      <Stack.Navigator initialRouteName="Camera" screenOptions={HEADER}>
        <Stack.Screen
          name="Camera"
          component={CameraScreen}
          options={({ navigation }) => ({
            title: 'GES Capture',
            headerRight: () => (
              <TouchableOpacity
                onPress={() => navigation.navigate('History')}
                hitSlop={8}
              >
                <Text style={hdr.link}>Historial</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen name="Confirm" component={ConfirmScreen} options={{ title: 'Confirmar envío' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Configuración' }} />
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'Historial' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const hdr = StyleSheet.create({
  link: { color: '#60A5FA', fontSize: 14 },
});
