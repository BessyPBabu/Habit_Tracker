import { Capacitor } from '@capacitor/core'

export const isNative = () => Capacitor.isNativePlatform()

export async function tap(strong = false) {
  try {
    if (isNative()) {
      const { Haptics, ImpactStyle } = await import('@capacitor/haptics')
      await Haptics.impact({ style: strong ? ImpactStyle.Medium : ImpactStyle.Light })
    } else if (navigator.vibrate) {
      navigator.vibrate(strong ? 18 : 8)
    }
  } catch { /* haptics are optional */ }
}
