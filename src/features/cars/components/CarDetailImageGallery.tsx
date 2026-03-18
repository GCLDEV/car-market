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
  const thumbnails = imageUrl ? [imageUrl, imageUrl, imageUrl] : [null];

  const displayUrl = thumbnails[selectedIndex] ?? imageUrl;

  return (
    <Box className="px-4 pt-6">
      <Box
        className="rounded-2xl overflow-hidden relative"
        style={{
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <Box className="h-72 bg-background-200 items-center justify-center">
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
        {onPlayPress && (
          <Pressable
            onPress={onPlayPress}
            className="absolute bottom-4 right-4 w-12 h-12 rounded-full items-center justify-center"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.black,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 6,
              elevation: 6,
            }}
          >
            <Play size={22} color={colors.white} strokeWidth={2} fill={colors.white} />
          </Pressable>
        )}
      </Box>

      {thumbnails.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-4"
          contentContainerStyle={{ gap: 10 }}
        >
          {thumbnails.map((url, index) => (
            <Pressable
              key={index}
              onPress={() => setSelectedIndex(index)}
              className="w-20 h-20 rounded-xl overflow-hidden"
              style={{
                borderWidth: 2,
                borderColor: selectedIndex === index ? colors.accent : 'transparent',
                opacity: selectedIndex === index ? 1 : 0.7,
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
