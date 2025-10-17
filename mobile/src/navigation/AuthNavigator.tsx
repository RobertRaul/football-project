import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from '@contexts/ThemeContext';
import { AuthStackParamList } from '@types/index';
import { LoginScreen, RegisterScreen } from '@screens/index';

const Stack = createStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.card,
        },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          headerTitle: 'Iniciar Sesión',
        }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          headerTitle: 'Registrarse',
        }}
      />
    </Stack.Navigator>
  );
};
