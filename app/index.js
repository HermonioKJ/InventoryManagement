import { Image, StyleSheet, View, TouchableHighlight, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import globalstyle from './globalstyle';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={[globalstyle.container, globalstyle.background]}>
      <View style={styles.ImageContainer}>
        <Image source={require('./assets/logo.png')} style={globalstyle.logo} />
      </View>
      <View style={styles.spacing}/>

      <SafeAreaView style={globalstyle.ButtonContainer}>
        <TouchableHighlight onPress={() => router.push('/InStockInventory')} >
          <View style={[styles.button, globalstyle.themeColor1]}>
          <Text style={styles.buttonText}>IN STOCK INVENTORY</Text>
          </View>
        </TouchableHighlight>
      
        <TouchableHighlight onPress={() => router.push('/EncodeSales')}>
          <View style={[styles.button, globalstyle.themeColor2]}>
          <Text style={styles.buttonText}>ENCODE SALES</Text>
          </View>
        </TouchableHighlight>
      </SafeAreaView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  spacing:{
    flex: 1
  },
  ImageContainer:{
    flex: 10,
    alignContent: "center",
    justifyContent: "center"
  },
  button:{
    alignItems:'center',
    padding: 10
  },
  buttonText:{
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18
  }
}
);