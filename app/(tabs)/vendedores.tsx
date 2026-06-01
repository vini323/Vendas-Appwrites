import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { Vendedor } from "@/src/types/entities";
import { createVendedor, deleteVendedor, listVendedores } from "@/src/services/appwriteCrud";

export default function VendedoresScreen() {
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");

  const loadVendedores = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const data = await listVendedores();
      setVendedores(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erro ao listar vendedores:", error);
      Alert.alert("Erro", message || "Não foi possível carregar os vendedores.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVendedores();
  }, [loadVendedores]);

  async function handleCreateVendedor() {
    if (!nome.trim() || !telefone.trim()) {
      Alert.alert("Atenção", "Preencha nome e telefone do vendedor.");
      return;
    }

    try {
      const result = await createVendedor({ nome: nome.trim(), telefone: telefone.trim() });
      setVendedores((prev) => [result, ...prev]);
      setNome("");
      setTelefone("");
      setModalVisible(false);
      await loadVendedores();
    } catch (error) {
      console.error("Erro ao criar vendedor:", error);
      Alert.alert("Erro", "Não foi possível cadastrar o vendedor.");
    }
  }

  function handleDeleteVendedor(vendedor: Vendedor) {
    Alert.alert("Excluir vendedor", "Deseja remover este vendedor?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteVendedor(vendedor.$id);
            setVendedores((prev) => prev.filter((item) => item.$id !== vendedor.$id));
            await loadVendedores();
          } catch (error) {
            console.error("Erro ao excluir vendedor:", error);
            Alert.alert("Erro", "Não foi possível excluir o vendedor.");
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cadastro de vendedores</Text>
        <Pressable style={styles.primaryButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.primaryButtonText}>+ Novo vendedor</Text>
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        Cadastre vendedores antes de criar vendas. Os nomes aparecerão no fluxo de vendas.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0B63F6" />
      ) : (
        <FlatList
          data={vendedores}
          keyExtractor={(item) => item.$id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadVendedores(true)} />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              Nenhum vendedor cadastrado. Clique em "Novo vendedor" para começar.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.nome ?? "Sem nome"}</Text>
              <Text style={styles.meta}>Telefone: {item.telefone ?? "Não informado"}</Text>
              <Pressable
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteVendedor(item)}
              >
                <Text style={styles.actionText}>Excluir</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <Modal transparent visible={modalVisible} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Novo vendedor</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome"
              value={nome}
              onChangeText={setNome}
            />
            <TextInput
              style={styles.input}
              placeholder="Telefone"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
            />
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleCreateVendedor}>
                <Text style={styles.saveButtonText}>Salvar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F7F8FA" },
  header: {
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#222" },
  subtitle: { color: "#4A4A4A", marginBottom: 16 },
  primaryButton: {
    backgroundColor: "#0B63F6",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  primaryButtonText: { color: "#FFF", fontWeight: "700" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E7E8EC",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4, color: "#222" },
  meta: { fontSize: 13, color: "#575A65" },
  empty: { color: "#6B7280", marginTop: 20, textAlign: "center" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 14 },
  input: {
    backgroundColor: "#F0F2F7",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E5EA",
  },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  cancelButtonText: { color: "#4A4A4A", fontWeight: "700" },
  saveButton: {
    backgroundColor: "#0B63F6",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  saveButtonText: { color: "#FFF", fontWeight: "700" },
  actionButton: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  deleteButton: { backgroundColor: "#FEE2E2" },
  actionText: { color: "#1F2937", fontWeight: "700" },
});
