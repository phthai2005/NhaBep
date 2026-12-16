import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerStyle?: StyleProp<ViewStyle>;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export function Input({
  label,
  error,
  helperText,
  containerStyle,
  leftElement,
  rightElement,
  style,
  multiline,
  ...rest
}: InputProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.surface,
            borderColor: error ? theme.danger : theme.border,
          },
          multiline && styles.multilineContainer,
        ]}>
        {leftElement ? <View style={styles.left}>{leftElement}</View> : null}
        <TextInput
          placeholderTextColor={theme.textMuted}
          multiline={multiline}
          style={[
            styles.input,
            { color: theme.text },
            multiline && styles.multilineInput,
            style,
          ]}
          {...rest}
        />
        {rightElement ? <View style={styles.right}>{rightElement}</View> : null}
      </View>
      {error ? (
        <Text style={[styles.feedback, { color: theme.danger }]}>{error}</Text>
      ) : helperText ? (
        <Text style={[styles.feedback, { color: theme.textSecondary }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingVertical: 10,
    minHeight: 92,
  },
  left: {
    marginRight: 8,
  },
  right: {
    marginLeft: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  feedback: {
    fontSize: 12,
    marginTop: 5,
  },
});

export default Input;
