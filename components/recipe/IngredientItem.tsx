import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { Ingredient } from '@/types/recipe';
import { formatAmount, scaleAmount } from '@/utils/scaleIngredients';

export interface IngredientItemProps {
  ingredient: Ingredient;
  baseServings: number;
  targetServings: number;
  checked: boolean;
  onToggle: () => void;
}

export function IngredientItem({
  ingredient,
  baseServings,
  targetServings,
  checked,
  onToggle,
}: IngredientItemProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const scaled = scaleAmount(ingredient.amount, baseServings, targetServings);
  const formattedQty = formatAmount(scaled);
  const quantityLabel = formattedQty
    ? `${formattedQty} ${ingredient.unit}`.trim()
    : ingredient.unit;

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: checked ? theme.accentSoft : theme.surface,
          borderColor: checked ? theme.accent : theme.border,
        },
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.checkbox,
          {
            backgroundColor: checked ? theme.accent : 'transparent',
            borderColor: checked ? theme.accent : theme.textMuted,
          },
        ]}>
        {checked ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
      </View>

      <View style={styles.info}>
        <Text
          style={[
            styles.name,
            { color: checked ? theme.textSecondary : theme.text },
            checked && styles.strikethrough,
          ]}>
          {ingredient.name}
        </Text>
        {ingredient.note ? (
          <Text style={[styles.note, { color: theme.textMuted }]}>
            {ingredient.note}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.qtyPill,
          {
            backgroundColor: checked ? theme.surface : theme.surfaceAlt,
          },
        ]}>
        <Text
          style={[
            styles.qtyText,
            { color: checked ? theme.accent : theme.primary },
          ]}>
          {quantityLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  pressed: {
    opacity: 0.88,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  note: {
    fontSize: 12.5,
    marginTop: 2,
  },
  qtyPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

export default IngredientItem;
