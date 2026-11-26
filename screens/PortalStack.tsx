
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Portal  from './Portal';
import OfferForm from "./OfferForm";
import MakeOffer from './MakeOffer';
import { PostItem } from "./HomeScreen";
import SinglePost from "./SinglePost"

export type PortalParamList = {
    Portal: {
      initialTab?: 'offers_in' | 'offers_out' | 'questions';
      notificationRefreshKey?: number;
    } | undefined;
    OfferParamItem: {
      post: PostItem;
    }
    MakeOffer: {
      post: PostItem;
    }
    SinglePost: {
      post: PostItem;
      isOffertable: boolean;
      hideActions?: boolean;
      showQuestions?: boolean;
    };
};

const Stack = createNativeStackNavigator<PortalParamList>();

export default function PortalStack() {
    return (
      <Stack.Navigator>
        <Stack.Screen name="Portal" component={Portal} options={{ headerShown: false }} />
        <Stack.Screen name="OfferParamItem" component={OfferForm} />
        <Stack.Screen name="MakeOffer" component={MakeOffer} options={{ headerShown: false }} />
        <Stack.Screen name="SinglePost" component={SinglePost} />
      </Stack.Navigator>
    );
  }
