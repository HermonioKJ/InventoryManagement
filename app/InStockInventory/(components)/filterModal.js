import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';

import globalstyle from '../../globalstyle';
import { useEffect, useState} from 'react';
import styles from '../InStock_Styles'
import Entypo from '@expo/vector-icons/Entypo';

export default function FilterModal({
  visible,
  onClose,
  filterCategories,
  setFilterCategories,
  filterUnits,
  setFilterUnits,
  sortInventory,
  setSortInventory,
  uniqueCategories,
  uniqueUnits,
  clearAllFilters,
}) {

  
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);


    useEffect(() => {
        if (!visible) {
            setCategoryOpen(false);
            setUnitOpen(false);
        }
        }, [visible]);

  const Chip = ({ label, onRemove }) => (
    <View
      style={[{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 6,
        marginBottom: 6,
      }, globalstyle.themeColor1]}
    >
      <Text style={{ color: 'white', marginRight: 6 }}>{label}</Text>
      <Pressable onPress={onRemove} hitSlop={10}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>×</Text>
      </Pressable>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>

          {/* HEADER */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 20 }}>Filters</Text>

            <Pressable
              onPress={clearAllFilters}
              style={[styles.button, globalstyle.themeColor1]}
            >
              <Text style={styles.buttonText}>Clear All</Text>
            </Pressable>
          </View>

          {/* CATEGORY */}
          <Text style={{ fontWeight: 'bold', marginTop: 12 }}>Category</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 6 }}>
            {filterCategories.map(cat => (
              <Chip
                key={cat}
                label={cat}
                onRemove={() =>
                  setFilterCategories(prev => prev.filter(c => c !== cat))
                }
              />
            ))}
          </View>

          <Pressable
            onPress={() => setCategoryOpen(o => !o)}
            style={{ borderWidth: 1, borderRadius: 8, padding: 10, flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text> Select category</Text>
            {categoryOpen && (<Entypo name='chevron-down' size={20} style={{justifyContent:'flex-end'}}></Entypo>)}
          </Pressable>

          {categoryOpen && (
            <ScrollView style={{ maxHeight: 150, borderWidth: 1, marginTop: 6 }}>
              {uniqueCategories
                .filter(cat => !filterCategories.includes(cat))
                .map(cat => (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      setFilterCategories(prev => [...prev, cat]);
                    }}
                    style={{ padding: 10 }}
                  >
                    <Text>{cat}</Text>
                  </Pressable>
              ))}
            </ScrollView>
          )}

          {/* UNIT */}
          <Text style={{ fontWeight: 'bold', marginTop: 16 }}>Unit</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 6 }}>
            {filterUnits.map(u => (
              <Chip
                key={u}
                label={u}
                onRemove={() =>
                  setFilterUnits(prev => prev.filter(x => x !== u))
                }
              />
            ))}
          </View>

          <Pressable
            onPress={() => setUnitOpen(o => !o)}
            style={{ borderWidth: 1, borderRadius: 8, padding: 10, flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text>Select unit</Text>
            {unitOpen && (<Entypo name='chevron-down' size={20} style={{justifyContent:'flex-end'}}></Entypo>)}
          </Pressable>

          {unitOpen &&(
            <ScrollView style={{ maxHeight: 150, borderWidth: 1, marginTop: 6 }}>
              {uniqueUnits
              .filter(u => !filterUnits.includes(u))
              .map(u => (
                <Pressable
                  key={u}
                  onPress={() =>
                    setFilterUnits(prev =>
                      prev.includes(u) ? prev : [...prev, u]
                    )
                  }
                  style={{ padding: 10 }}
                >
                  <Text>{u}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          {/* SORT */}
          <Text style={{ fontWeight: 'bold', marginTop: 16 }}>
            Sort Inventory
          </Text>

          <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
            <Pressable onPress={() => setSortInventory('asc')}>
              <Text style={{ color: sortInventory === 'asc' ? 'red' : 'black' }}>
                Ascending
              </Text>
            </Pressable>

            <Pressable onPress={() => setSortInventory('desc')}>
              <Text style={{ color: sortInventory === 'desc' ? 'red' : 'black' }}>
                Descending
              </Text>
            </Pressable>

            <Pressable onPress={() => setSortInventory('')}>
              <Text style={{ color: sortInventory === '' ? 'red' : 'black' }}>
                None
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.button, globalstyle.themeColor1, { marginTop: 20 }]}
            onPress={onClose}
          >
            <Text style={styles.buttonText}>Apply</Text>
          </Pressable>

        </Pressable>
      </Pressable>
    </Modal>
  );
}
