// permissions.js
import { Platform } from 'react-native';
import { PERMISSIONS, request, check, RESULTS } from 'react-native-permissions';

export async function requestPermission(permissionType) {

  const permission =
    Platform.OS === 'ios' ? PERMISSIONS.IOS[permissionType] : PERMISSIONS.ANDROID[permissionType];

  const result = await request(permission);
  return result === RESULTS.GRANTED;
}

export async function checkPermission(permissionType) {
  const permission =
    Platform.OS === 'ios' ? PERMISSIONS.IOS[permissionType] : PERMISSIONS.ANDROID[permissionType];

  const result = await check(permission);
  return result === RESULTS.GRANTED;
}
