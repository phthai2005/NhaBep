import { router } from 'expo-router';
import { ChefHat, Plus, SlidersHorizontal } from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, SearchBar } from '@/components/common';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import recipeService from '@/services/recipeService';
import useRecipeStore from '@/store/useRecipeStore';
import { RecipeCategory, RecipeFilter } from '@/types/recipe';

const CATEGORIES: RecipeCategory[] = [
  'Tất cả',
  'Món chính',
  'Canh & Súp',
  'Ăn sáng',
  'Chay',
  'Ăn vặt',
  'Đồ uống',
];

const SORT_OPTIONS: Array<{ key: RecipeFilter['sortBy']; label: string }> = [
  { key: 'popular', label: 'Phổ biến' },
  { key: 'newest', label: 'Mới nhất' },
  { key: 'quickest', label: 'Nấu nhanh' },
];

export default function DiscoverScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const recipes = useRecipeStore((state) => state.recipes);
  const filter = useRecipeStore((state) => state.filter);
  const isLoading = useRecipeStore((state) => state.isLoading);
  const loadRecipes = useRecipeStore((state) => state.loadRecipes);
  const setQuery = useRecipeStore((state) => state.setQuery);
  const setCategory = useRecipeStore((state) => state.setCategory);
  const setSortBy = useRecipeStore((state) => state.setSortBy);
  const resetFilter = useRecipeStore((state) => state.resetFilter);
  const toggleLike = useRecipeStore((state) => state.toggleLike);
  const toggleBookmark = useRecipeStore((state) => state.toggleBookmark);

  const filteredRecipes = useMemo(
    () => recipeService.filterRecipes(recipes, filter),
    [recipes, filter]
  );

  const hasActiveFilter =
    filter.query.trim().length > 0 ||
    filter.category !== 'Tất cả' ||
    filter.difficulty !== 'Tất cả' ||
    filter.maxTimeMinutes !== null;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void loadRecipes()}
            tintColor={theme.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topBar}>
              <View style={styles.brandRow}>
                <View
                  style={[
                    styles.brandIcon,
                    { backgroundColor: theme.primarySoft },
                  ]}>
                  <ChefHat size={22} color={theme.primary} />
                </View>
                <View>
                  <Text style={[styles.brandName, { color: theme.text }]}>
                    Bếp Nhà
                  </Text>
                  <Text
                    style={[
                      styles.brandTagline,
                      { color: theme.textSecondary },
                    ]}>
                    Hôm nay ăn gì ngon?
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push('/recipe/create')}
                style={({ pressed }) => [
                  styles.addFab,
                  { backgroundColor: theme.primary },
                  pressed && styles.pressed,
                ]}>
                <Plus size={18} color="#FFFFFF" />
                <Text style={styles.addFabText}>Đăng món</Text>
              </Pressable>
            </View>

            <SearchBar
              value={filter.query}
              onChangeText={setQuery}
              placeholder="Tìm tên món, nguyên liệu, vùng miền..."
              style={styles.searchBar}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}>
              {CATEGORIES.map((category) => {
                const selected = filter.category === category;
                return (
                  <Pressable
                    key={category}
                    onPress={() => setCategory(category)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected
                          ? theme.primary
                          : theme.surface,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: selected ? '#FFFFFF' : theme.textSecondary },
                      ]}>
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.sortRow}>
              <View style={styles.sortLabelWrap}>
                <SlidersHorizontal size={14} color={theme.textMuted} />
                <Text
                  style={[styles.resultCount, { color: theme.textSecondary }]}>
                  {filteredRecipes.length} công thức
                </Text>
              </View>

              <View style={styles.sortChips}>
                {SORT_OPTIONS.map((option) => {
                  const active = filter.sortBy === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setSortBy(option.key)}
                      style={[
                        styles.sortChip,
                        active && { backgroundColor: theme.primarySoft },
                      ]}>
                      <Text
                        style={[
                          styles.sortChipText,
                          {
                            color: active
                              ? theme.primary
                              : theme.textSecondary,
                          },
                        ]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() =>
              router.push({
                pathname: '/recipe/[id]',
                params: { id: item.id },
              })
            }
            onToggleLike={() => void toggleLike(item.id)}
            onToggleBookmark={() => void toggleBookmark(item.id)}
          />
        )}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Chưa tìm thấy công thức phù hợp
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
              Thử đổi từ khóa tìm kiếm hoặc tự thêm món ăn yêu thích của bạn nhé.
            </Text>
            <View style={styles.emptyActions}>
              {hasActiveFilter ? (
                <Button
                  title="Xóa bộ lọc"
                  variant="outline"
                  size="sm"
                  onPress={resetFilter}
                />
              ) : null}
              <Button
                title="Thêm công thức mới"
                variant="primary"
                size="sm"
                onPress={() => router.push('/recipe/create')}
              />
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  header: {
    paddingTop: 10,
    paddingBottom: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 13,
  },
  addFab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  addFabText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
  searchBar: {
    marginBottom: 12,
  },
  categoryRow: {
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sortLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  sortChips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  sortChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
