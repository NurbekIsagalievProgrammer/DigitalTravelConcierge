import React, { useEffect, useState } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { useDispatch, useSelector } from "react-redux";
import { View, ActivityIndicator, Text, Button } from "react-native";
import { RootState } from "@app/store";
import { setAuthenticated } from "./model/authSlice";

interface Props {
  children: React.ReactNode;
}

export const AuthGate: React.FC<Props> = ({ children }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();

        if (!hasHardware || !enrolled) {
          // Если биометрия недоступна — пропускаем (для теста).
          dispatch(setAuthenticated({ method: "manual" }));
          setIsChecking(false);
          return;
        }

        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Вход по биометрии",
          fallbackLabel: "Использовать пароль"
        });

        if (result.success) {
          dispatch(setAuthenticated({ method: "biometric" }));
        } else {
          setError("Не удалось пройти биометрическую аутентификацию");
        }
      } catch (e) {
        setError("Ошибка биометрической аутентификации");
      } finally {
        setIsChecking(false);
      }
    })();
  }, [dispatch]);

  if (isChecking) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 16 }}>Проверяем биометрию...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 16
        }}
      >
        <Text style={{ marginBottom: 16, textAlign: "center" }}>
          {error ?? "Доступ запрещён"}
        </Text>
        <Button
          title="Войти без биометрии (тест)"
          onPress={() => dispatch(setAuthenticated({ method: "manual" }))}
        />
      </View>
    );
  }

  return <>{children}</>;
};


