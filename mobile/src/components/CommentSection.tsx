import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@contexts/ThemeContext';
import { useAuth } from '@contexts/AuthContext';
import { Comment } from '@types/index';
import { spacing, borderRadius, fontSize, fontWeight } from '@constants/theme';

interface CommentSectionProps {
  comments: Comment[];
  loading: boolean;
  onAddComment: (content: string, rating: number) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  comments,
  loading,
  onAddComment,
  onDeleteComment,
}) => {
  const { theme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      await onAddComment(newComment, rating);
      setNewComment('');
      setRating(5);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const renderRatingStars = (currentRating: number, onPress?: (rating: number) => void) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => onPress && onPress(star)}
            disabled={!onPress}
          >
            <Ionicons
              name={star <= currentRating ? 'star' : 'star-outline'}
              size={24}
              color="#f39c12"
              style={styles.star}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={[styles.commentItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.commentHeader}>
        <View style={styles.commentUser}>
          <Ionicons name="person-circle-outline" size={24} color={theme.textSecondary} />
          <Text style={[styles.userName, { color: theme.text }]}>
            {item.user?.full_name || item.user?.email || 'Usuario'}
          </Text>
        </View>
        {user?.id === item.user_id && onDeleteComment && (
          <TouchableOpacity onPress={() => onDeleteComment(item.id)}>
            <Ionicons name="trash-outline" size={20} color={theme.error} />
          </TouchableOpacity>
        )}
      </View>

      {renderRatingStars(item.rating)}

      <Text style={[styles.commentContent, { color: theme.text }]}>{item.content}</Text>

      <Text style={[styles.commentDate, { color: theme.textSecondary }]}>
        {new Date(item.created_at).toLocaleDateString('es-ES')}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Comentarios</Text>

      {/* Add Comment Form (only for authenticated users) */}
      {isAuthenticated && (
        <View style={[styles.addCommentForm, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.text }]}>Calificación:</Text>
          {renderRatingStars(rating, setRating)}

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
            placeholder="Escribe tu comentario..."
            placeholderTextColor={theme.textSecondary}
            value={newComment}
            onChangeText={setNewComment}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: theme.primary },
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting || !newComment.trim()}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Publicar comentario</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Comments List */}
      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No hay comentarios todavía. ¡Sé el primero en comentar!
            </Text>
          }
          scrollEnabled={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  addCommentForm: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  star: {
    marginRight: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    marginBottom: spacing.md,
    minHeight: 100,
  },
  submitButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  commentItem: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  commentUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginLeft: spacing.sm,
  },
  commentContent: {
    fontSize: fontSize.md,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  commentDate: {
    fontSize: fontSize.xs,
    marginTop: spacing.sm,
  },
  loader: {
    marginVertical: spacing.lg,
  },
  emptyText: {
    fontSize: fontSize.md,
    textAlign: 'center',
    marginVertical: spacing.xl,
  },
});
