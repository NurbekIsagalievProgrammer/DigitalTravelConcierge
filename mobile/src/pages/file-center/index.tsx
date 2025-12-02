import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Platform, Alert } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";

export const FileCenterPage: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const handlePickAndUpload = async () => {
    try {
      setMessage(null);
      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true
      });
      if (res.canceled || !res.assets?.[0]) return;

      const file = res.assets[0];
      setUploading(true);

      // Для web используем mock-ответ (симуляция успешной отправки)
      // чтобы избежать CORS-ошибок с httpbin.org
      if (Platform.OS === "web") {
        // Симулируем задержку отправки
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setMessage(
          `Файл "${file.name}" успешно отправлен на сервер (демо-режим для web).`
        );
        setUploading(false);
        return;
      }

      // Для мобильных платформ отправляем на реальный сервер
      const formData = new FormData();
      // @ts-ignore
      formData.append("file", {
        uri: file.uri,
        name: file.name ?? "upload.dat",
        type: file.mimeType ?? "application/octet-stream"
      });

      const response = await fetch("https://httpbin.org/post", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error("Ошибка загрузки файла");
      }

      setMessage("Файл успешно отправлен на сервер (httpbin.org/post).");
    } catch (e: any) {
      setMessage(e.message ?? "Не удалось отправить файл");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    try {
      setMessage(null);
      setDownloading(true);
      setDownloadProgress(0);

      // Используем публичный PDF, который разрешает CORS
      const downloadUri =
        "https://www.learningcontainer.com/wp-content/uploads/2019/09/sample-pdf-file.pdf";

      // Для web создаём простой тестовый PDF на клиенте (чтобы избежать CORS)
      if (Platform.OS === "web") {
        // Создаём простой PDF через blob (базовая структура PDF)
        // Это минимальный валидный PDF для демонстрации
        const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 <<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
/F2 <<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica-Bold
>>
>>
>>
>>
endobj
4 0 obj
<<
/Length 200
>>
stream
BT
/F2 16 Tf
100 750 Td
(Sample PDF Document) Tj
0 -30 Td
/F1 12 Tf
(This is a test PDF file created for demonstration purposes.) Tj
0 -20 Td
(File name: sample.pdf) Tj
0 -20 Td
(Date: ${new Date().toLocaleDateString()}) Tj
0 -20 Td
(This document demonstrates the file download functionality.) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000306 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
550
%%EOF`;

        const blob = new Blob([pdfContent], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "sample.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        setMessage("Файл успешно скачан (sample.pdf)");
        setDownloading(false);
        return;
      }

      // Для мобильных платформ используем expo-file-system
      const callback: FileSystem.DownloadProgressCallback = (progress) => {
        const ratio =
          progress.totalBytesExpectedToWrite > 0
            ? progress.totalBytesWritten /
              progress.totalBytesExpectedToWrite
            : 0;
        setDownloadProgress(ratio);
      };

      const downloadResumable = FileSystem.createDownloadResumable(
        downloadUri,
        FileSystem.documentDirectory + "sample.pdf",
        {},
        callback
      );

      const result = await downloadResumable.downloadAsync();

      if (!result) {
        throw new Error("Загрузка не завершилась");
      }

      setMessage(
        `Файл загружен: ${result.uri} (можно открыть через файловую систему устройства)`
      );
    } catch (e: any) {
      setMessage(e.message ?? "Ошибка при загрузке файла");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 16 }}>
        Работа с файлами
      </Text>

      <TouchableOpacity
        onPress={handlePickAndUpload}
        disabled={uploading}
        style={{
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 8,
          backgroundColor: uploading ? "#9ca3af" : "#1d4ed8",
          marginBottom: 12
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>
          Выбрать и отправить файл
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleDownload}
        disabled={downloading}
        style={{
          paddingVertical: 12,
          paddingHorizontal: 16,
          borderRadius: 8,
          backgroundColor: downloading ? "#9ca3af" : "#22c55e",
          marginBottom: 12
        }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>
          Скачать пример файла (PDF)
        </Text>
      </TouchableOpacity>

      {downloading && (
        <View style={{ marginTop: 8 }}>
          <ActivityIndicator />
          <Text style={{ marginTop: 4 }}>
            Прогресс загрузки: {(downloadProgress * 100).toFixed(0)}%
          </Text>
        </View>
      )}

      {message && (
        <Text style={{ marginTop: 16, color: "#374151" }}>{message}</Text>
      )}
    </View>
  );
};


