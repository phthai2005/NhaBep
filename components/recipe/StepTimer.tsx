import {
  BellRing,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { formatDuration } from '@/utils/scaleIngredients';

export interface StepTimerProps {
  durationSeconds: number;
  label?: string;
  onComplete?: () => void;
}

export function StepTimer({
  durationSeconds,
  label = 'Hẹn giờ cho bước này',
  onComplete,
}: StepTimerProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  const [totalSeconds, setTotalSeconds] = useState(durationSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Reset whenever durationSeconds prop changes (switching to another step)
  useEffect(() => {
    setTotalSeconds(durationSeconds);
    setRemainingSeconds(durationSeconds);
    setIsRunning(false);
    setIsFinished(false);
  }, [durationSeconds]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          setIsFinished(true);
          if (Platform.OS !== 'web') {
            Vibration.vibrate([0, 350, 200, 350]);
          }
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const progress =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, (totalSeconds - remainingSeconds) / totalSeconds))
      : 0;

  const handleToggle = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(totalSeconds);
      setIsFinished(false);
      setIsRunning(true);
      return;
    }
    setIsFinished(false);
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsFinished(false);
    setTotalSeconds(durationSeconds);
    setRemainingSeconds(durationSeconds);
  };

  const handleAddMinute = () => {
    setTotalSeconds((prev) => prev + 60);
    setRemainingSeconds((prev) => prev + 60);
    setIsFinished(false);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isFinished ? theme.accentSoft : theme.surfaceAlt,
          borderColor: isFinished ? theme.accent : theme.border,
        },
      ]}>
      <View style={styles.header}>
        <View style={styles.labelRow}>
          {isFinished ? (
            <BellRing size={17} color={theme.accent} />
          ) : (
            <Timer size={17} color={theme.primary} />
          )}
          <Text
            style={[
              styles.label,
              { color: isFinished ? theme.accent : theme.textSecondary },
            ]}>
            {isFinished ? 'Hết giờ! Kiểm tra món ngay' : label}
          </Text>
        </View>

        <Pressable
          onPress={handleAddMinute}
          style={[styles.addBtn, { backgroundColor: theme.surface }]}>
          <Plus size={13} color={theme.text} />
          <Text style={[styles.addBtnText, { color: theme.text }]}>1 phút</Text>
        </Pressable>
      </View>

      <Text
        style={[
          styles.countdown,
          { color: isFinished ? theme.accent : theme.text },
        ]}>
        {formatDuration(remainingSeconds)}
      </Text>

      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${progress * 100}%`,
              backgroundColor: isFinished ? theme.accent : theme.primary,
            },
          ]}
        />
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={handleToggle}
          style={({ pressed }) => [
            styles.primaryControl,
            { backgroundColor: isRunning ? theme.warning : theme.primary },
            pressed && styles.pressed,
          ]}>
          {isRunning ? (
            <Pause size={18} color="#FFFFFF" />
          ) : (
            <Play size={18} color="#FFFFFF" />
          )}
          <Text style={styles.primaryControlText}>
            {isRunning ? 'Tạm dừng' : isFinished ? 'Chạy lại' : 'Bắt đầu đếm'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleReset}
          accessibilityLabel="Đặt lại đồng hồ"
          style={({ pressed }) => [
            styles.resetControl,
            { backgroundColor: theme.surface, borderColor: theme.border },
            pressed && styles.pressed,
          ]}>
          <RotateCcw size={18} color={theme.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  countdown: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
    marginVertical: 6,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 14,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryControl: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryControlText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  resetControl: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});

export default StepTimer;
