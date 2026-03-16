import { Audio } from 'expo-av';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { CameraType } from 'expo-camera';
import { Accelerometer } from 'expo-sensors';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import globalStyles from '../../styles/global';

type AccelerometerData = {
  x: number;
  y: number;
  z: number;
};

export default function Practical5Screen() {
  const [isAccelerometerActive, setIsAccelerometerActive] = useState(false);
  const [accelerometerData, setAccelerometerData] = useState<AccelerometerData>({
    x: 0,
    y: 0,
    z: 0,
  });

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [cameraFacing, setCameraFacing] = useState<CameraType>('back');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);

  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    let accelerometerSubscription: ReturnType<typeof Accelerometer.addListener> | null = null;

    if (isAccelerometerActive) {
      Accelerometer.setUpdateInterval(300);
      accelerometerSubscription = Accelerometer.addListener((data) => {
        setAccelerometerData(data);
      });
    }

    return () => {
      accelerometerSubscription?.remove();
    };
  }, [isAccelerometerActive]);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const toggleAccelerometer = () => {
    setIsAccelerometerActive((previousValue) => !previousValue);
  };

  const takePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      if (photo?.uri) {
        setPhotoUri(photo.uri);
      }
    } catch {
      Alert.alert('Помилка', 'Не вдалося зробити фото.');
    }
  };

  const switchCamera = () => {
    setCameraFacing((previousValue) => (previousValue === 'back' ? 'front' : 'back'));
  };

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Дозвіл потрібен', 'Надайте доступ до мікрофона для запису.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const createdRecording = new Audio.Recording();
      await createdRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await createdRecording.startAsync();

      setRecordedUri(null);
      setRecording(createdRecording);
      setIsRecording(true);
    } catch {
      Alert.alert('Помилка', 'Не вдалося почати запис.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });

      const uri = recording.getURI();
      if (uri) {
        setRecordedUri(uri);
      }

      setRecording(null);
      setIsRecording(false);
    } catch {
      Alert.alert('Помилка', 'Не вдалося завершити запис.');
    }
  };

  const playRecording = async () => {
    if (!recordedUri) return;

    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync({ uri: recordedUri });
      soundRef.current = sound;

      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });

      setIsPlaying(true);
      await sound.playAsync();
    } catch {
      setIsPlaying(false);
      Alert.alert('Помилка', 'Не вдалося відтворити запис.');
    }
  };

  const renderCameraSection = () => {
    if (!cameraPermission) {
      return <Text style={styles.infoText}>Перевірка дозволу камери...</Text>;
    }

    if (!cameraPermission.granted) {
      return (
        <View>
          <Text style={styles.infoText}>Надайте доступ до камери для Практичної 5.</Text>
          <Pressable style={[globalStyles.button, styles.actionButton]} onPress={requestCameraPermission}>
            <Text style={globalStyles.buttonText}>Надати доступ до камери</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View>
        <CameraView ref={cameraRef} style={styles.cameraPreview} facing={cameraFacing} />
        <View style={globalStyles.rowContainer}>
          <Pressable style={[globalStyles.button, globalStyles.primaryButton]} onPress={takePhoto}>
            <Text style={globalStyles.buttonText}>Зробити фото</Text>
          </Pressable>
          <Pressable style={[globalStyles.button, globalStyles.secondaryButton]} onPress={switchCamera}>
            <Text style={globalStyles.buttonText}>Змінити камеру</Text>
          </Pressable>
        </View>
        {photoUri && <Image source={{ uri: photoUri }} style={globalStyles.image} />}
      </View>
    );
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={globalStyles.scrollRoot}
      contentContainerStyle={styles.contentContainer}>
      <Text style={globalStyles.titleText}>Практична 5 — BOLOHAN DANIIL</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>1. Акселерометр</Text>
        <Text style={styles.valueText}>x: {accelerometerData.x.toFixed(2)}</Text>
        <Text style={styles.valueText}>y: {accelerometerData.y.toFixed(2)}</Text>
        <Text style={styles.valueText}>z: {accelerometerData.z.toFixed(2)}</Text>
        <Pressable style={[globalStyles.button, styles.actionButton]} onPress={toggleAccelerometer}>
          <Text style={globalStyles.buttonText}>
            {isAccelerometerActive ? 'Зупинити акселерометр' : 'Запустити акселерометр'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>2. Камера</Text>
        {renderCameraSection()}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>3. Запис аудіо</Text>
        <Pressable
          style={[globalStyles.button, styles.actionButton, isRecording ? globalStyles.redBtn : globalStyles.primaryButton]}
          onPress={isRecording ? stopRecording : startRecording}>
          <Text style={globalStyles.buttonText}>{isRecording ? 'Зупинити запис' : 'Почати запис'}</Text>
        </Pressable>
        {recordedUri && (
          <Pressable
            style={[globalStyles.button, globalStyles.secondaryButton, styles.actionButton]}
            onPress={playRecording}
            disabled={isPlaying}>
            <Text style={globalStyles.buttonText}>{isPlaying ? 'Відтворення...' : 'Відтворити запис'}</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1c1c1e',
    marginBottom: 12,
  },
  valueText: {
    fontSize: 16,
    color: '#1c1c1e',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 15,
    color: '#3a3a3c',
    marginBottom: 10,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: 12,
  },
  cameraPreview: {
    height: 220,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
