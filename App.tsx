import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from "./src/app/pages/Login";
import SignUp from './src/app/pages/SignUp';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config } from "@gluestack-ui/config";
import Home from './src/app/pages/Home';
import AllExpenses from './src/app/pages/AllExpenses';

 const Stack=createNativeStackNavigator();
function App():React.JSX.Element{

return (
  <NavigationContainer>
    <Stack.Navigator>
       <Stack.Screen options={{'headerTitleAlign':'center'}} name="SignUp" component={SignUp}/>
      <Stack.Screen options={{'headerTitleAlign':'center'}} name="Login" component={Login}/>
      <Stack.Screen options={{'headerTitleAlign':'center'}} name="Home" component={Home}/>
      <Stack.Screen 
          name="AllExpenses" 
          component={AllExpenses} 
          options={{ title: 'Transaction History' }} 
        />
       </Stack.Navigator>
  </NavigationContainer>
);

}

export default App;
