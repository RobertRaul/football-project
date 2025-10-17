import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import MapView, { Marker } from 'react-native-maps';
import { useTheme } from '@contexts/ThemeContext';
import { useAuth } from '@contexts/AuthContext';
import { Loading, CommentSection } from '@components/index';
import { Field, Comment, RootStackParamList } from '@types/index';
import { fieldsApi, commentsApi, favoritesApi } from '@services/api';
import { spacing, borderRadius, fontSize, fontWeight } from '@constants/theme';

type FieldDetailRouteProp = RouteProp<RootStackParamList, 'FieldDetail'>;

export const FieldDetailScreen: React.FC = () => {
  const route = useRoute<FieldDetailRouteProp>();
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const { fieldId } = route.params;

  const [field, setField] = useState<Field | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    loadFieldData();
    loadComments();
    if (user) {
      checkFavorite();
    }
  }, [fieldId, user]);

  const loadFieldData = async () => {
    try {
      setLoading(true);
      const data = await fieldsApi.getById(fieldId);
      setField(data);
    } catch (error) {
      console.error('Error loading field:', error);
      Alert.alert('Error', 'No se pudo cargar la información de la cancha');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      setCommentsLoading(true);
      const data = await commentsApi.getByFieldId(fieldId);
      setComments(data);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const checkFavorite = async () => {
    if (!user) return;
    try {
      const result = await favoritesApi.check(user.id, fieldId);
      setIsFavorite(result);
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) {
      Alert.alert('Inicio de sesión requerido', 'Debes iniciar sesión para agregar favoritos');
      return;
    }

    try {
      if (isFavorite) {
        // Remove from favorites (you'd need to store favorite ID)
        setIsFavorite(false);
      } else {
        await favoritesApi.add(user!.id, fieldId);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'No se pudo actualizar el favorito');
    }
  };

  const handleAddComment = async (content: string, rating: number) => {
    if (!user) return;

    try {
      const newComment = await commentsApi.create(fieldId, content, rating, user.id);
      setComments([newComment, ...comments]);
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'No se pudo agregar el comentario');
    }
  };

  const handleCall = () => {
    if (field?.phone) {
      Linking.openURL(`tel:${field.phone}`);
    }
  };

  const handleWhatsApp = () => {
    if (field?.whatsapp) {
      Linking.openURL(`https://wa.me/${field.whatsapp}`);
    }
  };

  const handleEmail = () => {
    if (field?.email) {
      Linking.openURL(`mailto:${field.email}`);
    }
  };

  const openMaps = () => {
    if (field) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${field.latitude},${field.longitude}`;
      Linking.openURL(url);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!field) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.text }]}>Cancha no encontrada</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Image */}
      <Image
        source={{ uri: field.image_url || 'https://via.placeholder.com/400x300' }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Favorite Button */}
      <TouchableOpacity
        style={[styles.favoriteButton, { backgroundColor: theme.overlay }]}
        onPress={handleFavoriteToggle}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={28}
          color={isFavorite ? theme.error : '#fff'}
        />
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        {/* Title and Rating */}
        <View style={styles.titleContainer}>
          <Text style={[styles.name, { color: theme.text }]}>{field.name}</Text>
          {field.rating && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={20} color="#f39c12" />
              <Text style={[styles.rating, { color: theme.text }]}>
                {field.rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        {/* Address */}
        <TouchableOpacity style={styles.addressContainer} onPress={openMaps}>
          <Ionicons name="location" size={20} color={theme.primary} />
          <Text style={[styles.address, { color: theme.textSecondary }]}>{field.address}</Text>
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        </TouchableOpacity>

        {/* Description */}
        {field.description && (
          <Text style={[styles.description, { color: theme.text }]}>{field.description}</Text>
        )}

        {/* Price */}
        {field.price_per_hour && (
          <View style={[styles.priceContainer, { backgroundColor: theme.surface }]}>
            <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Precio por hora:</Text>
            <Text style={[styles.price, { color: theme.primary }]}>
              ${field.price_per_hour}
            </Text>
          </View>
        )}

        {/* Contact Buttons */}
        <View style={styles.contactContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Contacto</Text>
          <View style={styles.contactButtons}>
            {field.phone && (
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: theme.primary }]}
                onPress={handleCall}
              >
                <Ionicons name="call" size={20} color="#fff" />
                <Text style={styles.contactButtonText}>Llamar</Text>
              </TouchableOpacity>
            )}
            {field.whatsapp && (
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: '#25D366' }]}
                onPress={handleWhatsApp}
              >
                <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                <Text style={styles.contactButtonText}>WhatsApp</Text>
              </TouchableOpacity>
            )}
            {field.email && (
              <TouchableOpacity
                style={[styles.contactButton, { backgroundColor: theme.secondary }]}
                onPress={handleEmail}
              >
                <Ionicons name="mail" size={20} color="#fff" />
                <Text style={styles.contactButtonText}>Email</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Map */}
        <View style={styles.mapSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Ubicación</Text>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: field.latitude,
              longitude: field.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            userInterfaceStyle={isDark ? 'dark' : 'light'}
          >
            <Marker
              coordinate={{
                latitude: field.latitude,
                longitude: field.longitude,
              }}
              title={field.name}
            />
          </MapView>
          <TouchableOpacity
            style={[styles.directionsButton, { backgroundColor: theme.primary }]}
            onPress={openMaps}
          >
            <Ionicons name="navigate" size={20} color="#fff" />
            <Text style={styles.directionsButtonText}>Cómo llegar</Text>
          </TouchableOpacity>
        </View>

        {/* Comments Section */}
        <CommentSection
          comments={comments}
          loading={commentsLoading}
          onAddComment={handleAddComment}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 300,
  },
  favoriteButton: {
    position: 'absolute',
    top: 40,
    right: spacing.md,
    width: 50,
    height: 50,
    borderRadius: borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.md,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  name: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginLeft: spacing.xs,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  address: {
    fontSize: fontSize.md,
    flex: 1,
    marginLeft: spacing.sm,
  },
  description: {
    fontSize: fontSize.md,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },
  priceLabel: {
    fontSize: fontSize.md,
  },
  price: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  contactContainer: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  contactButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  mapSection: {
    marginBottom: spacing.lg,
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  directionsButtonText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  errorText: {
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
