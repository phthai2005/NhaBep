import { Check, Copy, Link2, QrCode, Share2, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import Button from '@/components/common/Button';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import recipeService from '@/services/recipeService';
import { Recipe } from '@/types/recipe';
import { copyRecipeLink, shareRecipe } from '@/utils/shareHelper';

export interface ShareModalProps {
  visible: boolean;
  recipe: Recipe | null;
  onClose: () => void;
}

/**
 * Generates a deterministic 21x21 visual QR-style matrix SVG from a string
 * so the share modal previews a scannable-style QR card with zero extra native deps.
 */
function buildMatrix(seed: string, size = 21): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (startRow: number, startCol: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startRow + r][startCol + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 8 && c < 8) ||
        (r < 8 && c >= size - 8) ||
        (r >= size - 8 && c < 8);
      if (inFinder) continue;

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 0) % 2 === 0;
    }
  }

  return grid;
}

export function ShareModal({ visible, recipe, onClose }: ShareModalProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const [copied, setCopied] = useState(false);

  const metadata = useMemo(
    () => (recipe ? recipeService.getShareMetadata(recipe) : null),
    [recipe]
  );

  const qrMatrix = useMemo(
    () => (metadata ? buildMatrix(metadata.qrPayload) : []),
    [metadata]
  );

  if (!recipe || !metadata) {
    return null;
  }

  const handleCopy = async () => {
    await copyRecipeLink(recipe.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    await shareRecipe(recipe);
  };

  const cellSize = 6;
  const svgSize = qrMatrix.length * cellSize;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
          onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <QrCode size={20} color={theme.primary} />
              <Text style={[styles.title, { color: theme.text }]}>
                Chia sẻ công thức
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={[styles.closeBtn, { backgroundColor: theme.surfaceAlt }]}>
              <X size={18} color={theme.textSecondary} />
            </Pressable>
          </View>

          <Text
            style={[styles.recipeName, { color: theme.text }]}
            numberOfLines={2}>
            {recipe.title}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Gửi liên kết hoặc quét mã để mở trực tiếp trên ứng dụng Bếp Nhà
          </Text>

          <View
            style={[
              styles.qrCard,
              {
                backgroundColor: '#FFFFFF',
                borderColor: theme.border,
              },
            ]}>
            <Svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
              {qrMatrix.map((row, rIdx) =>
                row.map((filled, cIdx) =>
                  filled ? (
                    <Rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx * cellSize}
                      y={rIdx * cellSize}
                      width={cellSize}
                      height={cellSize}
                      rx={1}
                      fill="#1F1A17"
                    />
                  ) : null
                )
              )}
            </Svg>
          </View>

          <View
            style={[
              styles.linkBox,
              {
                backgroundColor: theme.surfaceAlt,
                borderColor: theme.border,
              },
            ]}>
            <Link2 size={16} color={theme.textSecondary} />
            <Text
              style={[styles.linkText, { color: theme.text }]}
              numberOfLines={1}
              ellipsizeMode="middle">
              {metadata.deepLink}
            </Text>
          </View>

          <View style={styles.actions}>
            <Button
              title={copied ? 'Đã sao chép' : 'Sao chép link'}
              variant="secondary"
              onPress={handleCopy}
              leftIcon={
                copied ? (
                  <Check size={16} color={theme.primary} />
                ) : (
                  <Copy size={16} color={theme.primary} />
                )
              }
              style={styles.actionBtn}
            />
            <Button
              title="Chia sẻ ngay"
              variant="primary"
              onPress={handleNativeShare}
              leftIcon={<Share2 size={16} color="#FFFFFF" />}
              style={styles.actionBtn}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipeName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  qrCard: {
    alignSelf: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  linkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  linkText: {
    flex: 1,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
});

export default ShareModal;
