import {
  Bookmark,
  Clock,
  Flame,
  Heart,
  Users,
  WifiOff,
} from 'lucide-react-native';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { Recipe } from '@/types/recipe';

export interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onToggleLike?: () => void;
  onToggleBookmark?: () => void;
  compact?: boolean;
}

export function RecipeCard({
  recipe,
  onPress,
  onToggleLike,
  onToggleBookmark,
  compact = false,
}: RecipeCardProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.cardShadow,
        },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.topRow}>
          <View style={styles.badgeGroup}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: 'rgba(22, 18, 16, 0.72)' },
              ]}>
              <Text style={styles.categoryText}>{recipe.category}</Text>
            </View>
            {recipe.isOfflineSaved ? (
              <View
                style={[
                  styles.offlineBadge,
                  { backgroundColor: theme.accent },
                ]}>
                <WifiOff size={11} color="#FFFFFF" />
                <Text style={styles.offlineText}>Offline</Text>
              </View>
            ) : null}
          </View>

          {onToggleBookmark ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggleBookmark();
              }}
              hitSlop={8}
              accessibilityLabel="Lưu công thức"
              style={[
                styles.iconPill,
                {
                  backgroundColor: recipe.isBookmarked
                    ? theme.primary
                    : 'rgba(22, 18, 16, 0.55)',
                },
              ]}>
              <Bookmark
                size={16}
                color="#FFFFFF"
                fill={recipe.isBookmarked ? '#FFFFFF' : 'transparent'}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <Text
          style={[styles.title, { color: theme.text }]}
          numberOfLines={2}>
          {recipe.title}
        </Text>

        {!compact ? (
          <Text
            style={[styles.description, { color: theme.textSecondary }]}
            numberOfLines={2}>
            {recipe.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={14} color={theme.primary} />
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              {totalMinutes} phút
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Flame size={14} color={theme.warning} />
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              {recipe.difficulty}
            </Text>
          </View>

          <View style={styles.metaItem}>
            <Users size={14} color={theme.accent} />
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              {recipe.servings} người
            </Text>
          </View>
        </View>

        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <View style={styles.authorRow}>
            <Image
              source={{ uri: recipe.author.avatarUrl }}
              style={styles.avatar}
            />
            <Text
              style={[styles.authorName, { color: theme.textSecondary }]}
              numberOfLines={1}>
              {recipe.author.name}
            </Text>
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleLike?.();
            }}
            hitSlop={8}
            style={styles.likeBtn}>
            <Heart
              size={16}
              color={recipe.isLiked ? theme.danger : theme.textMuted}
              fill={recipe.isLiked ? theme.danger : 'transparent'}
            />
            <Text
              style={[
                styles.likeCount,
                {
                  color: recipe.isLiked ? theme.danger : theme.textSecondary,
                },
              ]}>
              {recipe.likes}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    height: 185,
    width: '100%',
    position: 'relative',
  },
  imageWrapCompact: {
    height: 140,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
    marginBottom: 4,
  },
  description: {
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 10,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  likeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  likeCount: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default RecipeCard;
