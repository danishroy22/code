import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle } from 'react-native';
import { typography, buttons } from '../constants/styles';

type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps {
  variant?: ButtonVariant;
  onPress: () => void;
  children: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function Button({ 
  variant = 'primary', 
  onPress, 
  children,
  style,
  textStyle 
}: ButtonProps) {
  const buttonStyle = variant === 'primary' ? buttons.primary : buttons.secondary;
  const textTypography = variant === 'primary' ? typography.buttonPrimary : typography.buttonSecondary;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[buttonStyle, style]}
      activeOpacity={0.8}
    >
      <Text style={[textTypography, textStyle]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
