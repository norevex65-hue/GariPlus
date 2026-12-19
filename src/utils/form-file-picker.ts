import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import type { SelectedFile } from '@/utils/owner-records';

export async function pickFormPhoto(): Promise<(SelectedFile & { size?: number }) | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
  });

  if (result.canceled) return null;

  const image = result.assets[0];
  return {
    name: image.fileName ?? 'Photo sélectionnée',
    uri: image.uri,
    size: image.fileSize,
  };
}

export async function pickFormDocument(): Promise<(SelectedFile & { size?: number }) | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled) return null;

  const document = result.assets[0];
  return {
    name: document.name,
    uri: document.uri,
    size: document.size,
  };
}
