import { router } from 'expo-router';
import {
  Edit3,
  MapPin,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Input, ShareModal } from '@/components/common';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useRecipeStore from '@/store/useRecipeStore';
import { Recipe } from '@/types/recipe';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const currentUser = useRecipeStore((state) => state.currentUser);
  const recipes = useRecipeStore((state) => state.recipes);
  const updateProfile = useRecipeStore((state) => state.updateProfile);
  const deleteRecipe = useRecipeStore((state) => state.deleteRecipe);

  const [shareTarget, setShareTarget] = useState<Recipe | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(currentUser.name);
  const [draftBio, setDraftBio] = useState(currentUser.bio);
  const [draftLocation, setDraftLocation] = useState(currentUser.location ?? '');

  const myRecipes = useMemo(
    () =>
      recipes.filter(
        (item) => item.isUserCreated || item.author.id === currentUser.id
      ),
    [recipes, currentUser.id]
  );

  const bookmarkedCount = useMemo(
    () => recipes.filter((item) => item.isBookmarked).length,
    [recipes]
  );

  const totalLikes = useMemo(
    () => myRecipes.reduce((sum, item) => sum + item.likes, 0),
    [myRecipes]
  );

  const handleOpenEdit = () => {
    setDraftName(currentUser.name);
    setDraftBio(currentUser.bio);
    setDraftLocation(currentUser.location ?? '');
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    if (!draftName.trim()) return;
    await updateProfile({
      name: draftName.trim(),
      bio: draftBio.trim(),
      location: draftLocation.trim(),
    });
    setIsEditing(false);
  };

  const handleDeleteRecipe = (recipe: Recipe) => {
    Alert.alert(
      'Xóa công thức?',
      `Bạn có chắc muốn xóa "${recipe.title}" khỏi danh sách đã chia sẻ?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => void deleteRecipe(recipe.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: theme.text }]}>Hồ sơ</Text>
          <Pressable
            onPress={handleOpenEdit}
            style={[
              styles.editPill,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Edit3 size={15} color={theme.primary} />
            <Text style={[styles.editPillText, { color: theme.text }]}>
              Chỉnh sửa
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.profileTop}>
            <Image
              source={{ uri: currentUser.avatarUrl }}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <Text style={[styles.name, { color: theme.text }]}>
                {currentUser.name}
              </Text>
              <Text style={[styles.handle, { color: theme.primary }]}>
                {currentUser.handle}
              </Text>
              {currentUser.location ? (
                <View style={styles.locationRow}>
                  <MapPin size={13} color={theme.textMuted} />
                  <Text
                    style={[styles.location, { color: theme.textSecondary }]}>
                    {currentUser.location}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <Text style={[styles.bio, { color: theme.textSecondary }]}>
            {currentUser.bio}
          </Text>

          <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: theme.text }]}>
                {myRecipes.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Đã chia sẻ
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: theme.text }]}>
                {totalLikes}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Lượt thích
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: theme.text }]}>
                {bookmarkedCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Đã lưu
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: theme.text }]}>
                {currentUser.followersCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Theo dõi
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Công thức đã chia sẻ ({myRecipes.length})
          </Text>
          <Pressable
            onPress={() => router.push('/recipe/create')}
            style={styles.newRecipeLink}>
            <Plus size={16} color={theme.primary} />
            <Text style={[styles.newRecipeText, { color: theme.primary }]}>
              Thêm mới
            </Text>
          </Pressable>
        </View>

        {myRecipes.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Chưa có công thức nào được đăng
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
              Chia sẻ món tủ của bạn với cộng đồng Bếp Nhà nhé!
            </Text>
            <Button
              title="Đăng công thức ngay"
              size="sm"
              onPress={() => router.push('/recipe/create')}
            />
          </View>
        ) : (
          myRecipes.map((recipe) => (
            <Pressable
              key={recipe.id}
              onPress={() =>
                router.push({
                  pathname: '/recipe/[id]',
                  params: { id: recipe.id },
                })
              }
              style={[
                styles.recipeRow,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <Image
                source={{ uri: recipe.imageUrl }}
                style={styles.thumb}
                resizeMode="cover"
              />
              <View style={styles.recipeInfo}>
                <Text
                  style={[styles.recipeTitle, { color: theme.text }]}
                  numberOfLines={2}>
                  {recipe.title}
                </Text>
                <Text
                  style={[styles.recipeMeta, { color: theme.textSecondary }]}>
                  {recipe.category} •{' '}
                  {recipe.prepTimeMinutes + recipe.cookTimeMinutes} phút •{' '}
                  {recipe.likes} thích
                </Text>
              </View>
              <View style={styles.rowActions}>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    setShareTarget(recipe);
                  }}
                  hitSlop={8}
                  style={[
                    styles.actionIcon,
                    { backgroundColor: theme.primarySoft },
                  ]}>
                  <Share2 size={16} color={theme.primary} />
                </Pressable>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDeleteRecipe(recipe);
                  }}
                  hitSlop={8}
                  style={[
                    styles.actionIcon,
                    { backgroundColor: theme.dangerSoft },
                  ]}>
                  <Trash2 size={16} color={theme.danger} />
                </Pressable>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>

      <ShareModal
        visible={shareTarget !== null}
        recipe={shareTarget}
        onClose={() => setShareTarget(null)}
      />

      <Modal
        visible={isEditing}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditing(false)}>
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setIsEditing(false)}>
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Cập nhật hồ sơ
            </Text>
            <Input
              label="Tên hiển thị"
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Tên đầu bếp của bạn"
            />
            <Input
              label="Khu vực"
              value={draftLocation}
              onChangeText={setDraftLocation}
              placeholder="Ví dụ: Hà Nội, TP.HCM..."
            />
            <Input
              label="Giới thiệu"
              value={draftBio}
              onChangeText={setDraftBio}
              multiline
              placeholder="Đôi dòng về phong cách nấu ăn của bạn"
            />
            <View style={styles.modalActions}>
              <Button
                title="Hủy"
                variant="outline"
                onPress={() => setIsEditing(false)}
                style={styles.modalBtn}
              />
              <Button
                title="Lưu thay đổi"
                onPress={() => void handleSaveProfile()}
                style={styles.modalBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 14,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  editPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  profileCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
  },
  handle: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  location: {
    fontSize: 12.5,
  },
  bio: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  newRecipeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newRecipeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  recipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  thumb: {
    width: 66,
    height: 66,
    borderRadius: 12,
  },
  recipeInfo: {
    flex: 1,
  },
  recipeTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  recipeMeta: {
    fontSize: 12.5,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13.5,
    textAlign: 'center',
    marginBottom: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalBtn: {
    flex: 1,
  },
});
