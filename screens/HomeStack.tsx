import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "./HomeScreen";
import DescriptionScreen from "./DescriptionScreen";
import { RootStackParamList } from "./DescriptionScreen";
import  OfferForm from "./OfferForm";
import MakeOffer from './MakeOffer';
import DescriptionQuestionScreen from './DescriptionQuestionScreen';



//const Stack = createNativeStackNavigator<HomeStackParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Dashboard" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Details" component={DescriptionScreen} />
      <Stack.Screen name="OfferParamItem" component={OfferForm} options={{ title: 'Swapp this item'}}/>
      <Stack.Screen name="MakeOffer" component={MakeOffer} options={{ headerShown: false }} />
      <Stack.Screen
        name="DescriptionQuestion"
        component={DescriptionQuestionScreen}
        options={{ title: 'Preguntas' }}
      />
    </Stack.Navigator>
  );
}
