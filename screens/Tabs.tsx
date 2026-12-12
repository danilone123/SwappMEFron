import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { getFocusedRouteNameFromRoute, NavigatorScreenParams } from '@react-navigation/native';
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import HomeStack from "./HomeStack";
import MyItemsStack from "./MyItemsStack";
import ItemStack from "./ItemStack";
import PortalStack from "./PortalStack";
import ProfileStack from "./ProfileStack";
import { LoginScreenProps } from "../App";
import { GalleryParamList } from './GalleryScreen';

export type TabParamList = {
    Home: undefined;
    MyPost: undefined,
    Search: NavigatorScreenParams<GalleryParamList> | undefined;
    Portal: undefined;
    Profile: undefined;
  };


  const Tab = createBottomTabNavigator<TabParamList>();

  type TabIconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

  const tabIcon = (name: TabIconName) =>
    ({ color, size }: { color: string; size: number }) => (
      <MaterialCommunityIcons name={name} color={color} size={size} />
    );

  const homeTabOptions = ({ route }: { route: any }) => {
    const activeScreen = getFocusedRouteNameFromRoute(route) ?? 'Dashboard';

    return {
      headerShown: false,
      tabBarLabel: 'Swapp',
      tabBarIcon: tabIcon('swap-horizontal'),
      tabBarStyle: ['OfferParamItem', 'MakeOffer'].includes(activeScreen) ? { display: 'none' } : undefined,
    };
  };

  export default function Tabs({ setIsLoggedIn }: LoginScreenProps) {
    return (
      <Tab.Navigator>
         <Tab.Screen
        name="Home"
        component={HomeStack}
        options={homeTabOptions}
      />
      <Tab.Screen 
        name="MyPost"
        component={MyItemsStack}
        options={{ 
          headerShown: false,
          tabBarLabel: "Mis Items",
          tabBarIcon: tabIcon("cube-outline"),
        }}
      />
        <Tab.Screen
        name="Search"
        component={ItemStack}
        options={{ 
          headerShown: false,
          tabBarLabel: "Crear Item",
          tabBarIcon: tabIcon("plus-box-outline"),
        }}
      />
      <Tab.Screen
        name="Portal"
        component={PortalStack}
        options={{
          headerShown: false,
          tabBarIcon: tabIcon("lightning-bolt-outline"),
        }} // important
      />
    
       {/* <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={{ headerShown: false }}         
        /> */}
        <Tab.Screen 
        name="Profile" 
        options={{ 
          headerShown: false,
          tabBarLabel: "Perfil",
          tabBarIcon: tabIcon("account-circle-outline"),
         }}         
      >
        {/* Render via function to pass the prop into the Stack */}
        {(props) => <ProfileStack {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Tab.Screen>
      </Tab.Navigator>
    );
  }
