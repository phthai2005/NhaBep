import { router } from 'expo-router';
import { Plus, Timer, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, Input } from '@/components/common';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useRecipeStore from '@/store/useRecipeStore';
import { Ingredient, RecipeCategory, RecipeDifficulty } from '@/types/recipe';

type SelectableCategory = Exclude<RecipeCategory, 'Tất cả'>;

const CATEGORIES: SelectableCategory[] = [
  'Món chính',
  'Canh & Súp',
  'Ăn sáng',
  'Chay',
  'Ăn vặt',
  'Đồ uống',
];

const DIFFICULTIES: RecipeDifficulty[] = ['Dễ', 'Trung bình', 'Khó'];

const INGREDIENT_CATEGORIES: NonNullable<Ingredient['category']>[] = [
  'Thịt & Hải sản',
  'Rau củ',
  'Gia vị',
  'Khô & Hạt',
  'Khác',
];

interface DraftIngredient {
  key: string;
  name: string;
  amount: string;
  unit: string;
  category: NonNullable<Ingredient['category']>;
}

interface DraftStep {
  key: string;
  title: string;
  instruction: string;
  timerMinutes: string;
}

export default function CreateRecipeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const createRecipe = useRecipeStore((state) => state.createRecipe);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState<SelectableCategory>('Món chính');
  const [difficulty, setDifficulty] = useState<RecipeDifficulty>('Dễ');
  const [prepTime, setPrepTime] = useState('15');
  const [cookTime, setCookTime] = useState('30');
  const [servings, setServings] = useState('4');
  const [submitting, setSubmitting] = useState(false);

  const [ingredients, setIngredients] = useState<DraftIngredient[]>([
    {
      key: 'ing-1',
      name: '',
      amount: '',
      unit: 'g',
      category: 'Thịt & Hải sản',
    },
  ]);

  const [steps, setSteps] = useState<DraftStep[]>([
    {
      key: 'step-1',
      title: '',
      instruction: '',
      timerMinutes: '',
    },
  ]);

  const updateIngredient = (
    key: string,
    patch: Partial<DraftIngredient>
  ) => {
    setIngredients((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
  };

  const addIngredientRow = () => {
    setIngredients((prev) => [
      ...prev,
      {
        key: `ing-${Date.now()}-${prev.length}`,
        name: '',
        amount: '',
        unit: 'g',
        category: 'Rau củ',
      },
    ]);
  };

  const removeIngredientRow = (key: string) => {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((item) => item.key !== key) : prev
    );
  };

  const updateStep = (key: string, patch: Partial<DraftStep>) => {
    setSteps((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
  };

  const addStepRow = () => {
    setSteps((prev) => [
      ...prev,
      {
        key: `step-${Date.now()}-${prev.length}`,
        title: '',
        instruction: '',
        timerMinutes: '',
      },
    ]);
  };

  const removeStepRow = (key: string) => {
    setSteps((prev) =>
      prev.length > 1 ? prev.filter((item) => item.key !== key) : prev
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Thiếu tên món', 'Vui lòng nhập tên công thức.');
      return;
    }

    const validIngredients = ingredients
      .filter((item) => item.name.trim().length > 0)
      .map((item) => {
        const parsedAmount = item.amount.trim()
          ? Number(item.amount.replace(',', '.'))
          : null;
        return {
          name: item.name.trim(),
          amount:
            parsedAmount !== null && !Number.isNaN(parsedAmount)
              ? parsedAmount
              : null,
          unit: item.unit.trim() || 'vừa đủ',
          category: item.category,
        };
      });

    if (validIngredients.length === 0) {
      Alert.alert('Thiếu nguyên liệu', 'Hãy thêm ít nhất 1 nguyên liệu.');
      return;
    }

    const validSteps = steps
      .filter((step) => step.instruction.trim().length > 0)
      .map((step) => {
        const mins = step.timerMinutes.trim()
          ? Number(step.timerMinutes.replace(',', '.'))
          : 0;
        return {
          title: step.title.trim() || undefined,
          instruction: step.instruction.trim(),
          timerSeconds:
            !Number.isNaN(mins) && mins > 0 ? Math.round(mins * 60) : undefined,
        };
      });

    if (validSteps.length === 0) {
      Alert.alert('Thiếu các bước làm', 'Hãy nhập ít nhất 1 bước hướng dẫn.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createRecipe({
        title: title.trim(),
        description:
          description.trim() || 'Công thức tự tạo ấm cúng từ Bếp Nhà.',
        imageUrl: imageUrl.trim(),
        category,
        difficulty,
        prepTimeMinutes: Math.max(0, Number(prepTime) || 0),
        cookTimeMinutes: Math.max(1, Number(cookTime) || 15),
        servings: Math.max(1, Number(servings) || 2),
        ingredients: validIngredients,
        steps: validSteps,
      });

      router.replace({
        pathname: '/recipe/[id]',
        params: { id: created.id },
      });
    } catch {
      Alert.alert('Lỗi', 'Không thể lưu công thức lúc này. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Thông tin món ăn
        </Text>

        <Input
          label="Tên món ăn *"
          value={title}
          onChangeText={setTitle}
          placeholder="Ví dụ: Cá lóc kho tiêu tộ"
        />

        <Input
          label="Mô tả ngắn"
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Hương vị nổi bật, ăn kèm với gì ngon nhất..."
        />

        <Input
          label="Đường dẫn ảnh (không bắt buộc)"
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
          placeholder="https://... (để trống sẽ dùng ảnh mặc định)"
        />

        <Text style={[styles.fieldLabel, { color: theme.text }]}>Danh mục</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : theme.textSecondary },
                  ]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { color: theme.text }]}>Độ khó</Text>
        <View style={styles.chipWrap}>
          {DIFFICULTIES.map((item) => {
            const active = difficulty === item;
            return (
              <Pressable
                key={item}
                onPress={() => setDifficulty(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : theme.textSecondary },
                  ]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.tripleRow}>
          <Input
            label="Sơ chế (phút)"
            value={prepTime}
            onChangeText={setPrepTime}
            keyboardType="number-pad"
            containerStyle={styles.tripleItem}
          />
          <Input
            label="Nấu (phút)"
            value={cookTime}
            onChangeText={setCookTime}
            keyboardType="number-pad"
            containerStyle={styles.tripleItem}
          />
          <Input
            label="Khẩu phần"
            value={servings}
            onChangeText={setServings}
            keyboardType="number-pad"
            containerStyle={styles.tripleItem}
          />
        </View>

        {/* Ingredients Builder */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Nguyên liệu ({ingredients.length})
          </Text>
          <Pressable onPress={addIngredientRow} style={styles.addRowBtn}>
            <Plus size={16} color={theme.primary} />
            <Text style={[styles.addRowText, { color: theme.primary }]}>
              Thêm dòng
            </Text>
          </Pressable>
        </View>

        {ingredients.map((item, idx) => (
          <View
            key={item.key}
            style={[
              styles.cardBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardIndex, { color: theme.textSecondary }]}>
                Nguyên liệu #{idx + 1}
              </Text>
              {ingredients.length > 1 ? (
                <Pressable
                  onPress={() => removeIngredientRow(item.key)}
                  hitSlop={8}>
                  <Trash2 size={16} color={theme.danger} />
                </Pressable>
              ) : null}
            </View>

            <Input
              placeholder="Tên nguyên liệu (vd: Thịt ba chỉ)"
              value={item.name}
              onChangeText={(text) => updateIngredient(item.key, { name: text })}
              containerStyle={styles.compactInput}
            />

            <View style={styles.doubleRow}>
              <Input
                placeholder="Định lượng (vd: 500)"
                value={item.amount}
                onChangeText={(text) =>
                  updateIngredient(item.key, { amount: text })
                }
                keyboardType="decimal-pad"
                containerStyle={styles.doubleItem}
              />
              <Input
                placeholder="Đơn vị (g, ml, quả...)"
                value={item.unit}
                onChangeText={(text) =>
                  updateIngredient(item.key, { unit: text })
                }
                containerStyle={styles.doubleItem}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.miniChipRow}>
              {INGREDIENT_CATEGORIES.map((cat) => {
                const selected = item.category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() =>
                      updateIngredient(item.key, { category: cat })
                    }
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: selected
                          ? theme.primarySoft
                          : theme.surfaceAlt,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.miniChipText,
                        {
                          color: selected
                            ? theme.primary
                            : theme.textSecondary,
                        },
                      ]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ))}

        {/* Steps Builder */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Các bước nấu & hẹn giờ ({steps.length})
          </Text>
          <Pressable onPress={addStepRow} style={styles.addRowBtn}>
            <Plus size={16} color={theme.primary} />
            <Text style={[styles.addRowText, { color: theme.primary }]}>
              Thêm bước
            </Text>
          </Pressable>
        </View>

        {steps.map((step, idx) => (
          <View
            key={step.key}
            style={[
              styles.cardBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardIndex, { color: theme.primary }]}>
                Bước {idx + 1}
              </Text>
              {steps.length > 1 ? (
                <Pressable onPress={() => removeStepRow(step.key)} hitSlop={8}>
                  <Trash2 size={16} color={theme.danger} />
                </Pressable>
              ) : null}
            </View>

            <Input
              placeholder="Tiêu đề bước (vd: Ướp thịt)"
              value={step.title}
              onChangeText={(text) => updateStep(step.key, { title: text })}
              containerStyle={styles.compactInput}
            />

            <Input
              placeholder="Mô tả chi tiết thao tác..."
              value={step.instruction}
              onChangeText={(text) =>
                updateStep(step.key, { instruction: text })
              }
              multiline
              containerStyle={styles.compactInput}
            />

            <Input
              placeholder="Hẹn giờ (phút) — để trống nếu không cần"
              value={step.timerMinutes}
              onChangeText={(text) =>
                updateStep(step.key, { timerMinutes: text })
              }
              keyboardType="decimal-pad"
              leftElement={<Timer size={16} color={theme.warning} />}
              containerStyle={styles.noBottomMargin}
            />
          </View>
        ))}

        <Button
          title="Lưu & chia sẻ công thức"
          size="lg"
          fullWidth
          loading={submitting}
          onPress={() => void handleSubmit()}
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 44,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tripleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tripleItem: {
    flex: 1,
  },
  doubleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  doubleItem: {
    flex: 1,
    marginBottom: 8,
  },
  addRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  addRowText: {
    fontSize: 14,
    fontWeight: '700',
  },
  cardBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardIndex: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  compactInput: {
    marginBottom: 10,
  },
  noBottomMargin: {
    marginBottom: 0,
  },
  miniChipRow: {
    gap: 6,
  },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  miniChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 12,
  },
});
