import vkBridge from '@vkontakte/vk-bridge';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const bridge: any = (vkBridge as any)?.default || vkBridge;

if (typeof window !== 'undefined' && bridge && typeof bridge.send === 'function') {
  try {
    bridge.send('VKWebAppInit').catch(() => {});
  } catch {
    // Безопасное игнорирование вне среды ВКонтакте
  }
}
