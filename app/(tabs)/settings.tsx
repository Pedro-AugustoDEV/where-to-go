import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useContext, useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';

import { AuthContext } from './_layout';

const THEME = {
  PRIMARY_PURPLE: '#6A0DAD',
  BACKGROUND_BLACK: '#0A0A0A',
  CARD_GRAY: '#1A1A1A',
  TEXT_WHITE: '#FFFFFF',
  TEXT_GRAY: '#888888',
  DANGER_RED: '#FF4444',
};

export default function SettingsScreen() {
  // --- PUXANDO A FUNÇÃO LOGOUT DO CONTEXTO SEM ERROS ---
  const { isCompany, logout } = useContext(AuthContext); 
  const router = useRouter();

  const [modalVisible, setModalVisible] = useState(false);
  const [userName, setUserName] = useState("Estagiário Dev");
  const [userEmail, setUserEmail] = useState("dev@wheretogo.com");

  const handleNotImplemented = (feature: string) => {
    Alert.alert("Em Desenvolvimento", `A tela de ${feature} estará disponível na próxima versão.`);
  };

  const handleSaveProfile = () => {
    setModalVisible(false);
    Alert.alert("Sucesso", "Dados atualizados!");
  };

  const handleLogoutAction = () => {
    Alert.alert(
      "Sair da conta",
      "Tem certeza que deseja desconectar?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sair", 
          style: "destructive", 
          onPress: () => {
            logout(); // <-- EXECUTA A FUNÇÃO PARA VOLTAR PRO LOGIN
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          <Ionicons name="person" size={40} color={THEME.TEXT_GRAY} />
        </View>
        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.userEmail}>{userEmail}</Text>
        
        {isCompany && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>EMPRESA</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>CONTA</Text>
        
        {isCompany && (
          <TouchableOpacity 
            style={[styles.optionRow, { borderColor: THEME.PRIMARY_PURPLE, borderWidth: 1 }]} 
            onPress={() => router.push('/my-events')}
          >
            <View style={styles.iconBox}>
              <Ionicons name="calendar-outline" size={20} color={THEME.PRIMARY_PURPLE} />
            </View>
            <Text style={[styles.optionText, { color: THEME.PRIMARY_PURPLE, fontWeight: 'bold' }]}>
              Meus Rolês (Gerenciar)
            </Text>
            <Ionicons name="chevron-forward" size={20} color={THEME.PRIMARY_PURPLE} />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.optionRow} onPress={() => setModalVisible(true)}>
          <View style={styles.iconBox}>
            <Ionicons name="person-outline" size={20} color="white" />
          </View>
          <Text style={styles.optionText}>Dados Pessoais</Text>
          <Ionicons name="chevron-forward" size={20} color={THEME.TEXT_GRAY} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionRow} onPress={() => handleNotImplemented("Notificações")}>
          <View style={styles.iconBox}>
            <Ionicons name="notifications-outline" size={20} color="white" />
          </View>
          <Text style={styles.optionText}>Notificações</Text>
          <Ionicons name="chevron-forward" size={20} color={THEME.TEXT_GRAY} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionRow} onPress={() => handleNotImplemented("Privacidade")}>
          <View style={styles.iconBox}>
            <Ionicons name="lock-closed-outline" size={20} color="white" />
          </View>
          <Text style={styles.optionText}>Privacidade e Segurança</Text>
          <Ionicons name="chevron-forward" size={20} color={THEME.TEXT_GRAY} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>SUPORTE</Text>

        <TouchableOpacity style={styles.optionRow} onPress={() => handleNotImplemented("Ajuda")}>
          <View style={styles.iconBox}>
            <Ionicons name="help-circle-outline" size={20} color="white" />
          </View>
          <Text style={styles.optionText}>Ajuda e Feedback</Text>
          <Ionicons name="chevron-forward" size={20} color={THEME.TEXT_GRAY} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.optionRow} onPress={() => Alert.alert("Where to Go", "Versão 1.0.0\nDesenvolvido por: Você")}>
          <View style={styles.iconBox}>
            <Ionicons name="information-circle-outline" size={20} color="white" />
          </View>
          <Text style={styles.optionText}>Sobre o App</Text>
          <Ionicons name="chevron-forward" size={20} color={THEME.TEXT_GRAY} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutAction}>
          <Ionicons name="log-out-outline" size={20} color={THEME.DANGER_RED} />
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>
        
        <Text style={styles.versionText}>Versão 1.0.0 (Beta)</Text>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Editar Perfil</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color="white" />
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nome de Exibição</Text>
                <TextInput 
                  style={styles.input} 
                  value={userName} 
                  onChangeText={setUserName} 
                  placeholderTextColor="#555"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput 
                  style={styles.input} 
                  value={userEmail} 
                  onChangeText={setUserEmail} 
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#555"
                />
              </View>

              <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
                <Text style={styles.saveButtonText}>Salvar Alterações</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK, paddingTop: 50 },
  header: { alignItems: 'center', marginBottom: 30 },
  profileImageContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: THEME.CARD_GRAY, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 2, borderColor: THEME.PRIMARY_PURPLE },
  userName: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  userEmail: { color: THEME.TEXT_GRAY, fontSize: 14, marginBottom: 10 },
  badge: { backgroundColor: '#331144', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: THEME.PRIMARY_PURPLE },
  badgeText: { color: THEME.PRIMARY_PURPLE, fontSize: 10, fontWeight: 'bold' },
  content: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { color: THEME.TEXT_GRAY, fontSize: 12, fontWeight: 'bold', marginBottom: 10, marginTop: 10 },
  optionRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.CARD_GRAY, padding: 15, borderRadius: 12, marginBottom: 10 },
  iconBox: { width: 30, alignItems: 'center', marginRight: 10 },
  optionText: { flex: 1, color: 'white', fontSize: 16 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 30, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#331111', backgroundColor: '#220505' },
  logoutText: { color: THEME.DANGER_RED, fontWeight: 'bold', marginLeft: 10 },
  versionText: { color: '#444', textAlign: 'center', marginTop: 20, marginBottom: 40, fontSize: 12 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalContent: { backgroundColor: THEME.CARD_GRAY, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, minHeight: 350 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  inputGroup: { marginBottom: 20 },
  label: { color: THEME.TEXT_GRAY, marginBottom: 8, fontSize: 14 },
  input: { backgroundColor: '#000', color: 'white', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#333', fontSize: 16 },
  saveButton: { backgroundColor: THEME.PRIMARY_PURPLE, padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});