import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, TouchableHighlight, TouchableOpacity, View } from "react-native";
import { useRouter, usePathname } from 'expo-router';
import Entypo from '@expo/vector-icons/Entypo';
import globalstyle from '../app/globalstyle'

export default function TopAppBar(){
const pathname = usePathname();
console.log(pathname)
const router = useRouter();

const styles = StyleSheet.create({
  TopApp: {
    height: 120,
    paddingLeft: 20,
    paddingTop: 10,
    flexDirection: 'row'
  },
  homeButton:{
  },
    backButton:{
    alignItems: 'flex-end',
    marginRight: 20,
  }
})

const routerForBack = ['/EncodeSales/form','/InStockInventory/form']

const GoToHome = () => {
    router.push('/')
}

if (pathname === '/') {
  return <SafeAreaView style={[styles.TopApp, globalstyle.themeColor1]} />;
}

return(
        <SafeAreaView style={[styles.TopApp, globalstyle.themeColor1]} edges={['top', 'left', 'right']}>
         {routerForBack.includes(pathname) ? (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Entypo name="chevron-left" size={40} color="white" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={GoToHome} style={styles.homeButton}>
              <Entypo name="home" size={40} color="white" />
            </TouchableOpacity>
          )}

{/* Spacing in the middle cuz i suck at css */}
            <View style={{flex:1}}/>

{/* For another button */}
            {/* <TouchableHighlight onPress={GoToHome} style={styles.backButton}>
                <Entypo name="home" size={40} color="white" />
            </TouchableHighlight> */}

        </SafeAreaView>
    );
} 