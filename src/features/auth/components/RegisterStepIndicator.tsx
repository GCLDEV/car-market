import React from 'react';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { HStack } from '@/shared/components/ui/hstack';
import { TOTAL_STEPS } from '../schemas/registerSchema';
import { useColors } from '@/shared/theme';

const SPRING = { damping: 18, stiffness: 140 };

interface RegisterStepIndicatorProps {
  currentStep: number;
}

function Bar({ index, currentStep }: { index: number; currentStep: number }) {
  const colors = useColors();

  const style = useAnimatedStyle(() => ({
    flex: withSpring(index <= currentStep ? 2 : 1, SPRING),
    opacity: withSpring(index <= currentStep ? 1 : 0.25, SPRING),
    backgroundColor: index <= currentStep ? colors.accent : colors.stepInactive,
  }));

  return (
    <Animated.View
      style={[{ height: 4, borderRadius: 2 }, style]}
    />
  );
}

export function RegisterStepIndicator({ currentStep }: RegisterStepIndicatorProps) {
  return (
    <HStack space="sm" className="px-8 mt-14 mb-6">
      {Array.from({ length: TOTAL_STEPS }, (_, i) => (
        <Bar key={i} index={i} currentStep={currentStep} />
      ))}
    </HStack>
  );
}
