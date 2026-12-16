import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  Bookmark,
  ChefHat,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBasket,
  Timer,
  Users,
  WifiOff,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, ShareModal } from '@/components/common';
import { IngredientItem } from '@/components/recipe/IngredientItem';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useCookingStore from '@/store/useCookingStore';
import useRecipeStore from '@/store/useRecipeStore';
import { formatDuration, scaleIngredients } from '@/utils/scaleIngredients';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const recipe = useRecipeStore((state) =>
    state.recipes.find((item) => item.id === id)
  );
  const toggleLike = useRecipeStore((state) => state.toggleLike);
  const toggleBookmark = useRecipeStore((state) => state.toggleBookmark);
  const toggleOfflineSave = useRecipeStore((state) => state.toggleOfflineSave);

  const progress = useCookingStore((state) =>
    id ? state.progressByRecipe[id] : undefined
  );
  const setServingsForRecipe = useCookingStore(
    (state) => state.setServingsForRecipe
  );
  const toggleIngredientChecked = useCookingStore(
    (state) => state.toggleIngredientChecked
  );
  const addMissingIngredientsToShoppingList = useCookingStore(
    (state) => state.addMissingIngredientsToShoppingList
  );

  const [shareOpen, setShareOpen] = useState(false);

  const servings = progress?.servings ?? recipe?.servings ?? 2;
  const checkedIds = progress?.checkedIngredientIds ?? [];

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return scaleIngredients(recipe.ingredients, recipe.servings, servings);
  }, [recipe, servings]);

  if (!recipe) {
    return (
      <View
        style={[
          styles.notFound,
          { backgroundColor: theme.background },
        ]}>
        <Text style={[styles.notFoundTitle, { color: theme.text }]}>
          Không tìm thấy công thức
        </Text>
        <Text style={[styles.notFoundDesc, { color: theme.textSecondary }]}>
          Công thức có thể đã bị xóa hoặc đường dẫn không hợp lệ.
        </Text>
        <Button title="Quay về trang chủ" onPress={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const missingCount = recipe.ingredients.length - checkedIds.length;

  const handleAddMissing = async () => {
    const added = await addMissingIngredientsToShoppingList(
      recipe,
      scaledIngredients,
      checkedIds
    );
    if (added === 0) {
      Alert.alert(
        'Đã đủ nguyên liệu!',
        'Bạn đã đánh dấu có đủ tất cả nguyên liệu cho món này.'
      );
      return;
    }
    Alert.alert(
      'Đã thêm vào danh sách đi chợ',
      `Đã gom ${added} nguyên liệu thiếu cho khẩu phần ${servings} người.`,
      [
        { text: 'Đóng', style: 'cancel' },
        {
          text: 'Xem giỏ đi chợ',
          onPress: () => router.push('/(tabs)/shopping-list'),
        },
      ]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen
        options={{
          title: recipe.title,
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => setShareOpen(true)}
                hitSlop={8}
                style={styles.headerIcon}>
                <Share2 size={20} color={theme.text} />
              </Pressable>
              <Pressable
                onPress={() => void toggleBookmark(recipe.id)}
                hitSlop={8}
                style={styles.headerIcon}>
                <Bookmark
                  size={20}
                  color={recipe.isBookmarked ? theme.primary : theme.text}
                  fill={recipe.isBookmarked ? theme.primary : 'transparent'}
                />
              </Pressable>
            </View>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: theme.primarySoft },
              ]}>
              <Text style={[styles.badgeText, { color: theme.primary }]}>
                {recipe.category}
              </Text>
            </View>
            <Pressable
              onPress={() => void toggleOfflineSave(recipe.id)}
              style={[
                styles.badge,
                {
                  backgroundColor: recipe.isOfflineSaved
                    ? theme.accentSoft
                    : theme.surfaceAlt,
                },
              ]}>
              <WifiOff
                size={13}
                color={
                  recipe.isOfflineSaved ? theme.accent : theme.textSecondary
                }
              />
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: recipe.isOfflineSaved
                      ? theme.accent
                      : theme.textSecondary,
                  },
                ]}>
                {recipe.isOfflineSaved ? 'Đã lưu Offline' : 'Lưu Offline'}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>
            {recipe.title}
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {recipe.description}
          </Text>

          <View
            style={[
              styles.authorCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Image
              source={{ uri: recipe.author.avatarUrl }}
              style={styles.authorAvatar}
            />
            <View style={styles.authorInfo}>
              <Text style={[styles.authorName, { color: theme.text }]}>
                {recipe.author.name}
              </Text>
              <Text style={[styles.authorHandle, { color: theme.textMuted }]}>
                {recipe.author.handle}
              </Text>
            </View>
            <Pressable
              onPress={() => void toggleLike(recipe.id)}
              style={[
                styles.likePill,
                {
                  backgroundColor: recipe.isLiked
                    ? theme.dangerSoft
                    : theme.surfaceAlt,
                },
              ]}>
              <Heart
                size={16}
                color={recipe.isLiked ? theme.danger : theme.textSecondary}
                fill={recipe.isLiked ? theme.danger : 'transparent'}
              />
              <Text
                style={[
                  styles.likeText,
                  {
                    color: recipe.isLiked ? theme.danger : theme.textSecondary,
                  },
                ]}>
                {recipe.likes}
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.metaGrid,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.metaCell}>
              <Clock size={18} color={theme.primary} />
              <Text style={[styles.metaValue, { color: theme.text }]}>
                {totalTime} phút
              </Text>
              <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
                Tổng thời gian
              </Text>
            </View>
            <View
              style={[styles.metaDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.metaCell}>
              <Flame size={18} color={theme.warning} />
              <Text style={[styles.metaValue, { color: theme.text }]}>
                {recipe.difficulty}
              </Text>
              <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
                Độ khó
              </Text>
            </View>
            <View
              style={[styles.metaDivider, { backgroundColor: theme.border }]}
            />
            <View style={styles.metaCell}>
              <Users size={18} color={theme.accent} />
              <Text style={[styles.metaValue, { color: theme.text }]}>
                {servings} người
              </Text>
              <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
                Khẩu phần
              </Text>
            </View>
          </View>

          {/* Servings Scaler + Ingredients Checklist */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Nguyên liệu ({recipe.ingredients.length})
              </Text>
              <Text style={[styles.sectionHint, { color: theme.textMuted }]}>
                Tick nguyên liệu đã có sẵn ở nhà
              </Text>
            </View>

            <View
              style={[
                styles.stepper,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Pressable
                onPress={() => void setServingsForRecipe(recipe, servings - 1)}
                disabled={servings <= 1}
                style={[
                  styles.stepBtn,
                  servings <= 1 && styles.stepBtnDisabled,
                ]}>
                <Minus size={16} color={theme.text} />
              </Pressable>
              <Text style={[styles.stepValue, { color: theme.text }]}>
                {servings}
              </Text>
              <Pressable
                onPress={() => void setServingsForRecipe(recipe, servings + 1)}
                style={styles.stepBtn}>
                <Plus size={16} color={theme.text} />
              </Pressable>
            </View>
          </View>

          {recipe.ingredients.map((ingredient) => (
            <IngredientItem
              key={ingredient.id}
              ingredient={ingredient}
              baseServings={recipe.servings}
              targetServings={servings}
              checked={checkedIds.includes(ingredient.id)}
              onToggle={() =>
                void toggleIngredientChecked(recipe, ingredient.id)
              }
            />
          ))}

          <Button
            title={
              missingCount > 0
                ? `Gom ${missingCount} nguyên liệu thiếu vào giỏ đi chợ`
                : 'Đã đủ tất cả nguyên liệu'
            }
            variant="secondary"
            fullWidth
            leftIcon={<ShoppingBasket size={18} color={theme.primary} />}
            onPress={() => void handleAddMissing()}
            style={styles.shoppingBtn}
          />

          {/* Steps Overview */}
          <Text
            style={[
              styles.sectionTitle,
              styles.stepsHeading,
              { color: theme.text },
            ]}>
            Các bước thực hiện ({recipe.steps.length})
          </Text>

          {recipe.steps.map((step) => (
            <View
              key={step.id}
              style={[
                styles.stepCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <View style={styles.stepHeader}>
                <View
                  style={[
                    styles.stepNumBadge,
                    { backgroundColor: theme.primarySoft },
                  ]}>
                  <Text style={[styles.stepNumText, { color: theme.primary }]}>
                    Bước {step.order}
                  </Text>
                </View>

                {step.timerSeconds ? (
                  <View
                    style={[
                      styles.timerTag,
                      { backgroundColor: theme.warningSoft },
                    ]}>
                    <Timer size={13} color={theme.warning} />
                    <Text
                      style={[styles.timerTagText, { color: theme.warning }]}>
                      {formatDuration(step.timerSeconds)}
                    </Text>
                  </View>
                ) : null}
              </View>

              {step.title ? (
                <Text style={[styles.stepTitle, { color: theme.text }]}>
                  {step.title}
                </Text>
              ) : null}
              <Text
                style={[styles.stepText, { color: theme.textSecondary }]}>
                {step.instruction}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[
          styles.stickyFooter,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}>
        <Button
          title="Bắt đầu chế độ nấu ăn"
          size="lg"
          fullWidth
          leftIcon={<ChefHat size={20} color="#FFFFFF" />}
          onPress={() =>
            router.push({
              pathname: '/recipe/cook/[id]',
              params: { id: recipe.id },
            })
          }
        />
      </View>

      <ShareModal
        visible={shareOpen}
        recipe={recipe}
        onClose={() => setShareOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerIcon: {
    padding: 4,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  heroImage: {
    width: '100%',
    height: 250,
  },
  body: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 30,
    marginBottom: 8,
  },
  description: {
    fontSize: 14.5,
    lineHeight: 21,
    marginBottom: 16,
  },
  authorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
  },
  authorHandle: {
    fontSize: 12.5,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  likeText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  metaGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 22,
  },
  metaCell: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  metaDivider: {
    width: 1,
    height: 36,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  metaLabel: {
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHint: {
    fontSize: 12.5,
    marginTop: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.35,
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
  },
  shoppingBtn: {
    marginTop: 8,
    marginBottom: 24,
  },
  stepsHeading: {
    marginBottom: 12,
  },
  stepCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stepNumBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stepNumText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  timerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  timerTagText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stepTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 21,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },
  notFoundDesc: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 18,
  },
});
