/**
 * Safe Capacitor Haptics wrapper with graceful no-op fallback on desktop web.
 */
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

const isNative = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export async function hapticLight(enabled = true) {
  if (!enabled || !isNative()) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Ignore on unsupported platforms
  }
}

export async function hapticSuccess(enabled = true) {
  if (!enabled || !isNative()) return;
  try {
    await Haptics.notification({ type: NotificationType.Success });
  } catch {
    // Ignore
  }
}

export async function hapticError(enabled = true) {
  if (!enabled || !isNative()) return;
  try {
    await Haptics.notification({ type: NotificationType.Warning });
  } catch {
    // Ignore
  }
}
