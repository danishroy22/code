import React, { useEffect, useState } from "react";
import { Text, TextStyle, StyleProp } from "react-native";

type AnimatedNumberProps = {
  value: number;
  style?: StyleProp<TextStyle>;
};

export default function AnimatedNumber({ value, style }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (displayValue === value) return;

    const step = value > displayValue ? 1 : -1;
    const duration = 300;
    const steps = Math.abs(value - displayValue);
    const stepDuration = duration / steps;

    let current = displayValue;
    const interval = setInterval(() => {
      current += step;
      setDisplayValue(current);

      if (current === value) {
        clearInterval(interval);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [value]);

  return <Text style={style}>{displayValue}</Text>;
}
