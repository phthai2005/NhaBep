import { useKeepAwake } from 'expo-keep-awake';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Lightbulb,
  ListChecks,
  PartyPopper,
  RotateCcw,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/common';
import { StepTimer } from '@/components/recipe/StepTimer';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import useCookingStore from '@/store/useCookingStore';
import useRecipeStore from '@/store/useRecipeStore';
import { scaleIngredients } from '@/utils/scaleIngredients';

export default function CookModeScreen() {
  useKeepAwake();

  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const recipe = useRecipeStore((state) =>
    state.recipes.find((item) => item.id === id)
  );
  const progress = useCookingStore((state) =>
    id ? state.progressByRecipe[id] : undefined
  );
  const setCurrentStep = useCookingStore((state) => state.setCurrentStep);
  const toggleStepCompleted = useCookingStore(
    (state) => state.toggleStepCompleted
  );
  const resetCookingProgress = useCookingStore(
    (state) => state.resetCookingProgress
  );

  const [showIngredients, setShowIngredients] = useState(false);

  const currentStepIndex = progress?.currentStepIndex ?? 0;
  const completedStepIds = progress?.completedStepIds ?? [];
  const servings = progress?.servings ?? recipe?.servings ?? 2;

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return scaleIngredients(recipe.ingredients, recipe.servings, servings);
  }, [recipe, servings]);

  if (!recipe || recipe.steps.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <Text style={[styles.emptyTitle, { color: theme.text }]}>
          Không có hướng dẫn nấu ăn
        </Text>
        <Button title="Quay lại" onPress={() => router.back()} />
      </View>
    );
  }

  const safeIndex = Math.min(currentStepIndex, recipe.steps.length - 1);
  const currentStep = recipe.steps[safeIndex];
  const isCurrentDone = completedStepIds.includes(currentStep.id);
  const isLastStep = safeIndex === recipe.steps.length - 1;
  const allCompleted =
    recipe.steps.length > 0 &&
    recipe.steps.every((step) => completedStepIds.includes(step.id));

  const progressRatio = (safeIndex + 1) / recipe.steps.length;

  const handleFinish = async () => {
    if (!isCurrentDone) {
      await toggleStepCompleted(recipe, currentStep.id);
    }
    Alert.alert(
      'Chúc ngon miệng! 🎉',
      `Bạn đã hoàn thành món "${recipe.title}".`,
      [
        {
          text: 'Nấu lại từ đầu',
          onPress: () => void resetCookingProgress(recipe.id),
        },
        {
          text: 'Xong',
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Stack.Screen
        options={{
          title: `Bước ${safeIndex + 1}/${recipe.steps.length}`,
          headerRight: () => (
            <Pressable
              onPress={() => setShowIngredients((prev) => !prev)}
              style={[
                styles.ingToggle,
                {
                  backgroundColor: showIngredients
                    ? theme.primarySoft
                    : theme.surfaceAlt,
                },
              ]}>
              <ListChecks
                size={16}
                color={showIngredients ? theme.primary : theme.text}
              />
              <Text
                style={[
                  styles.ingToggleText,
                  { color: showIngredients ? theme.primary : theme.text },
                ]}>
                Nguyên liệu
              </Text>
            </Pressable>
          ),
        }}
      />

      {/* Step progress bar */}
      <View style={styles.progressWrap}>
        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressRatio * 100}%`,
                backgroundColor: theme.primary,
              },
            ]}
          />
        </View>
        <View style={styles.stepDotsRow}>
          {recipe.steps.map((step, idx) => {
            const done = completedStepIds.includes(step.id);
            const active = idx === safeIndex;
            return (
              <Pressable
                key={step.id}
                onPress={() => void setCurrentStep(recipe, idx)}
                style={[
                  styles.stepDot,
                  {
                    backgroundColor: active
                      ? theme.primary
                      : done
                      ? theme.accent
                      : theme.surfaceAlt,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.stepDotText,
                    { color: active || done ? '#FFFFFF' : theme.textSecondary },
                  ]}>
                  {idx + 1}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {showIngredients ? (
          <View
            style={[
              styles.ingredientsPanel,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Text style={[styles.panelTitle, { color: theme.text }]}>
              Định lượng cho {servings} người ăn
            </Text>
            {scaledIngredients.map((ing) => (
              <View
                key={ing.id}
                style={[
                  styles.panelRow,
                  { borderBottomColor: theme.border },
                ]}>
                <Text style={[styles.panelName, { color: theme.text }]}>
                  {ing.name}
                </Text>
                <Text style={[styles.panelQty, { color: theme.primary }]}>
                  {ing.displayAmount
                    ? `${ing.displayAmount} ${ing.unit}`.trim()
                    : ing.unit}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View
          style={[
            styles.stepCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View style={styles.stepTopRow}>
            <Text style={[styles.recipeLabel, { color: theme.primary }]}>
              {recipe.title}
            </Text>
            <Pressable
              onPress={() => void toggleStepCompleted(recipe, currentStep.id)}
              style={styles.doneBtn}>
              {isCurrentDone ? (
                <CheckCircle2 size={20} color={theme.accent} />
              ) : (
                <Circle size={20} color={theme.textMuted} />
              )}
              <Text
                style={[
                  styles.doneText,
                  { color: isCurrentDone ? theme.accent : theme.textSecondary },
                ]}>
                {isCurrentDone ? 'Đã xong' : 'Đánh dấu xong'}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.stepHeading, { color: theme.text }]}>
            {currentStep.title
              ? `Bước ${currentStep.order}: ${currentStep.title}`
              : `Bước ${currentStep.order}`}
          </Text>

          <Text style={[styles.instruction, { color: theme.text }]}>
            {currentStep.instruction}
          </Text>

          {currentStep.tip ? (
            <View
              style={[
                styles.tipBox,
                { backgroundColor: theme.warningSoft },
              ]}>
              <Lightbulb size={18} color={theme.warning} />
              <Text style={[styles.tipText, { color: theme.text }]}>
                Mẹo nhỏ: {currentStep.tip}
              </Text>
            </View>
          ) : null}

          {currentStep.timerSeconds ? (
            <StepTimer
              durationSeconds={currentStep.timerSeconds}
              label={`Hẹn giờ bước ${currentStep.order}`}
              onComplete={() => {
                if (!isCurrentDone) {
                  void toggleStepCompleted(recipe, currentStep.id);
                }
              }}
            />
          ) : null}
        </View>

        {allCompleted ? (
          <View
            style={[
              styles.doneBanner,
              { backgroundColor: theme.accentSoft, borderColor: theme.accent },
            ]}>
            <PartyPopper size={22} color={theme.accent} />
            <View style={styles.doneBannerBody}>
              <Text style={[styles.doneBannerTitle, { color: theme.accent }]}>
                Tất cả các bước đã hoàn thành!
              </Text>
              <Text
                style={[
                  styles.doneBannerDesc,
                  { color: theme.textSecondary },
                ]}>
                Món ăn đã sẵn sàng để dọn ra mâm rồi.
              </Text>
            </View>
            <Pressable
              onPress={() => void resetCookingProgress(recipe.id)}
              hitSlop={8}>
              <RotateCcw size={18} color={theme.accent} />
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Step Navigation */}
      <View
        style={[
          styles.navBar,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}>
        <Button
          title="Bước trước"
          variant="outline"
          disabled={safeIndex === 0}
          leftIcon={<ChevronLeft size={18} color={theme.text} />}
          onPress={() => void setCurrentStep(recipe, safeIndex - 1)}
          style={styles.navBtn}
        />

        {isLastStep ? (
          <Button
            title="Hoàn thành món"
            variant="primary"
            onPress={() => void handleFinish()}
            style={styles.navBtn}
          />
        ) : (
          <Button
            title="Bước tiếp theo"
            variant="primary"
            rightIcon={<ChevronRight size={18} color="#FFFFFF" />}
            onPress={async () => {
              if (!isCurrentDone) {
                await toggleStepCompleted(recipe, currentStep.id);
              }
              await setCurrentStep(recipe, safeIndex + 1);
            }}
            style={styles.navBtn}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  ingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ingToggleText: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  stepDotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotText: {
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  ingredientsPanel: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  panelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  panelName: {
    fontSize: 14,
    flex: 1,
  },
  panelQty: {
    fontSize: 14,
    fontWeight: '700',
  },
  stepCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  stepTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  recipeLabel: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  doneText: {
    fontSize: 13,
    fontWeight: '600',
  },
  stepHeading: {
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 12,
  },
  instruction: {
    fontSize: 17,
    lineHeight: 27,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    marginTop: 14,
  },
  tipText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
  },
  doneBannerBody: {
    flex: 1,
  },
  doneBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  doneBannerDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  navBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 22,
    borderTopWidth: 1,
  },
  navBtn: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
});
