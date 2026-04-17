import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Callout, MapPressEvent, Marker } from 'react-native-maps';

// <-- Importando o Contexto Global
import { AuthContext } from './_layout';

const { width } = Dimensions.get('window');

const THEME = {
  PRIMARY_PURPLE: '#6A0DAD',   
  BACKGROUND_BLACK: '#0A0A0A', 
  MODAL_GRAY: '#1A1A1A',       
  TEXT_WHITE: '#FFFFFF',
  TEXT_GRAY: '#888888',
  DANGER_RED: '#FF4444',
};

const ITEM_WIDTH = 160;
const ITEM_MARGIN = 15;
const SNAP_INTERVAL = ITEM_WIDTH + ITEM_MARGIN;

interface EventPhoto {
  imageUrl: string;
}

interface Event {
  id: number;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  userId?: number;
  photos?: EventPhoto[];
}

export default function MapScreen() {
  // --- CONSUMINDO O CONTEXTO AQUI (Pegando ID da Empresa) ---
  const { isCompany, userId } = useContext(AuthContext); 

  const [events, setEvents] = useState<Event[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]); 
  const [carouselVisible, setCarouselVisible] = useState(false);
  
  const animationValue = useRef(new Animated.Value(0)).current;
  const API_URL = 'http://192.168.100.150:8080/events'; 

  const fetchEvents = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Erro Fetch:", error);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleStartCreation = () => {
    setTitle('');
    setDescription('');
    setSelectedImages([]);
    setModalVisible(true);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.5,
        base64: true, 
      });

      if (!result.canceled) {
        const base64Images = result.assets
          .filter(asset => asset.base64)
          .map(asset => `data:image/jpeg;base64,${asset.base64}`);
        setSelectedImages(base64Images);
      }
    } catch (e) {
      Alert.alert("Erro", "Falha ao carregar fotos.");
    }
  };

  const toggleCarousel = () => {
    const toValue = carouselVisible ? 0 : 1;
    Animated.spring(animationValue, { toValue, useNativeDriver: true, friction: 8 }).start();
    setCarouselVisible(!carouselVisible);
  };

  const handleConfirmDetails = () => {
    if (!title) return Alert.alert("Erro", "Título obrigatório");
    setModalVisible(false);
    setIsPickingLocation(true);
  };

  const handleMapPress = async (e: MapPressEvent) => {
    if (!isPickingLocation || isSaving) return; 
    
    const { latitude, longitude } = e.nativeEvent.coordinate;
    
    setIsSaving(true); 
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, 
          description, 
          latitude, 
          longitude,
          userId: userId, // <-- ENVIANDO O ID DO DONO PARA O JAVA
          photos: selectedImages.map(url => ({ imageUrl: url })), 
          eventDate: new Date().toISOString()
        })
      });

      if (response.ok) {
        setIsPickingLocation(false);
        setSelectedImages([]);
        fetchEvents();
        Alert.alert("Sucesso", "Local cadastrado!");
      }
    } catch (err) {
      Alert.alert("Erro", "Falha ao salvar. Verifique o servidor.");
    } finally {
      setIsSaving(false); 
    }
  };

  const translateY = animationValue.interpolate({ inputRange: [0, 1], outputRange: [190, 0] });
  const arrowRotation = animationValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <MapView 
        style={styles.map}
        initialRegion={{ latitude: -16.686891, longitude: -49.264794, latitudeDelta: 0.0922, longitudeDelta: 0.0421 }}
        onPress={handleMapPress}
      >
        {events.map((event) => (
          <Marker key={event.id} coordinate={{ latitude: event.latitude, longitude: event.longitude }} pinColor={THEME.PRIMARY_PURPLE}>
            <Callout tooltip>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{event.title}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {isPickingLocation && (
        <View style={styles.banner}>
          {isSaving ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ActivityIndicator color={THEME.PRIMARY_PURPLE} style={{ marginRight: 10 }} />
              <Text style={styles.bannerText}>SALVANDO LOCAL...</Text>
            </View>
          ) : (
            <>
              <Text style={styles.bannerText}>TOQUE NO MAPA PARA MARCAR O LOCAL</Text>
              <TouchableOpacity onPress={() => setIsPickingLocation(false)}>
                <Text style={styles.cancelText}>CANCELAR</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {/* --- BOTÃO PROTEGIDO PELO CONTEXTO: Só aparece se isCompany for true --- */}
      {!isPickingLocation && isCompany && (
        <TouchableOpacity 
          style={[styles.fab, { bottom: carouselVisible ? 260 : 30 }]} 
          onPress={handleStartCreation}
        >
          <Ionicons name="add" size={32} color="white" />
        </TouchableOpacity>
      )}

      <Animated.View style={[styles.carouselWrapper, { transform: [{ translateY }] }]}>
        <TouchableOpacity style={styles.arrowBtn} onPress={toggleCarousel}>
          <Animated.View style={{ transform: [{ rotate: arrowRotation }] }}>
            <Ionicons name="chevron-up" size={28} color="white" />
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.carouselContent}>
          <FlatList
            data={events}
            horizontal
            keyExtractor={(item) => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            snapToInterval={SNAP_INTERVAL}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: 15 }}
            renderItem={({ item }) => (
              <View style={styles.eventCard}>
                <Image 
                    source={{ uri: (item.photos && item.photos.length > 0) ? item.photos[0].imageUrl : 'https://placehold.co/150x100/111/FFF.png?text=Sem+Foto' }} 
                    style={styles.cardImg} 
                />
                
                <View style={styles.cardTextContent}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                </View>
              </View>
            )}
            ListEmptyComponent={<Text style={styles.emptyText}>Nenhum evento encontrado.</Text>}
          />
        </View>
      </Animated.View>

      <Modal visible={modalVisible} animationType="fade" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Cadastrar Evento</Text>
              
              <TouchableOpacity style={styles.imagePickerArea} onPress={pickImage}>
                {selectedImages.length > 0 ? (
                  <View style={{ width: '100%', height: '100%' }}>
                    <Image source={{ uri: selectedImages[0] }} style={styles.previewImg} />
                    <View style={styles.badge}><Text style={styles.badgeText}>+{selectedImages.length}</Text></View>
                  </View>
                ) : (
                   <View style={{alignItems:'center'}}>
                     <Ionicons name="camera" size={40} color={THEME.PRIMARY_PURPLE}/>
                     <Text style={{color:'gray', marginTop: 5}}>Adicionar Fotos</Text>
                   </View>
                )}
              </TouchableOpacity>

              <TextInput style={styles.input} placeholder="Nome do Evento" placeholderTextColor="#666" value={title} onChangeText={setTitle} />
              <TextInput style={[styles.input, { height: 80 }]} placeholder="Descrição" multiline placeholderTextColor="#666" value={description} onChangeText={setDescription} />

              <View style={styles.buttonRow}>
                <TouchableOpacity style={[styles.button, { backgroundColor: '#333' }]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.buttonText}>CANCELAR</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, { backgroundColor: THEME.PRIMARY_PURPLE }]} onPress={handleConfirmDetails}>
                  <Text style={styles.buttonText}>PRÓXIMO</Text>
                </TouchableOpacity>
              </View>
            </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK },
  map: { width: '100%', height: '100%' },
  fab: { position: 'absolute', right: 20, backgroundColor: THEME.PRIMARY_PURPLE, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 10, zIndex: 50 },
  carouselWrapper: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 100 },
  arrowBtn: { backgroundColor: THEME.PRIMARY_PURPLE, width: 60, height: 30, borderTopLeftRadius: 15, borderTopRightRadius: 15, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
  carouselContent: { backgroundColor: THEME.MODAL_GRAY, height: 190, width: '100%', paddingVertical: 15, borderTopWidth: 1, borderColor: '#333' },
  eventCard: { width: ITEM_WIDTH, marginRight: ITEM_MARGIN, backgroundColor: '#000', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#333' },
  cardImg: { width: '100%', height: 110 },
  cardTextContent: { padding: 10 },
  cardTitle: { color: 'white', fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
  emptyText: { color: THEME.TEXT_GRAY, textAlign: 'center', marginTop: 60, width: width },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 20 },
  modalContent: { backgroundColor: THEME.MODAL_GRAY, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#333' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 20, textAlign: 'center' },
  imagePickerArea: { width: '100%', height: 150, backgroundColor: '#000', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#444', overflow: 'hidden' },
  previewImg: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 10, right: 10, backgroundColor: THEME.PRIMARY_PURPLE, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  input: { backgroundColor: '#000', color: 'white', borderRadius: 10, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#333' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  button: { padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  banner: { position: 'absolute', top: 60, left: 20, right: 20, backgroundColor: '#1A1A1A', padding: 15, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: THEME.PRIMARY_PURPLE, zIndex: 60 },
  bannerText: { color: 'white', fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
  cancelText: { color: THEME.DANGER_RED, fontWeight: 'bold', marginTop: 10 },
  callout: { backgroundColor: '#1A1A1A', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: THEME.PRIMARY_PURPLE },
  calloutTitle: { color: 'white', fontWeight: 'bold' }
});