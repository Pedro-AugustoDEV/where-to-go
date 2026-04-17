import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useContext, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { AuthContext } from './_layout';

const THEME = {
  PRIMARY_PURPLE: '#6A0DAD',
  BACKGROUND_BLACK: '#0A0A0A',
  CARD_GRAY: '#1A1A1A',
  TEXT_WHITE: '#FFFFFF',
  TEXT_GRAY: '#888888',
  DANGER_RED: '#FF4444'
};

interface EventPhoto { imageUrl: string; }
interface Event { id: number; title: string; description: string; photos?: EventPhoto[]; }

export default function ListScreen() {
  // Puxando as permissões do Contexto Global
  const { isCompany, isAdmin } = useContext(AuthContext); 
  const router = useRouter(); 

  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const API_URL = 'http://192.168.100.150:8080/events';

  const fetchEvents = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) { 
      console.log("Erro Fetch:", error); 
    } finally { 
      setIsLoading(false); 
      setIsRefreshing(false); 
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const onRefresh = () => { setIsRefreshing(true); fetchEvents(); };

  // --- FUNÇÃO DO ADMIN PARA DELETAR DA LISTA PÚBLICA ---
  const handleDeleteEvent = (id: number) => {
    Alert.alert(
      "Moderação (Admin)", "Remover evento publicamente?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", style: "destructive", 
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
              if (response.ok) { 
                fetchEvents(); 
                Alert.alert("Sucesso", "Evento removido da plataforma!"); 
              }
            } catch (error) { Alert.alert("Erro", "Não foi possível excluir o evento."); }
          }
        }
      ]
    );
  };

  const renderEvent = ({ item }: { item: Event }) => {
    const coverImage = item.photos && item.photos.length > 0 ? item.photos[0].imageUrl : 'https://placehold.co/600x400/111/FFF.png?text=Sem+Foto';

    return (
      <View style={styles.card}>
        <Image source={{ uri: coverImage }} style={styles.cardImage} resizeMode="cover" />
        
        {item.photos && item.photos.length > 1 && (
          <View style={styles.photoBadge}>
            <Ionicons name="images" size={14} color="white" />
            <Text style={styles.photoBadgeText}>+{item.photos.length}</Text>
          </View>
        )}

        {/* --- LIXEIRA VERMELHA DE MODERAÇÃO (APENAS ADMIN VÊ) --- */}
        {isAdmin && (
          <TouchableOpacity style={styles.deleteBtnAdmin} onPress={() => handleDeleteEvent(item.id)}>
            <Ionicons name="trash" size={24} color="white" />
          </TouchableOpacity>
        )}

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
          <TouchableOpacity style={styles.detailsButton}>
            <Text style={styles.detailsButtonText}>VER MAIS</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.PRIMARY_PURPLE} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}><Text style={styles.headerTitle}>Todos os Rolês</Text></View>
      
      {isLoading ? (
        <View style={styles.centerContent}><ActivityIndicator size="large" color={THEME.PRIMARY_PURPLE} /></View>
      ) : (
        <FlatList 
          data={events} 
          keyExtractor={(item) => item.id.toString()} 
          renderItem={renderEvent} 
          contentContainerStyle={styles.listContainer} 
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={THEME.PRIMARY_PURPLE} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum evento cadastrado ainda.</Text>}
        />
      )}

      {/* --- BOTÃO FLUTUANTE DE CRIAR (APENAS EMPRESA VÊ) --- */}
      {isCompany && (
        <TouchableOpacity style={styles.fab} onPress={() => router.navigate('/')}>
          <Ionicons name="add" size={32} color="white" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK },
  header: { height: 90, justifyContent: 'flex-end', paddingBottom: 15, paddingHorizontal: 20, backgroundColor: '#000', borderBottomWidth: 1, borderBottomColor: '#222' },
  headerTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContainer: { padding: 15, paddingBottom: 100 },
  card: { backgroundColor: THEME.CARD_GRAY, borderRadius: 15, overflow: 'hidden', marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  cardImage: { width: '100%', height: 200 },
  
  deleteBtnAdmin: { position: 'absolute', top: 15, left: 15, backgroundColor: 'rgba(255, 0, 0, 0.9)', padding: 10, borderRadius: 20, zIndex: 10 },
  photoBadge: { position: 'absolute', top: 15, right: 15, backgroundColor: 'rgba(0,0,0,0.7)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
  photoBadgeText: { color: 'white', fontWeight: 'bold', marginLeft: 5, fontSize: 12 },
  
  cardContent: { padding: 15 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  cardDesc: { color: THEME.TEXT_GRAY, fontSize: 14, marginBottom: 15 },
  detailsButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  detailsButtonText: { color: THEME.PRIMARY_PURPLE, fontWeight: 'bold', marginRight: 5, fontSize: 14 },
  emptyText: { color: THEME.TEXT_GRAY, textAlign: 'center', marginTop: 50, fontSize: 16 },
  
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: THEME.PRIMARY_PURPLE, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 10, zIndex: 50 },
});