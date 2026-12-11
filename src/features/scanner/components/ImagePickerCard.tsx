import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import type { SelectedImage } from '../types';

const MAX_IMAGES = 10;

interface ImagePickerCardProps {
  images: SelectedImage[];
  disabled?: boolean;
  onImagesChange: (images: SelectedImage[]) => void;
}

function toSelectedImage(asset: ImagePicker.ImagePickerAsset): SelectedImage {
  return {
    id: asset.assetId ?? asset.uri,
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    fileName: asset.fileName ?? null,
  };
}

export function ImagePickerCard({
  images,
  disabled = false,
  onImagesChange,
}: ImagePickerCardProps) {
  const [isPicking, setIsPicking] = useState(false);
  const [notice, setNotice] = useState('');

  const remainingSlots = Math.max(0, MAX_IMAGES - images.length);
  const atLimit = remainingSlots === 0;
  const locked = disabled || isPicking;

  const handlePickImages = async () => {
    if (locked || atLimit) return;

    try {
      setIsPicking(true);
      setNotice('');

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Allow TRUSTLENS to access your photos to select screenshots.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        exif: false,
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        orderedSelection: true,
      });

      if (result.canceled || !result.assets?.length) return;

      const knownUris = new Set(images.map((image) => image.uri));
      const additions: SelectedImage[] = [];

      for (const asset of result.assets) {
        if (knownUris.has(asset.uri)) continue;

        knownUris.add(asset.uri);
        additions.push(toSelectedImage(asset));
      }

      if (additions.length === 0) {
        setNotice('Those screenshots are already selected.');
        return;
      }

      const nextImages = [...images, ...additions].slice(0, MAX_IMAGES);

      onImagesChange(nextImages);

      if (additions.length < result.assets.length) {
        setNotice('Duplicate screenshots were skipped.');
      }
    } catch {
      Alert.alert(
        'Unable to select images',
        'Something went wrong while opening your gallery. Please try again.'
      );
    } finally {
      setIsPicking(false);
    }
  };

  const handleRemove = (id: string) => {
    if (locked) return;

    setNotice('');
    onImagesChange(images.filter((image) => image.id !== id));
  };

  const handleClearAll = () => {
    if (locked) return;

    setNotice('');
    onImagesChange([]);
  };

  return (
    <View className="w-full gap-4">
      {images.length === 0 ? (
        <Pressable
          className="min-h-56 items-center justify-center gap-3 rounded-2xl border border-dashed border-violet-800 bg-[#171323] p-6"
          onPress={handlePickImages}
          disabled={locked}
          accessibilityRole="button">
          <Text className="text-4xl font-light text-violet-400">+</Text>

          <Text className="text-lg font-bold text-white">
            {isPicking ? 'Opening gallery...' : 'Select screenshots'}
          </Text>

          <Text className="text-center text-sm leading-5 text-[#A6A0B5]">
            Choose up to {MAX_IMAGES} screenshots containing a suspicious message, email or offer.
          </Text>

          <Text className="mt-2 font-bold text-violet-300">Choose from gallery</Text>
        </Pressable>
      ) : (
        <>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-bold text-white">
              {images.length}/{MAX_IMAGES} screenshots selected
            </Text>

            <Pressable
              onPress={handleClearAll}
              disabled={locked}
              hitSlop={8}
              accessibilityRole="button">
              <Text className="text-sm font-semibold text-rose-300">Clear all</Text>
            </Pressable>
          </View>

          <View className="flex-row flex-wrap justify-between">
            {images.map((image, index) => (
              <View
                key={image.id}
                className="mb-3 overflow-hidden rounded-xl border border-violet-900 bg-[#171323]"
                style={{ width: '31%', aspectRatio: 3 / 4 }}>
                <Image source={{ uri: image.uri }} className="h-full w-full" resizeMode="cover" />

                <View className="absolute top-1 left-1 rounded-full bg-black/70 px-2 py-0.5">
                  <Text className="text-[11px] font-bold text-white">{index + 1}</Text>
                </View>

                <Pressable
                  onPress={() => handleRemove(image.id)}
                  disabled={locked}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove screenshot ${index + 1}`}
                  className="absolute top-1 right-1 h-6 w-6 items-center justify-center rounded-full bg-black/70">
                  <Text className="text-sm font-bold text-white">×</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <Pressable
            className="items-center rounded-xl bg-violet-950 px-4 py-4"
            style={{ opacity: atLimit || locked ? 0.55 : 1 }}
            onPress={handlePickImages}
            disabled={locked || atLimit}
            accessibilityRole="button">
            <Text className="font-semibold text-white">
              {isPicking ? 'Opening gallery...' : 'Add more screenshots'}
            </Text>
          </Pressable>
        </>
      )}

      {atLimit ? (
        <Text className="text-sm leading-5 text-amber-300">
          Maximum of {MAX_IMAGES} screenshots reached. Remove one to add another.
        </Text>
      ) : notice ? (
        <Text className="text-sm leading-5 text-amber-300">{notice}</Text>
      ) : null}
    </View>
  );
}
