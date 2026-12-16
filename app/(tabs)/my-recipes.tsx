import { router } from 'expo-router';
import { Bookmark, ChefHat, Plus, WifiOff } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/common';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useRecipeStore from '@/store/useRecipeStore';

type CollectionTab = 'saved' | 'created' | 'offline';

export default function MyRecipesScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [activeTab, setActiveTab] = useState<CollectionTab>('saved');

  const recipes = useRecipeStore((state) => state.recipes);
  const currentUser = useRecipeStore((state) => state.currentUser);
  const toggleLike = useRecipeStore((state) => state.toggleLike);
  const toggleBookmark = useRecipeStore((state) => state.toggleBookmark);

  const savedRecipes = useMemo(
    () => recipes.filter((item) => item.isBookmarked),
    [recipes]
  );

  const createdRecipes = useMemo(
    () =>
      recipes.filter(
        (item) => item.isUserCreated || item.author.id === currentUser.id
      ),
    [recipes, currentUser.id]
  );

  const offlineRecipes = useMemo(
    () => recipes.filter((item) => item.isOfflineSaved),
    [recipes]
  );

  const displayedRecipes =
    activeTab === 'saved'
      ? savedRecipes
      : activeTab === 'created'
      ? createdRecipes
      : offlineRecipes;

  const tabs: Array<{ key: CollectionTab; label: string; count: number }> = [
    { key: 'saved', label: 'Đã lưu', count: savedRecipes.length },
    { key: 'created', label: 'Tự tạo', count: createdRecipes.length },
    { key: 'offline', label: 'Offline', count: offlineRecipes.length },
  ];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Bộ sưu tập</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Công thức yêu thích, món tự tạo & bản lưu ngoại tuyến
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/recipe/create')}
          accessibilityLabel="Tạo công thức mới"
          style={({ pressed }) => [
            styles.createBtn,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}>
          <Plus size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <View
        style={[
          styles.segmentWrap,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.segmentItem,
                active && { backgroundColor: theme.surface },
              ]}>
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? theme.primary : theme.textSecondary },
                ]}>
                {tab.label} ({tab.count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={displayedRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            compact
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
              styles.emptyBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: theme.primarySoft },
              ]}>
              {activeTab === 'offline' ? (
                <WifiOff size={26} color={theme.primary} />
              ) : activeTab === 'created' ? (
                <ChefHat size={26} color={theme.primary} />
              ) : (
                <Bookmark size={26} color={theme.primary} />
              )}
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {activeTab === 'offline'
                ? 'Chưa có món nào lưu Offline'
                : activeTab === 'created'
                ? 'Bạn chưa tạo công thức nào'
                : 'Bộ sưu tập đang trống'}
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
              {activeTab === 'offline'
                ? 'Mở chi tiết một món ăn và bấm "Lưu Offline" để nấu ngay cả khi mất mạng.'
                : activeTab === 'created'
                ? 'Ghi lại công thức gia truyền của riêng bạn kèm nguyên liệu và bộ hẹn giờ.'
                : 'Nhấn biểu tượng dấu trang trên các món ăn để lưu lại xem sau.'}
            </Text>
            <Button
              title={
                activeTab === 'created'
                  ? 'Tạo công thức đầu tiên'
                  : 'Khám phá món ngon'
              }
              onPress={() =>
                activeTab === 'created'
                  ? router.push('/recipe/create')
                  : router.push('/(tabs)')
              }
              size="sm"
            />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  createBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  segmentWrap: {
    flexDirection: 'row',
    marginHorizontal: 16,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  emptyBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 26,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
});
