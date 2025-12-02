import * as Notifications from "expo-notifications";
import { Platform, Alert } from "react-native";

// Базовая конфигурация поведения уведомлений
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

export async function setupNotifications() {
  // Уведомления не поддерживаются на web
  if (Platform.OS === "web") {
    return;
  }

  try {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return;
    }

    const token = await Notifications.getExpoPushTokenAsync();
    console.log("Expo push token:", token.data);

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX
      });
    }
  } catch (error) {
    // Игнорируем ошибки при настройке уведомлений
    console.warn("Не удалось настроить уведомления:", error);
  }
}

// Пример локального уведомления, чтобы продемонстрировать работу
export async function scheduleNewsNotification() {
  // Уведомления работают только на мобильных платформах
  if (Platform.OS === "web") {
    // На web используем браузерные уведомления (если доступны)
    if (typeof window !== "undefined" && "Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("Новые новости", {
          body: "Проверьте ленту — появились свежие материалы."
        });
      } else {
        throw new Error("Разрешение на уведомления не предоставлено");
      }
    } else {
      throw new Error("Браузер не поддерживает уведомления или функция доступна только на мобильных устройствах");
    }
    return;
  }

  // Для мобильных платформ используем Expo Notifications
  // Проверяем права перед отправкой
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    if (newStatus !== "granted") {
      throw new Error("Разрешение на уведомления не предоставлено");
    }
  }

  // Настраиваем канал для Android, если нужно
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX
    });
  }

  // Отправляем уведомление
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Новые новости",
      body: "Проверьте ленту — появились свежие материалы."
    },
    trigger: null // немедленно
  });
}


