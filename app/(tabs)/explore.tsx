import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // <-- Importado para navegação
import React, { useContext, useEffect, useRef, useState } from 'react'; // <-- useContext adicionado
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Modal,
  PanResponder,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { AuthContext } from './_layout'; // <-- Importando o contexto

const { width, height } = Dimensions.get('window');

const THEME = {
  PRIMARY_PURPLE: '#6A0DAD',
  BACKGROUND_BLACK: '#0A0A0A',
  CARD_GRAY: '#1A1A1A',
  TEXT_WHITE: '#FFFFFF',
  LIKE_GREEN: '#4CAF50',
  NOPE_RED: '#FF4444',
  REWIND_YELLOW: '#F5B900',
};

const SWIPE_THRESHOLD = 120;

interface EventPhoto {
  imageUrl: string;
}

interface Event {
  id: number;
  title: string;
  description: string;
  photos?: EventPhoto[];
}

const CardItem = ({ 
  item, 
  isTop, 
  panHandlers, 
  cardStyle, 
  pan 
}: { 
  item: Event, 
  isTop: boolean, 
  panHandlers: any, 
  cardStyle: any,
  pan: Animated.ValueXY
}) => {
  const [photoIndex, setPhotoIndex] = useState(0);

  const handleNextPhoto = () => {
    if (item.photos && item.photos.length > 1) {
      setPhotoIndex((prev) => (prev + 1) % item.photos!.length);
    }
  };

  const currentImage = item.photos && item.photos.length > 0 
    ? item.photos[photoIndex].imageUrl 
    : 'https://placehold.co/600x1200/111/FFF.png?text=Sem+Foto';

  return (
    <Animated.View 
      style={[styles.card, isTop ? cardStyle : styles.cardBehind]} 
      {...(isTop ? panHandlers : {})}
    >
      <TouchableOpacity 
        activeOpacity={1} 
        onPress={handleNextPhoto} 
        style={{ flex: 1 }}
      >
        <Image source={{ uri: currentImage }} style={styles.cardImage} resizeMode="cover" />
        
        {item.photos && item.photos.length > 1 && (
          <View style={styles.paginationContainer}>
            {item.photos.map((_, index) => (
              <View 
                key={index} 
                style={[
                  styles.paginationBar, 
                  { backgroundColor: index === photoIndex ? 'white' : 'rgba(255,255,255,0.4)' }
                ]} 
              />
            ))}
          </View>
        )}

        <View style={styles.gradientOverlay} />
        
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
        </View>

        {isTop && (
          <>
            <Animated.View style={[styles.stamp, styles.nopeStamp, { opacity: pan.x.interpolate({ inputRange: [-150, 0], outputRange: [1, 0] }) }]}>
              <Text style={styles.nopeStampText}>NOPE</Text>
            </Animated.View>
            <Animated.View style={[styles.stamp, styles.likeStamp, { opacity: pan.x.interpolate({ inputRange: [0, 150], outputRange: [0, 1] }) }]}>
              <Text style={styles.likeStampText}>LIKE</Text>
            </Animated.View>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function ExploreScreen() {
  const { isCompany } = useContext(AuthContext); // Verifica permissão
  const router = useRouter(); // Hook de rotas

  // --- SE FOR EMPRESA: MOSTRA APENAS O PAINEL DE AVISO ---
  if (isCompany) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <Ionicons name="briefcase" size={28} color={THEME.PRIMARY_PURPLE} />
          <Text style={styles.headerTitle}>Área da Empresa</Text>
        </View>
        <View style={styles.companyDashboard}>
          <Ionicons name="business" size={80} color="#333" />
          <Text style={styles.companyTitle}>Gerencie seus Eventos</Text>
          <Text style={styles.companyDesc}>
            Como dono de estabelecimento, o Tinder de eventos não está disponível. Use o botão abaixo para ir ao mapa e marcar a localização do seu próximo evento!
          </Text>
          <TouchableOpacity 
            style={styles.createButton} 
            onPress={() => router.push('/')} // Redireciona para o Mapa (index.tsx)
          >
            <Ionicons name="add-circle" size={24} color="white" style={{ marginRight: 8 }}/>
            <Text style={styles.createButtonText}>CADASTRAR NOVO ROLÊ</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // --- SE FOR USUÁRIO COMUM: CONTINUA COM O TINDER NORMAL ---
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchedEvent, setMatchedEvent] = useState<Event | null>(null);

  const eventsRef = useRef<Event[]>([]);
  const pan = useRef(new Animated.ValueXY()).current;

  const API_URL = 'http://192.168.100.150:8080/events';

  useEffect(() => {
    eventsRef.current = events;
  }, [events]);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Erro Fetch:", error);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 15;
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
      onPanResponderRelease: (e, gesture) => {
        if (eventsRef.current.length === 0) return;
        if (gesture.dx > SWIPE_THRESHOLD) forceSwipe('right');
        else if (gesture.dx < -SWIPE_THRESHOLD) forceSwipe('left');
        else resetPosition();
      }
    })
  ).current;

  const forceSwipe = (direction: 'right' | 'left') => {
    const x = direction === 'right' ? width + 100 : -width - 100;
    Animated.timing(pan, {
      toValue: { x, y: 0 },
      duration: 250,
      useNativeDriver: false
    }).start(() => onSwipeComplete(direction));
  };

  const onSwipeComplete = (direction: 'right' | 'left') => {
    const currentList = eventsRef.current;
    if (currentList.length === 0) return;
    const item = currentList[0]; 

    if (direction === 'right') {
        setMatchedEvent(item);
        setMatchModalVisible(true);
    }

    pan.setValue({ x: 0, y: 0 });
    setEvents(prev => prev.slice(1));
  };

  const resetPosition = () => {
    Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 5, useNativeDriver: false }).start();
  };

  const getCardStyle = () => {
    const rotate = pan.x.interpolate({
      inputRange: [-width * 1.5, 0, width * 1.5],
      outputRange: ['-10deg', '0deg', '10deg']
    });
    return { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] };
  };

  const renderCards = () => {
    if (isLoading) return <ActivityIndicator size="large" color={THEME.PRIMARY_PURPLE} style={{flex:1}} />;
    if (events.length === 0) return (
      <View style={styles.centerMsg}>
        <Text style={styles.msgText}>Acabaram os rolês!</Text>
        <TouchableOpacity style={styles.reloadBtn} onPress={fetchEvents}><Text style={styles.reloadText}>RECARREGAR</Text></TouchableOpacity>
      </View>
    );

    return events.slice(0, 2).map((item, i) => {
        const isTop = i === 0;
        return (
          <CardItem 
            key={item.id}
            item={item}
            isTop={isTop}
            panHandlers={panResponder.panHandlers}
            cardStyle={getCardStyle()}
            pan={pan}
          />
        );
      }).reverse();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Ionicons name="flame" size={28} color={THEME.PRIMARY_PURPLE} />
        <Text style={styles.headerTitle}>Where to Go</Text>
      </View>
      <View style={styles.cardContainer}>{renderCards()}</View>
      {events.length > 0 && (
        <View style={styles.buttonsContainer}>
            <TouchableOpacity style={[styles.roundButton, styles.smallButton]} onPress={() => fetchEvents()}><Ionicons name="reload" size={20} color={THEME.REWIND_YELLOW} /></TouchableOpacity>
            <TouchableOpacity style={[styles.roundButton, styles.largeButton]} onPress={() => forceSwipe('left')}><Ionicons name="close" size={35} color={THEME.NOPE_RED} /></TouchableOpacity>
            <TouchableOpacity style={[styles.roundButton, styles.largeButton]} onPress={() => forceSwipe('right')}><Ionicons name="heart" size={35} color={THEME.LIKE_GREEN} /></TouchableOpacity>
        </View>
      )}
      <Modal visible={matchModalVisible} animationType="slide" transparent={true}>
         <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                    <Text style={styles.matchTitle}>Deu Match! 🎉</Text>
                    <TouchableOpacity onPress={() => setMatchModalVisible(false)}><Ionicons name="close" size={26} color="#aaa" /></TouchableOpacity>
                </View>
                {matchedEvent && (
                    <View style={styles.matchBody}>
                         <Image 
                            source={{ uri: (matchedEvent.photos && matchedEvent.photos.length > 0) ? matchedEvent.photos[0].imageUrl : undefined }} 
                            style={styles.matchImage} 
                         />
                         <View style={{flex: 1}}>
                            <Text style={styles.matchEventTitle}>{matchedEvent.title}</Text>
                            <Text style={styles.matchPrice}>R$ 40,00</Text>
                         </View>
                    </View>
                )}
                <TouchableOpacity style={styles.buyButton} onPress={() => setMatchModalVisible(false)}><Text style={styles.buyButtonText}>COMPRAR AGORA</Text></TouchableOpacity>
            </View>
         </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 40 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginLeft: 5 },
  centerMsg: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  msgText: { color: '#888', fontSize: 16, marginBottom: 20 },
  reloadBtn: { borderColor: THEME.PRIMARY_PURPLE, borderWidth: 1, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  reloadText: { color: THEME.PRIMARY_PURPLE, fontWeight: 'bold' },
  cardContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { width: width * 0.94, height: '95%', borderRadius: 15, position: 'absolute', backgroundColor: THEME.CARD_GRAY, overflow: 'hidden' },
  cardBehind: { transform: [{ scale: 0.96 }, { translateY: 10 }], opacity: 0.8, zIndex: -1 },
  cardImage: { width: '100%', height: '100%' },
  paginationContainer: { position: 'absolute', top: 10, left: 10, right: 10, flexDirection: 'row', zIndex: 10 },
  paginationBar: { flex: 1, height: 4, backgroundColor: 'rgba(255,255,255,0.4)', marginHorizontal: 2, borderRadius: 2 },
  gradientOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100, backgroundColor: 'rgba(0,0,0,0.5)' },
  cardInfo: { position: 'absolute', bottom: 15, left: 15, right: 15 },
  cardTitle: { color: 'white', fontSize: 28, fontWeight: 'bold', textShadowColor: 'black', textShadowRadius: 5 },
  cardDesc: { color: '#DDD', fontSize: 15, marginTop: 3 },
  buttonsContainer: { height: 100, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' },
  roundButton: { backgroundColor: '#151515', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  smallButton: { width: 45, height: 45, borderRadius: 25 },
  largeButton: { width: 65, height: 65, borderRadius: 35 },
  stamp: { position: 'absolute', top: 50, borderWidth: 3, borderRadius: 10, paddingHorizontal: 10, zIndex: 99 },
  likeStamp: { left: 40, borderColor: THEME.LIKE_GREEN, transform: [{ rotate: '-15deg' }] },
  nopeStamp: { right: 40, borderColor: THEME.NOPE_RED, transform: [{ rotate: '15deg' }] },
  likeStampText: { color: THEME.LIKE_GREEN, fontSize: 32, fontWeight: 'bold' },
  nopeStampText: { color: THEME.NOPE_RED, fontSize: 32, fontWeight: 'bold' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.8)' },
  modalContent: { backgroundColor: '#1A1A1A', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  matchTitle: { color: THEME.LIKE_GREEN, fontSize: 24, fontWeight: 'bold' },
  matchBody: { flexDirection: 'row', marginBottom: 25, backgroundColor: '#222', padding: 10, borderRadius: 10 },
  matchImage: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
  matchEventTitle: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  matchPrice: { color: THEME.PRIMARY_PURPLE, fontWeight: 'bold', marginTop: 5 },
  buyButton: { backgroundColor: THEME.PRIMARY_PURPLE, padding: 16, borderRadius: 30, alignItems: 'center' },
  buyButtonText: { color: 'white', fontWeight: 'bold' },
  
  // --- ESTILOS DO PAINEL DA EMPRESA ---
  companyDashboard: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  companyTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginTop: 20, textAlign: 'center' },
  companyDesc: { color: '#888', fontSize: 16, textAlign: 'center', marginTop: 15, marginBottom: 40, lineHeight: 24 },
  createButton: { backgroundColor: THEME.PRIMARY_PURPLE, flexDirection: 'row', alignItems: 'center', paddingVertical: 15, paddingHorizontal: 25, borderRadius: 30 },
  createButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});