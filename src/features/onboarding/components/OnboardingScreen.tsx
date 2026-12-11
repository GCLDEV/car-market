import React, { useCallback, useRef } from 'react';
import { Dimensions, FlatList, type ListViewToken } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowRight, ChevronRight } from 'lucide-react-native';
import { OnboardingSlide } from './OnboardingSlide';
import { OnboardingPagination } from './OnboardingPagination';
import { slides } from '../data';
import { useColors } from '@/shared/theme';
import type { OnboardingSlideData } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<OnboardingSlideData>);

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const colors = useColors();
  const scrollX = useSharedValue(0);
  const currentIndex = useSharedValue(0);
  const flatListRef = useRef<FlatList<OnboardingSlideData>>(null);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const updateIndex = useCallback(
    (index: number) => {
      currentIndex.value = index;
    },
    [currentIndex],
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        updateIndex(viewableItems[0].index);
      }
    },
    [updateIndex],
  );

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const goToNext = useCallback(() => {
    const nextIndex = Math.round(scrollX.value / SCREEN_WIDTH) + 1;
    if (nextIndex < slides.length) {
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    } else {
      onComplete();
    }
  }, [scrollX, onComplete]);

  const buttonStyle = useAnimatedStyle(() => {
    const isLast = scrollX.value >= (slides.length - 1.5) * SCREEN_WIDTH;
    return {
      width: withSpring(isLast ? 200 : 64, { damping: 15, stiffness: 120 }),
    };
  });

  const buttonTextStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      scrollX.value,
      [(slides.length - 2) * SCREEN_WIDTH, (slides.length - 1) * SCREEN_WIDTH],
      [0, 1],
      'clamp',
    );
    return {
      opacity: progress,
      transform: [{ scale: interpolate(progress, [0, 1], [0.5, 1]) }],
    };
  });

  const arrowStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      scrollX.value,
      [(slides.length - 2) * SCREEN_WIDTH, (slides.length - 1) * SCREEN_WIDTH],
      [1, 0],
      'clamp',
    );
    return {
      opacity: progress,
      position: 'absolute' as const,
    };
  });

  const skipStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      scrollX.value,
      [(slides.length - 2) * SCREEN_WIDTH, (slides.length - 1) * SCREEN_WIDTH],
      [1, 0],
      'clamp',
    );
    return { opacity: progress };
  });

  const renderItem = useCallback(
    ({ item, index }: { item: OnboardingSlideData; index: number }) => (
      <OnboardingSlide slide={item} index={index} scrollX={scrollX} />
    ),
    [scrollX],
  );

  const keyExtractor = useCallback((item: OnboardingSlideData) => item.id, []);

  return (
    <Box className="flex-1 bg-background-0">
      <Animated.View style={skipStyle}>
        <Pressable
          onPress={onComplete}
          testID="onboarding-skip"
          className="absolute top-16 right-6 z-10 py-2 px-4"
        >
          <Text size="sm" className="text-typography-400">
            Pular
          </Text>
        </Pressable>
      </Animated.View>

      <Box className="flex-1 justify-center">
        <AnimatedFlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
        />
      </Box>

      <VStack space="xl" className="items-center pb-16 px-6">
        <OnboardingPagination slides={slides} scrollX={scrollX} />

        <HStack className="items-center justify-center w-full">
          <Pressable testID="onboarding-next" onPress={goToNext}>
            <Animated.View
              style={[
                buttonStyle,
                {
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: colors.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                },
              ]}
            >
              <Animated.View style={arrowStyle}>
                <ArrowRight size={24} color={colors.white} strokeWidth={2} />
              </Animated.View>

              <Animated.View style={buttonTextStyle}>
                <HStack space="sm" className="items-center">
                  <Text size="lg" className="text-white font-bold">
                    Começar
                  </Text>
                  <ChevronRight size={20} color={colors.white} strokeWidth={2.5} />
                </HStack>
              </Animated.View>
            </Animated.View>
          </Pressable>
        </HStack>
      </VStack>
    </Box>
  );
}
