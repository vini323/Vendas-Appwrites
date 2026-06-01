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
import type { Produto } from "@/src/types/entities";
import { createProduto, deleteProduto, listProdutos } from "@/src/services/appwriteCrud";

export default function ProdutosScreen() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [imagem, setImagem] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadProdutos = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await listProdutos();
      setProdutos(data);
      setErrorMessage(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorMessage(message || "Não foi possível carregar os produtos.");
      console.error("Erro ao listar produtos:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProdutos();
  }, [loadProdutos]);

  async function handleCreateProduto() {
    if (!nome.trim() || !preco.trim()) {
      Alert.alert("Atenção", "Preencha nome e preço do produto.");
      return;
    }

    try {
      const result = await createProduto({ nome: nome.trim(), preco: preco.trim(), imagem: imagem.trim() });
      setProdutos((prev) => [result, ...prev]);
      setNome("");
      setPreco("");
      setImagem("");
      setModalVisible(false);
      await loadProdutos();
    } catch (error) {
      console.error("Erro ao criar produto:", error);
      Alert.alert("Erro", "Não foi possível cadastrar o produto.");
    }
  }

  function handleDeleteProduto(produto: Produto) {
    Alert.alert("Excluir produto", "Deseja remover este produto?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteProduto(produto.$id);
            setProdutos((prev) => prev.filter((item) => item.$id !== produto.$id));
            await loadProdutos();
          } catch (error) {
            console.error("Erro ao excluir produto:", error);
            Alert.alert("Erro", "Não foi possível excluir o produto.");
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cadastro de produtos</Text>
        <Pressable style={styles.primaryButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.primaryButtonText}>+ Novo produto</Text>
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        Lista didática de produtos vindos da collection `produto`.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0B63F6" />
      ) : errorMessage ? (
        <Text style={styles.error}>{errorMessage}</Text>
      ) : (
        <FlatList
          data={produtos}
          keyExtractor={(item) => item.$id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadProdutos(true)}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              Nenhum produto encontrado na base.
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.nome ?? "Sem nome"}</Text>
              <Text style={styles.meta}>Preço: {item.preco ?? "-"}</Text>
              <Text style={styles.meta}>Imagem: {item.imagem ?? "-"}</Text>
              <Pressable
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteProduto(item)}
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
            <Text style={styles.modalTitle}>Novo produto</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome"
              value={nome}
              onChangeText={setNome}
            />
            <TextInput
              style={styles.input}
              placeholder="Preço"
              value={preco}
              onChangeText={setPreco}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="URL da imagem"
              value={imagem}
              onChangeText={setImagem}
              autoCapitalize="none"
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleCreateProduto}>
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
  subtitle: { fontSize: 14, marginBottom: 12, color: "#4A4A4A" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E7E8EC",
  },
  itemTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4, color: "#222" },
  meta: { fontSize: 13, color: "#575A65" },
  error: { color: "#A4161A", fontWeight: "600" },
  empty: { textAlign: "center", marginTop: 20, color: "#6B7280" },
  primaryButton: {
    backgroundColor: "#0B63F6",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  primaryButtonText: { color: "#FFF", fontWeight: "700" },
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
