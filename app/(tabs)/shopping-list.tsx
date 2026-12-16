import {
  Check,
  Plus,
  ShoppingBasket,
  Trash2,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/common';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useCookingStore from '@/store/useCookingStore';
import { ShoppingListItem } from '@/types/recipe';
import { formatAmount } from '@/utils/scaleIngredients';

const CATEGORY_ORDER: ShoppingListItem['category'][] = [
  'Thịt & Hải sản',
  'Rau củ',
  'Gia vị',
  'Khô & Hạt',
  'Khác',
];

export default function ShoppingListScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const shoppingList = useCookingStore((state) => state.shoppingList);
  const addManualShoppingItem = useCookingStore(
    (state) => state.addManualShoppingItem
  );
  const toggleShoppingItem = useCookingStore(
    (state) => state.toggleShoppingItem
  );
  const removeShoppingItem = useCookingStore(
    (state) => state.removeShoppingItem
  );
  const clearCheckedShoppingItems = useCookingStore(
    (state) => state.clearCheckedShoppingItems
  );
  const clearAllShoppingItems = useCookingStore(
    (state) => state.clearAllShoppingItems
  );

  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newUnit, setNewUnit] = useState('');

  const checkedCount = useMemo(
    () => shoppingList.filter((item) => item.checked).length,
    [shoppingList]
  );

  const groupedItems = useMemo(() => {
    const groups = new Map<ShoppingListItem['category'], ShoppingListItem[]>();
    for (const cat of CATEGORY_ORDER) {
      groups.set(cat, []);
    }
    for (const item of shoppingList) {
      const cat = item.category ?? 'Khác';
      const list = groups.get(cat) ?? [];
      list.push(item);
      groups.set(cat, list);
    }
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: groups.get(category) ?? [],
    })).filter((section) => section.items.length > 0);
  }, [shoppingList]);

  const handleQuickAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;

    const parsedAmount = newAmount.trim()
      ? Number(newAmount.replace(',', '.'))
      : null;

    await addManualShoppingItem(
      trimmed,
      parsedAmount !== null && !Number.isNaN(parsedAmount) ? parsedAmount : null,
      newUnit.trim() || 'phần',
      'Khác'
    );

    setNewName('');
    setNewAmount('');
    setNewUnit('');
  };

  const handleClearAll = () => {
    Alert.alert(
      'Xóa toàn bộ danh sách?',
      'Tất cả nguyên liệu trong giỏ đi chợ sẽ bị xóa.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa tất cả',
          style: 'destructive',
          onPress: () => void clearAllShoppingItems(),
        },
      ]
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            Danh sách đi chợ
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Tự động gom nguyên liệu thiếu từ các món bạn chọn
          </Text>
        </View>

        {shoppingList.length > 0 ? (
          <Pressable
            onPress={handleClearAll}
            hitSlop={8}
            style={[styles.iconBtn, { backgroundColor: theme.dangerSoft }]}>
            <Trash2 size={18} color={theme.danger} />
          </Pressable>
        ) : null}
      </View>

      <View
        style={[
          styles.quickAddCard,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}>
        <View style={styles.quickAddRow}>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Thêm nhanh (vd: Hành lá)"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              styles.nameInput,
              {
                color: theme.text,
                backgroundColor: theme.surfaceAlt,
              },
            ]}
          />
          <TextInput
            value={newAmount}
            onChangeText={setNewAmount}
            placeholder="SL"
            keyboardType="decimal-pad"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              styles.qtyInput,
              {
                color: theme.text,
                backgroundColor: theme.surfaceAlt,
              },
            ]}
          />
          <TextInput
            value={newUnit}
            onChangeText={setNewUnit}
            placeholder="Đơn vị"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              styles.unitInput,
              {
                color: theme.text,
                backgroundColor: theme.surfaceAlt,
              },
            ]}
          />
          <Pressable
            onPress={() => void handleQuickAdd()}
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: theme.primary },
              pressed && styles.pressed,
            ]}>
            <Plus size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {shoppingList.length > 0 ? (
        <View style={styles.summaryBar}>
          <Text style={[styles.summaryText, { color: theme.textSecondary }]}>
            Đã mua {checkedCount}/{shoppingList.length} nguyên liệu
          </Text>
          {checkedCount > 0 ? (
            <Pressable onPress={() => void clearCheckedShoppingItems()}>
              <Text style={[styles.clearCheckedText, { color: theme.primary }]}>
                Dọn mục đã mua
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {groupedItems.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: theme.primarySoft },
              ]}>
              <ShoppingBasket size={28} color={theme.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Giỏ đi chợ đang trống
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary }]}>
              Khi xem chi tiết món ăn, hãy tick những nguyên liệu đã có sẵn ở nhà
              rồi bấm “Gom nguyên liệu thiếu” để tự động đưa vào đây.
            </Text>
          </View>
        ) : (
          groupedItems.map((section) => (
            <View key={section.category} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                {section.category} ({section.items.length})
              </Text>

              {section.items.map((item) => {
                const qty = formatAmount(item.amount);
                const qtyText = qty ? `${qty} ${item.unit}`.trim() : item.unit;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => void toggleShoppingItem(item.id)}
                    style={[
                      styles.itemRow,
                      {
                        backgroundColor: item.checked
                          ? theme.accentSoft
                          : theme.surface,
                        borderColor: item.checked ? theme.accent : theme.border,
                      },
                    ]}>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: item.checked
                            ? theme.accent
                            : 'transparent',
                          borderColor: item.checked
                            ? theme.accent
                            : theme.textMuted,
                        },
                      ]}>
                      {item.checked ? (
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      ) : null}
                    </View>

                    <View style={styles.itemBody}>
                      <Text
                        style={[
                          styles.itemName,
                          {
                            color: item.checked
                              ? theme.textSecondary
                              : theme.text,
                          },
                          item.checked && styles.strikethrough,
                        ]}>
                        {item.name}
                      </Text>
                      {item.recipeTitles.length > 0 ? (
                        <Text
                          style={[styles.itemMeta, { color: theme.textMuted }]}
                          numberOfLines={1}>
                          {item.recipeTitles.join(' • ')}
                        </Text>
                      ) : null}
                    </View>

                    {qtyText ? (
                      <View
                        style={[
                          styles.qtyBadge,
                          { backgroundColor: theme.surfaceAlt },
                        ]}>
                        <Text
                          style={[
                            styles.qtyText,
                            {
                              color: item.checked
                                ? theme.accent
                                : theme.primary,
                            },
                          ]}>
                          {qtyText}
                        </Text>
                      </View>
                    ) : null}

                    <Pressable
                      onPress={() => void removeShoppingItem(item.id)}
                      hitSlop={8}
                      style={styles.removeBtn}>
                      <Trash2 size={16} color={theme.textMuted} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}

        {checkedCount > 0 ? (
          <Button
            title={`Xóa ${checkedCount} mục đã mua`}
            variant="secondary"
            onPress={() => void clearCheckedShoppingItems()}
            style={styles.bottomClearBtn}
          />
        ) : null}
      </ScrollView>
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
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddCard: {
    marginHorizontal: 16,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  quickAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 13.5,
  },
  nameInput: {
    flex: 1.6,
  },
  qtyInput: {
    width: 52,
    textAlign: 'center',
  },
  unitInput: {
    width: 72,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  clearCheckedText: {
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  itemMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  qtyBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  qtyText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  removeBtn: {
    padding: 4,
  },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    marginTop: 18,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomClearBtn: {
    marginTop: 6,
  },
});
