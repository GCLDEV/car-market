'use client';

import React, { useCallback, useState } from 'react';
import { Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Box } from '../box';
import { Text } from '../text';
import { VStack } from '../vstack';
import { Pressable } from '../pressable';
import { Spinner } from '../spinner';
import { ImagePlus } from 'lucide-react-native';
import { uploadService } from '@/shared/services/uploadService';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';

export interface ImageUploadProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
  autoUpload?: boolean;
}

const SIZE_MAP = {
  sm: 80,
  md: 120,
  lg: 160,
};

export function ImageUpload({
  value,
  onChange,
  placeholder = 'Adicionar foto',
  size = 'md',
  shape = 'circle',
  autoUpload = true,
}: ImageUploadProps) {
  const colors = useColors();
  const [uploading, setUploading] = useState(false);
  const dimension = SIZE_MAP[size];

  const requestPermission = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à galeria para escolher uma foto.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  }, []);

  const handlePickImage = useCallback(async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      if (autoUpload && uri.startsWith('file:')) {
        setUploading(true);
        try {
          const url = await uploadService.image(uri);
          onChange?.(url);
        } catch {
          Alert.alert('Erro', 'Não foi possível enviar a imagem. Tente novamente.');
          onChange?.(uri);
        } finally {
          setUploading(false);
        }
      } else {
        onChange?.(uri);
      }
    }
  }, [onChange, requestPermission, autoUpload]);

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

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      if (autoUpload && uri.startsWith('file:')) {
        setUploading(true);
        try {
          const url = await uploadService.image(uri);
          onChange?.(url);
        } catch {
          Alert.alert('Erro', 'Não foi possível enviar a imagem. Tente novamente.');
          onChange?.(uri);
        } finally {
          setUploading(false);
        }
      } else {
        onChange?.(uri);
      }
    }
  }, [onChange, autoUpload]);

  const showImageOptions = useCallback(() => {
    Alert.alert('Escolher foto', 'De onde deseja adicionar a imagem?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Galeria', onPress: handlePickImage },
      { text: 'Câmera', onPress: handleTakePhoto },
    ]);
  }, [handlePickImage, handleTakePhoto]);

  const trimmedValue = value?.trim() ?? '';
  const hasImage = !!trimmedValue && (trimmedValue.startsWith('http') || trimmedValue.startsWith('file:'));
  const displayUri = hasImage ? (getDisplayImageUrl(trimmedValue) ?? trimmedValue) : '';

  return (
    <VStack space="md">
      <Box className="items-center">
        <Pressable onPress={showImageOptions} disabled={uploading}>
          <Box
            className="overflow-hidden items-center justify-center border-2 border-dashed border-outline-200"
            style={{
              width: dimension,
              height: dimension,
              borderRadius: shape === 'circle' ? dimension / 2 : 16,
            }}
          >
            {hasImage && displayUri ? (
              <Image
                key={displayUri}
                source={{ uri: displayUri }}
                style={{
                  width: dimension,
                  height: dimension,
                  borderRadius: shape === 'circle' ? dimension / 2 : 16,
                }}
                resizeMode="cover"
              />
            ) : (
              <VStack space="xs" className="items-center p-4">
                {uploading ? (
                  <Spinner size="large" color={colors.accent} />
                ) : (
                  <>
                    <ImagePlus size={32} color={colors.text.placeholder} strokeWidth={1.5} />
                    <Text size="sm" className="text-typography-500 text-center">
                      {placeholder}
                    </Text>
                  </>
                )}
              </VStack>
            )}
          </Box>
        </Pressable>
        {hasImage && (
          <Pressable
            onPress={() => onChange?.('')}
            className="mt-2"
          >
            <Text size="xs" className="text-error-500">
              Remover foto
            </Text>
          </Pressable>
        )}
      </Box>
    </VStack>
  );
}
