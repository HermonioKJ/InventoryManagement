import {
  Alert,
  TextInput,
  Text,
  View,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useEffect, useState, memo } from 'react';
import styles from '../InStock_Styles';
import globalstyle from '../../globalstyle';

// Custom component textInput
const Input = memo(({ label, value, onChange, keyboardType = 'default', style }) => (
  <View style={[{ flex: 1 }, style]}>
    <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      keyboardType={keyboardType}
      style={[
        styles.input,
        {
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 6,
          padding: 8,
          backgroundColor: 'white',
        },
      ]}
    />
  </View>
));

function AddForm({ visible, onClose, addItem}) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [inventory, setInventory] = useState('');
  const [unit, setUnit] = useState('');
  const [packaging, setPackaging] = useState('');
  const [wholesale, setWholesale] = useState('');
  const [retail, setRetail] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (!visible) {
      setName('');
      setInventory('');
      setUnit('');
      setPackaging('');
      setWholesale('');
      setRetail('');
      setCategory('');
    }
  }, [visible]);

  const handleAdd = () => {
    if (!name || !inventory || !unit || !category) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    // captures the newitem data
    const newItem = {
      code: newCode,
      name,
      inventory: Number(inventory),
      unit,
      packaging,
      wholesale: Number(wholesale) || 0,
      retail: Number(retail) || 0,
      category,
    };

    addItem(newItem);
    Alert.alert('Success', 'Item added successfully');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable 
        onPress={onClose} 
        style={styles.modalOverlay}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center',
            width: '100%' 
          }}
        >
          <Pressable 
            onPress={(e) => e.stopPropagation()}
            style={{
              width: '90%',
              backgroundColor: 'white',
              padding: 20,
              borderRadius: 8,
            }}
          >
            <ScrollView 
              contentContainerStyle={{ gap: 10, flexGrow: 1 }} 
              keyboardShouldPersistTaps="handled"
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <Text style={{ fontSize: 22, fontWeight: 'bold' }}>Add Item</Text>
              </View>

              <Input label="Code" value={code} onChange={setCode} />

              <Input label="Name" value={name} onChange={setName} />
              <Input label="Inventory" value={inventory} onChange={setInventory} keyboardType="numeric" />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Input label="Unit" value={unit} onChange={setUnit} />
                <Input label="Packaging" value={packaging} onChange={setPackaging} />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Input label="Wholesale Price" value={wholesale} onChange={setWholesale} keyboardType="numeric" />
                <Input label="Retail Price" value={retail} onChange={setRetail} keyboardType="numeric" />
              </View>

              <Input label="Category" value={category} onChange={setCategory} />

              <Pressable style={[styles.button, globalstyle.themeColor1, { marginTop: 10 }]} onPress={handleAdd}>
                <Text style={styles.buttonText}>Add Item</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

export default memo(AddForm);