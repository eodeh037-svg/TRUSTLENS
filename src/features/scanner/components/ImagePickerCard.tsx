import { useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

interface ImagePickerCardProps {
  imageUri: string | null;
  onImageSelected: (uri: string, mimeType?: string) => void;
  onImageRemoved: () => void;
}

export function ImagePickerCard({
  imageUri,
  onImageSelected,
  onImageRemoved,
}: ImagePickerCardProps) {
  const [isPicking, setIsPicking] = useState(false);

  const handlePickImage = async () => {
    if (isPicking) return;

    try {
      setIsPicking(true);

      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Allow TRUSTLENS to access your photos to select a screenshot.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });

      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];

      onImageSelected(asset.uri, asset.mimeType ?? 'image/jpeg');
    } catch {
      Alert.alert(
        'Unable to select image',
        'Something went wrong while opening your gallery. Please try again.'
      );
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <View className="w-full gap-4">
      {imageUri ? (
        <>
          <View className="h-80 overflow-hidden rounded-2xl border border-violet-900 bg-[#171323]">
            <Image source={{ uri: imageUri }} className="h-full w-full" resizeMode="contain" />
          </View>

          <View className="flex-row gap-3">
            <Pressable
              className="flex-1 items-center rounded-xl bg-violet-950 px-4 py-4"
              onPress={handlePickImage}
              disabled={isPicking}>
              <Text className="font-semibold text-white">
                {isPicking ? 'Opening gallery...' : 'Replace image'}
              </Text>
            </Pressable>

            <Pressable
              className="items-center rounded-xl bg-rose-950 px-4 py-4"
              onPress={onImageRemoved}>
              <Text className="font-semibold text-rose-300">Remove</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <Pressable
          className="min-h-56 items-center justify-center gap-3 rounded-2xl border border-dashed border-violet-800 bg-[#171323] p-6"
          onPress={handlePickImage}
          disabled={isPicking}>
          <Text className="text-4xl font-light text-violet-400">+</Text>

          <Text className="text-lg font-bold text-white">
            {isPicking ? 'Opening gallery...' : 'Select a screenshot'}
          </Text>

          <Text className="text-center text-sm leading-5 text-[#A6A0B5]">
            Choose an image containing a suspicious message, email or offer.
          </Text>

          <Text className="mt-2 font-bold text-violet-300">Choose from gallery</Text>
        </Pressable>
      )}
    </View>
  );
}
