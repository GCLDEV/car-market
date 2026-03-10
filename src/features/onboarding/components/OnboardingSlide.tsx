import React from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import type { OnboardingSlideData } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlideProps {
  slide: OnboardingSlideData;
  index: number;
  scrollX: SharedValue<number>;
}

export function OnboardingSlide({ slide, index, scrollX }: OnboardingSlideProps) {
  const IconComponent = slide.icon;

  const iconContainerStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    return {
      opacity: interpolate(scrollX.value, inputRange, [0, 1, 0]),
      transform: [
        { scale: interpolate(scrollX.value, inputRange, [0.5, 1, 0.5]) },
        {
          translateY: interpolate(scrollX.value, inputRange, [40, 0, 40]),
        },
      ],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    return {
      opacity: interpolate(scrollX.value, inputRange, [0, 1, 0]),
      transform: [
        {
          translateY: interpolate(scrollX.value, inputRange, [30, 0, 30]),
        },
      ],
    };
  });

  return (
    <Box className="items-center justify-center px-10" style={{ width: SCREEN_WIDTH }}>
      <Animated.View style={iconContainerStyle}>
        <Box
          className="items-center justify-center rounded-full mb-12"
          style={{
            width: 160,
            height: 160,
            backgroundColor: slide.glowColor,
          }}
        >
          <Box
            className="items-center justify-center rounded-full"
            style={{
              width: 100,
              height: 100,
              backgroundColor: `${slide.accentColor}22`,
            }}
          >
            <IconComponent
              size={48}
              color={slide.accentColor}
              strokeWidth={1.8}
            />
          </Box>
        </Box>
      </Animated.View>

      <Animated.View style={textStyle}>
        <VStack space="md" className="items-center">
          <Heading
            size="3xl"
            className="text-typography-950 text-center font-bold leading-tight"
          >
            {slide.title}
          </Heading>
          <Text
            size="md"
            className="text-typography-400 text-center leading-relaxed max-w-[300px]"
          >
            {slide.subtitle}
          </Text>
        </VStack>
      </Animated.View>
    </Box>
  );
}
