import { Text, View } from 'react-native';
import app from './firebaseConfig';

export default function App() {
  return (
    <View style={{
      flex:1,
      justifyContent:'center',
      alignItems:'center'
    }}>
      <Text>Firebase Connected</Text>
    </View>
  );
}