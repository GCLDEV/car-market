import React, { useState } from 'react';
import { Image, ScrollView } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Pressable } from '@/shared/components/ui/pressable';
import { Car, Play } from 'lucide-react-native';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car as CarType } from '../types';

interface CarDetailImageGalleryProps {
  car: CarType;
  onPlayPress?: () => void;
}

export function CarDetailImageGallery({ car, onPlayPress }: CarDetailImageGalleryProps) {
  const colors = useColors();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const imageUrl = car.imageUrl ? getDisplayImageUrl(car.imageUrl) ?? car.imageUrl : null;
  const thumbnails =
    imageUrl ? [imageUrl, imageUrl, imageUrl] : [null];

  const displayUrl = thumbnails[selectedIndex] ?? imageUrl;

  return (
    <Box className="px-4 pt-4">
      <Box
        className="rounded-xl overflow-hidden relative border-2"
        style={{ borderColor: colors.accent }}
      >
        <Box className="h-64 bg-background-200 items-center justify-center">
          {displayUrl ? (
            <Image
              source={{ uri: displayUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Car size={64} color={colors.text.placeholder} strokeWidth={1.5} />
          )}
        </Box>
        <Pressable
          onPress={onPlayPress}
          className="absolute top-3 right-3 w-10 h-10 rounded-full items-center justify-center"
          style={{ backgroundColor: colors.onboarding.orange }}
        >
          <Play size={20} color={colors.white} strokeWidth={2} fill={colors.white} />
        </Pressable>
      </Box>

      {thumbnails.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3 gap-2"
          contentContainerStyle={{ gap: 8 }}
        >
          {thumbnails.map((url, index) => (
            <Pressable
              key={index}
              onPress={() => setSelectedIndex(index)}
              className="w-20 h-20 rounded-lg overflow-hidden border-2"
              style={{
                borderColor: selectedIndex === index ? colors.onboarding.orange : colors.background.tertiary,
              }}
            >
              {url ? (
                <Image source={{ uri: url }} className="w-full h-full" resizeMode="cover" />
              ) : (
                <Box className="w-full h-full items-center justify-center bg-background-200">
                  <Car size={24} color={colors.text.placeholder} strokeWidth={1.5} />
                </Box>
              )}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Box>
  );
}
