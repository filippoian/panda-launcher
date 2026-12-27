import { PermissionsAndroid, Platform } from 'react-native';

const { ACCESS_FINE_LOCATION: fine, ACCESS_COARSE_LOCATION: coarse } = PermissionsAndroid.PERMISSIONS;

export async function askLocation() {
  if (await PermissionsAndroid.check(fine)) return true;
  const result = await PermissionsAndroid.requestMultiple([fine, coarse]);
  return result[fine] === 'granted';
}

/** Da Android 12 serve il permesso per leggere i dispositivi Bluetooth associati. */
export async function askBluetooth() {
  if (Number(Platform.Version) < 31) return true;
  return (await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT)) === 'granted';
}
