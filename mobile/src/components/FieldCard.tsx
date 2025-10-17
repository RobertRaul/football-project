import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@contexts/ThemeContext';
import { Field } from '@types/index';
import { spacing, borderRadius, fontSize, fontWeight } from '@constants/theme';

interface FieldCardProps {
  field: Field;
  onPress: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
}

export const FieldCard: React.FC<FieldCardProps> = ({
  field,
  onPress,
  onFavoritePress,
  isFavorite = false,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Image */}
      <Image
        source={{ uri: field.image_url || 'https://via.placeholder.com/400x200' }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Favorite Button */}
      {onFavoritePress && (
        <TouchableOpacity
          style={[styles.favoriteButton, { backgroundColor: theme.overlay }]}
          onPress={onFavoritePress}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavorite ? theme.error : theme.text}
          />
        </TouchableOpacity>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {field.name}
        </Text>

        <Text style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}>
          <Ionicons name="location-outline" size={14} /> {field.address}
        </Text>

        {field.description && (
          <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
            {field.description}
          </Text>
        )}

        {/* Footer Info */}
        <View style={styles.footer}>
          {field.rating && (
            <View style={styles.rating}>
              <Ionicons name="star" size={16} color="#f39c12" />
              <Text style={[styles.ratingText, { color: theme.text }]}>
                {field.rating.toFixed(1)}
              </Text>
            </View>
          )}

          {field.price_per_hour && (
            <Text style={[styles.price, { color: theme.primary }]}>
              ${field.price_per_hour}/hora
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: 200,
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 40,
    height: 40,
    borderRadius: borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.md,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  address: {
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    marginLeft: spacing.xs,
  },
  price: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
});
