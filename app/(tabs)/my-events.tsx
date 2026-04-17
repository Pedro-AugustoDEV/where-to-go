import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// <-- IMPORTAÇÃO CEGA: Busca o arquivo que está exatamente do lado dele
import { AuthContext } from './_layout';

const THEME = { PRIMARY_PURPLE: '#6A0DAD', BACKGROUND_BLACK: '#0A0A0A', CARD_GRAY: '#1A1A1A', DANGER_RED: '#FF4444' };

interface EventPhoto { imageUrl: string; }
interface Event { id: number; title: string; description: string; userId?: number; photos?: EventPhoto[]; }

export default function MyEventsScreen() {
  const { userId, isAdmin } = useContext(AuthContext); 
  const router = useRouter();
  
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const API_URL = 'http://192.168.100.150:8080/events';

  const fetchEvents = async () => {
    if (!isAdmin && (!userId || userId === 0)) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      
      const filteredEvents = Array.isArray(data) 
        ? data.filter((e: Event) => isAdmin || Number(e.userId) === Number(userId)) 
        : [];
        
      setEvents(filteredEvents);
    } catch (error) { Alert.alert("Erro", "Não foi possível carregar seus rolês."); } 
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, [userId]);

  const handleDeleteEvent = (id: number) => {
    Alert.alert(
      "Excluir Evento", "Tem certeza? Esta ação removerá o evento permanentemente.",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", style: "destructive", 
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
              if (response.ok) { fetchEvents(); } else { Alert.alert("Erro", "O servidor recusou a exclusão."); }
            } catch (error) { Alert.alert("Erro", "Falha de conexão ao tentar excluir."); }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: Event }) => {
    const coverImage = item.photos && item.photos.length > 0 ? item.photos[0].imageUrl : 'https://placehold.co/150x150/111/FFF.png?text=Sem+Foto';

    return (
      <View style={styles.card}>
        <Image source={{ uri: coverImage }} style={styles.cardImg} resizeMode="cover" />
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
          <Text style={{fontSize: 10, color: '#555', marginTop: 4}}>ID: {item.id} | Criador: {item.userId}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteEvent(item.id)}>
          <Ionicons name="trash" size={24} color={THEME.DANGER_RED} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}><Ionicons name="arrow-back" size={28} color="white" /></TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>{isAdmin ? "Todos os Eventos (Admin)" : "Meus Rolês"}</Text>
          <Text style={{color: THEME.PRIMARY_PURPLE, fontSize: 12}}>Sessão ID: {userId}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={THEME.PRIMARY_PURPLE} /></View>
      ) : (
        <FlatList data={events} keyExtractor={(item) => item.id.toString()} renderItem={renderItem} contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {userId === 0 ? "Erro de Sessão: Deslogue e logue novamente." : "Você não tem rolês cadastrados."}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK },
  header: { height: 100, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 15, backgroundColor: '#000', borderBottomWidth: 1, borderBottomColor: '#333' },
  backBtn: { padding: 5 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 15 },
  card: { flexDirection: 'row', backgroundColor: THEME.CARD_GRAY, borderRadius: 12, marginBottom: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#333', alignItems: 'center' },
  cardImg: { width: 90, height: 90 },
  cardInfo: { flex: 1, padding: 15 },
  cardTitle: { color: 'white', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  cardDesc: { color: '#888', fontSize: 13 },
  deleteBtn: { padding: 20 },
  emptyText: { color: '#888', textAlign: 'center', marginTop: 50, fontSize: 16 },
});