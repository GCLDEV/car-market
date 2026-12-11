import React from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { HStack } from '@/shared/components/ui/hstack';
import { useColors } from '@/shared/theme';
import type { OnboardingSlideData } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingPaginationProps {
  slides: OnboardingSlideData[];
  scrollX: SharedValue<number>;
}

function Dot({
  index,
  scrollX,
  accentColor,
  placeholderColor,
}: {
  index: number;
  scrollX: SharedValue<number>;
  accentColor: string;
  placeholderColor: string;
}) {
  const style = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    return {
      width: interpolate(scrollX.value, inputRange, [8, 32, 8], 'clamp'),
      opacity: interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], 'clamp'),
      backgroundColor: interpolateColor(scrollX.value, inputRange, [
        placeholderColor,
        accentColor,
        placeholderColor,
      ]),
    };
  });

  return (
    <Animated.View
      style={[
        {
          height: 8,
          borderRadius: 4,
        },
        style,
      ]}
    />
  );
}

export function OnboardingPagination({ slides, scrollX }: OnboardingPaginationProps) {
  const colors = useColors();

  return (
    <HStack space="sm" className="items-center justify-center">
      {slides.map((slide, index) => (
        <Dot
          key={slide.id}
          index={index}
          scrollX={scrollX}
          accentColor={slide.accentColor}
          placeholderColor={colors.text.placeholder}
        />
      ))}
    </HStack>
  );
}
