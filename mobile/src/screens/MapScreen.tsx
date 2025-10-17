import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTheme } from '@contexts/ThemeContext';
import { Loading } from '@components/index';
import { Field, RootStackParamList } from '@types/index';
import { fieldsApi } from '@services/api';

type MapScreenNavigationProp = StackNavigationProp<RootStackParamList>;

export const MapScreen: React.FC = () => {
  const navigation = useNavigation<MapScreenNavigationProp>();
  const { isDark } = useTheme();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    loadFieldsAndLocation();
  }, []);

  const loadFieldsAndLocation = async () => {
    try {
      setLoading(true);

      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }

      // Load fields
      const response = await fieldsApi.getAll(1, 50);
      setFields(response.data);
    } catch (error) {
      console.error('Error loading map data:', error);
      Alert.alert('Error', 'No se pudo cargar el mapa');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkerPress = (field: Field) => {
    navigation.navigate('FieldDetail', { fieldId: field.id });
  };

  if (loading) {
    return <Loading />;
  }

  const initialRegion = userLocation || { latitude: -34.6037, longitude: -58.3816 }; // Buenos Aires default

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          ...initialRegion,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation
        showsMyLocationButton
        userInterfaceStyle={isDark ? 'dark' : 'light'}
      >
        {fields.map((field) => (
          <Marker
            key={field.id}
            coordinate={{
              latitude: field.latitude,
              longitude: field.longitude,
            }}
            title={field.name}
            description={field.address}
            onPress={() => handleMarkerPress(field)}
          />
        ))}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
});
