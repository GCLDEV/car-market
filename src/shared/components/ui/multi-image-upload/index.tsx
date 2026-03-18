'use client';

import React, { useCallback, useState } from 'react';
import { Image, Alert, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Box } from '../box';
import { Text } from '../text';
import { Pressable } from '../pressable';
import { Spinner } from '../spinner';
import { ImagePlus, X } from 'lucide-react-native';
import { uploadService } from '@/shared/services/uploadService';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';

export interface MultiImageUploadProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  maxCount?: number;
}

const IMAGE_SIZE = 96;
const GAP = 8;

export function MultiImageUpload({
  value = [],
  onChange,
  placeholder = 'Adicionar fotos',
  maxCount = 10,
}: MultiImageUploadProps) {
  const colors = useColors();
  const [uploading, setUploading] = useState(false);
  const urls = Array.isArray(value) ? value : value ? [value] : [];

  const requestPermission = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à galeria para escolher fotos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  }, []);

  const uploadAndAdd = useCallback(
    async (uri: string, currentList: string[]): Promise<string | null> => {
      if (uri.startsWith('http')) return uri;
      try {
        return await uploadService.image(uri);
      } catch {
        Alert.alert('Erro', 'Não foi possível enviar a imagem. Tente novamente.');
        return null;
      }
    },
    [],
  );

  const handlePickImage = useCallback(async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission || urls.length >= maxCount) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setUploading(true);
      let newUrls = [...urls];
      try {
        for (const asset of result.assets) {
          if (newUrls.length >= maxCount) break;
          const url = await uploadAndAdd(asset.uri, newUrls);
          if (url) newUrls = [...newUrls, url];
        }
        onChange?.(newUrls);
      } finally {
        setUploading(false);
      }
    }
  }, [requestPermission, urls, maxCount, uploadAndAdd, onChange]);

  const handleTakePhoto = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à câmera para tirar uma foto.',
        [{ text: 'OK' }]
      );
      return;
    }
    if (urls.length >= maxCount) return;

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUploading(true);
      try {
        const url = await uploadAndAdd(result.assets[0].uri, urls);
        if (url) onChange?.([...urls, url]);
      } finally {
        setUploading(false);
      }
    }
  }, [urls, maxCount, uploadAndAdd, onChange]);

  const showImageOptions = useCallback(() => {
    if (urls.length >= maxCount) return;
    Alert.alert('Adicionar foto', 'De onde deseja adicionar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Galeria', onPress: handlePickImage },
      { text: 'Câmera', onPress: handleTakePhoto },
    ]);
  }, [handlePickImage, handleTakePhoto, urls.length, maxCount]);

  const removeImage = useCallback(
    (index: number) => {
      const next = urls.filter((_, i) => i !== index);
      onChange?.(next);
    },
    [urls, onChange],
  );

  return (
    <Box>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
        {urls.map((url, index) => {
          const displayUri = getDisplayImageUrl(url) ?? url;
          const isValid = url.startsWith('http') || url.startsWith('file:');
          if (!isValid) return null;
          return (
            <Box key={`${url}-${index}`} className="relative">
              <Image
                source={{ uri: displayUri }}
                style={{
                  width: IMAGE_SIZE,
                  height: IMAGE_SIZE,
                  borderRadius: 14,
                }}
                resizeMode="cover"
              />
              <Pressable
                onPress={() => removeImage(index)}
                className="absolute -top-1 -right-1 w-6 h-6 rounded-full items-center justify-center"
                style={{
                  backgroundColor: colors.error,
                  shadowColor: colors.black,
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.25,
                  shadowRadius: 3,
                  elevation: 4,
                }}
              >
                <X size={12} color={colors.white} strokeWidth={2.5} />
              </Pressable>
            </Box>
          );
        })}

        {urls.length < maxCount && (
          <Pressable onPress={showImageOptions} disabled={uploading}>
            <Box
              className="items-center justify-center"
              style={{
                width: IMAGE_SIZE,
                height: IMAGE_SIZE,
                borderRadius: 14,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: colors.accent,
                backgroundColor: colors.accentMuted,
              }}
            >
              {uploading ? (
                <Spinner size="small" color={colors.accent} />
              ) : (
                <>
                  <ImagePlus size={26} color={colors.accent} strokeWidth={2} />
                  <Text size="xs" className="font-medium mt-1" style={{ color: colors.accent }}>
                    {urls.length === 0 ? placeholder : '+'}
                  </Text>
                </>
              )}
            </Box>
          </Pressable>
        )}
      </View>
      {urls.length > 0 && (
        <Text size="xs" className="text-typography-500 mt-3">
          {urls.length} {urls.length === 1 ? 'foto' : 'fotos'} • Toque para adicionar mais
        </Text>
      )}
    </Box>
  );
}
