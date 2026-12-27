import { requireNativeModule } from 'expo';
import type { LauncherApi } from './types';

export default requireNativeModule<LauncherApi>('AppLauncher');
