import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@contexts/ThemeContext';
import { useAuth } from '@contexts/AuthContext';
import { Button } from '@components/index';
import { spacing, borderRadius, fontSize, fontWeight } from '@constants/theme';

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { theme, themeMode, setThemeMode } = useTheme();
  const { user, isAuthenticated, signOut } = useAuth();

  const handleSignOut = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert('Error', 'No se pudo cerrar sesión');
            }
          },
        },
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.notAuthContent}>
          <Ionicons name="person-circle-outline" size={100} color={theme.textSecondary} />
          <Text style={[styles.notAuthTitle, { color: theme.text }]}>
            Inicia Sesión
          </Text>
          <Text style={[styles.notAuthSubtitle, { color: theme.textSecondary }]}>
            Inicia sesión para guardar favoritos y comentar en las canchas
          </Text>
          <Button
            title="Iniciar Sesión"
            onPress={() => navigation.navigate('Auth' as never)}
            fullWidth
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Text style={styles.avatarText}>
            {user?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>
          {user?.full_name || 'Usuario'}
        </Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>
          {user?.email}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Apariencia</Text>
        <View style={[styles.themeOptions, { backgroundColor: theme.surface }]}>
          <TouchableOpacity
            style={[styles.themeOption, themeMode === 'light' && { backgroundColor: theme.primary }]}
            onPress={() => setThemeMode('light')}
          >
            <Ionicons name="sunny" size={24} color={themeMode === 'light' ? '#fff' : theme.text} />
            <Text style={[styles.themeText, { color: themeMode === 'light' ? '#fff' : theme.text }]}>
              Claro
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.themeOption, themeMode === 'dark' && { backgroundColor: theme.primary }]}
            onPress={() => setThemeMode('dark')}
          >
            <Ionicons name="moon" size={24} color={themeMode === 'dark' ? '#fff' : theme.text} />
            <Text style={[styles.themeText, { color: themeMode === 'dark' ? '#fff' : theme.text }]}>
              Oscuro
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.themeOption, themeMode === 'auto' && { backgroundColor: theme.primary }]}
            onPress={() => setThemeMode('auto')}
          >
            <Ionicons name="phone-portrait" size={24} color={themeMode === 'auto' ? '#fff' : theme.text} />
            <Text style={[styles.themeText, { color: themeMode === 'auto' ? '#fff' : theme.text }]}>
              Auto
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Button
          title="Cerrar Sesión"
          onPress={handleSignOut}
          variant="outline"
          fullWidth
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  avatarText: { fontSize: fontSize.xxxl, fontWeight: fontWeight.bold, color: '#fff' },
  name: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, marginBottom: spacing.xs },
  email: { fontSize: fontSize.md },
  notAuthContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  notAuthTitle: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, marginTop: spacing.lg, marginBottom: spacing.sm },
  notAuthSubtitle: { fontSize: fontSize.md, textAlign: 'center', marginBottom: spacing.xl },
  section: { marginBottom: spacing.xl },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, marginBottom: spacing.md },
  themeOptions: { flexDirection: 'row', borderRadius: borderRadius.lg, padding: spacing.xs },
  themeOption: { flex: 1, alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.md },
  themeText: { fontSize: fontSize.sm, marginTop: spacing.xs },
});
