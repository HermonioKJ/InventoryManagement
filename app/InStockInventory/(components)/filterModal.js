import {
  View,
  Text,
  Modal,
  Pressable,
} from 'react-native';
import globalstyle from '../../globalstyle';
import { useEffect, useState, useMemo } from 'react';
import styles from '../InStock_Styles'
import Entypo from '@expo/vector-icons/Entypo';
import DropDownPicker from 'react-native-dropdown-picker';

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
  setFilterPackaging,
  filterPackaging,
  uniquePackaging,
  categoryPackagingMap
}) {
  
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);
  const [packagingOpen, setPackagingOpen] = useState(false);

  const categoryItems = useMemo(() => 
    uniqueCategories.map(cat => ({ label: cat, value: cat })), 
    [uniqueCategories]
  );

  const unitItems = useMemo(() => 
    uniqueUnits.map(unit => ({ label: unit, value: unit })), 
    [uniqueUnits]
  );

  const filteredPackagingItems = useMemo(() => {
    if (filterCategories.length === 0) {
      return uniquePackaging.map(pkg => ({ label: pkg, value: pkg }));
    }
    
    const packagingSet = new Set();
    filterCategories.forEach(cat => {
      if (categoryPackagingMap[cat]) {
        categoryPackagingMap[cat].forEach(pkg => packagingSet.add(pkg));
      }
    });
    
    return Array.from(packagingSet).map(pkg => ({ label: pkg, value: pkg }));
  }, [uniquePackaging, filterCategories, categoryPackagingMap]);

  useEffect(() => {
    if (!visible) {
      setCategoryOpen(false);
      setUnitOpen(false);
      setPackagingOpen(false);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 20 }}>Filters</Text>

            <Pressable
              onPress={clearAllFilters}
              style={[styles.button, globalstyle.themeColor1]}
            >
              <Text style={styles.buttonText}>Clear All</Text>
            </Pressable>
          </View>

          <Text style={{ fontWeight: 'bold', marginTop: 12 }}>Category</Text>

          <DropDownPicker
            open={categoryOpen}
            value={filterCategories}
            items={categoryItems}
            setOpen={setCategoryOpen}
            setValue={setFilterCategories}
            multiple={true}
            mode="BADGE"
            badgeColors={[globalstyle.themeColor1.backgroundColor]}
            badgeTextStyle={{ color: 'white' }}
            style={{ 
              borderWidth: 1, 
              borderColor: '#ccc', 
              borderRadius: 8,
              marginBottom: categoryOpen ? 0 : 12
            }}
            dropDownContainerStyle={{
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 8,
              marginTop: 2
            }}
            placeholder="Select categories"
            searchable={true}
            searchPlaceholder="Search categories..."
            zIndex={3000}
            zIndexInverse={1000}
          />

          <Text style={{ fontWeight: 'bold', marginTop: 12 }}>Packaging</Text>

          <DropDownPicker
            open={packagingOpen}
            value={filterPackaging}
            items={filteredPackagingItems}
            setOpen={setPackagingOpen}
            setValue={setFilterPackaging}
            multiple={true}
            mode="BADGE"
            badgeColors={[globalstyle.themeColor1.backgroundColor]}
            badgeTextStyle={{ color: 'white' }}
            style={{ 
              borderWidth: 1, 
              borderColor: '#ccc', 
              borderRadius: 8,
              marginBottom: packagingOpen ? 0 : 12
            }}
            dropDownContainerStyle={{
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 8,
              marginTop: 2
            }}
            placeholder="Select packaging"
            searchable={true}
            searchPlaceholder="Search packaging..."
            zIndex={1000}
            zIndexInverse={3000}
          />

          <Text style={{ fontWeight: 'bold', marginTop: 12 }}>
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