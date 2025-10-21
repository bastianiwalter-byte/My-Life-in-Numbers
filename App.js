import React, { useState, useEffect } from 'react';
import Grafico from './components/Grafico';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  Alert,
  Button,
} from 'react-native';

import * as Database from './services/Database';
import Formulario from './components/Formulario';
import ListaRegistros from './components/ListaRegistros';
import * as Sharing from 'expo-sharing';

export default function App() {
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [ordenacao, setOrdenacao] = useState('recentes');
  const [registroEmEdicao, setRegistroEmEdicao] = useState(null);

const handleIniciarEdicao = (registro) => {
  setRegistroEmEdicao(registro);
};

const handleCancelarEdicao = () => {
  setRegistroEmEdicao(null);
};

  useEffect(() => {
    const init = async () => {
      const dados = await Database.carregarDados();
      setRegistros(dados);
      setCarregando(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (!carregando) {
      Database.salvarDados(registros);
    }
  }, [registros, carregando]);

  const handleSave = (horasEstudo, horasTrabalho, horasPilotagem) => {
  const estudoNum = parseFloat(horasEstudo) || 0;
  const trabalhoNum = parseFloat(horasTrabalho) || 0;
  const pilotagemNum = parseFloat(horasPilotagem) || 0;

  if (registroEmEdicao) {
    const registrosAtualizados = registros.map((reg) =>
      reg.id === registroEmEdicao.id
        ? {
            ...reg,
            estudo: estudoNum,
            trabalho: trabalhoNum,
            pilotagem: pilotagemNum,
          } 
        : reg
    );

    setRegistros(registrosAtualizados);
    Alert.alert('Sucesso!', 'Registro atualizado!');
  } else {
    const novoRegistro = {
      id: new Date().getTime(),
      data: new Date().toLocaleDateString('pt-BR'),
      estudo: estudoNum,
      trabalho: trabalhoNum,
      pilotagem: pilotagemNum,
    };

    setRegistros([...registros, novoRegistro]);
    Alert.alert('Sucesso!', 'Registro salvo!');
  }

  setRegistroEmEdicao(null);
};


  const handleDelete = (id) => {
    setRegistros(registros.filter(reg => reg.id !== id));
  };

  const handleEdit = (registro) => {
    setEditingId(registro.id);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const exportarDados = async () => {
      const fileUri = Database.fileUri; // Usando a variável exportada se disponível, senão recriar
      if (Platform.OS === 'web') {
          const jsonString = JSON.stringify(registros, null, 2);
          if (registros.length === 0) { return Alert.alert("Aviso", "Nenhum dado para exportar."); }
          const blob = new Blob([jsonString], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url; a.download = 'dados.json'; a.click();
          URL.revokeObjectURL(url);
      } else {
          const fileInfo = await FileSystem.getInfoAsync(fileUri);
          if (!fileInfo.exists) { return Alert.alert("Aviso", "Nenhum dado para exportar."); }
          if (!(await Sharing.isAvailableAsync())) { return Alert.alert("Erro", "Compartilhamento não disponível."); }
          await Sharing.shareAsync(fileUri);
      }
  };

  if (carregando) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#3498db" /></View>;
  }


let registrosExibidos = [...registros]; // Sempre trabalhe com uma cópia! 

if (ordenacao === 'maior_estudo') {
  // O método .sort() modifica o array, por isso a cópia é importante. 
  // ⚡️ Substitua 'agua' pelo nome do seu campo. 
  registrosExibidos.sort((a, b) => b.estudo - a.estudo);
} else {
  // Ordenação padrão por 'recentes' (ID maior primeiro)
  registrosExibidos.sort((a, b) => b.id - a.id);
}
  return ( 
    
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.titulo}>Minha Vida de Piloto</Text>
        <Text style={styles.subtituloApp}>App Componentizado</Text>
<Text style={styles.titulo}>Minha Vida de Piloto 💪</Text>
<Grafico registros={registrosExibidos} />
        <Formulario
  onSave={handleSave}
  onCancel={handleCancelarEdicao}
  registroEmEdicao={registroEmEdicao}
/>

<ListaRegistros
  registros={registrosExibidos}
  onEdit={handleIniciarEdicao}
  onDelete={handleDelete}
/>
        />
<View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10, gap: 10 }}>
  <Button title="Mais Recentes" onPress={() => setOrdenacao('recentes')} />
  {/* ⚡️ Substitua 'agua' pelo nome de um dos seus campos! */}
  <Button title="Maior Valor (Pilotagem)" onPress={() => setOrdenacao('maior_agua')} />
</View>
        <ListaRegistros registros={registrosExibidos} />
          registros={registros}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        <View style={styles.card}>
            <Text style={styles.subtitulo}>Exportar "Banco de Dados"</Text>
            <TouchableOpacity style={styles.botaoExportar} onPress={exportarDados}>
                <Text style={styles.botaoTexto}>Exportar arquivo dados.json</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: Platform.OS === 'android' ? 25 : 0, backgroundColor: '#f0f4f7' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  titulo: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginVertical: 20, color: '#1e3a5f' },
  subtituloApp: { textAlign: 'center', fontSize: 16, color: '#555', marginTop: -20, marginBottom: 20, fontStyle: 'italic' },
  card: { backgroundColor: 'white', borderRadius: 8, padding: 15, marginHorizontal: 15, marginBottom: 20, elevation: 3 },
  subtitulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#34495e' },
  botaoExportar: { backgroundColor: '#27ae60', padding: 15, borderRadius: 5, alignItems: 'center', marginTop: 5 },
  botaoTexto: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});