import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import { TabView } from 'react-native-tab-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import OfferingInView from '../components/OfferingInView';
import OfferingOutView from '../components/OfferingOutView';
import FollowingView from '../components/FollowingView';
import ReplyQuestionsScreen from './ReplyQuestionsScreen';
import { RouteProp } from '@react-navigation/native';
import { PortalParamList } from './PortalStack';

type TabRoute = {
  key: 'offers_in' | 'offers_out' | 'following' | 'questions';
  title: string;
};

interface Props {
  navigation: any;
  route: RouteProp<PortalParamList, 'Portal'>;
}

const Portal: React.FC<Props> = ({
    navigation,
    route,
  }) => {
    const layout = useWindowDimensions();
  
    const [index, setIndex] = useState(0);

    // A notification can target the Questions section while Portal is already
    // mounted, so react to params instead of relying on an initial value only.
    useEffect(() => {
      if (route.params?.initialTab === 'questions') {
        setIndex(3);
      }

      if (route.params?.initialTab === 'offers_in') {
        setIndex(0);
      }

      if (route.params?.initialTab === 'offers_out') {
        setIndex(1);
      }
    }, [route.params?.initialTab]);
  
    const routes = useMemo<TabRoute[]>(
      () => [
        {
          key: 'offers_in',
          title: 'Recibidas',
        },
        {
          key: 'offers_out',
          title: 'Enviadas',
        },
        {
          key: 'following',
          title: 'Seguidos',
        },
        {
          key: 'questions',
          title: 'Preguntas',
        },
      ],
      []
    );
  
    const renderScene = ({
      route: tabRoute,
    }: {
      route: TabRoute;
    }) => {
      switch (tabRoute.key) {
        case 'offers_in':
          return <OfferingInView notificationRefreshKey={route.params?.notificationRefreshKey}/>;
  
        case 'offers_out':
          return (
            <OfferingOutView
              notificationRefreshKey={route.params?.notificationRefreshKey}
            />
          );
  
        case 'following':
          return (
            <FollowingView
              // update={update}
              navigation={navigation}
            />
          );

        case 'questions':
          return (
            <ReplyQuestionsScreen
              notificationRefreshKey={route.params?.notificationRefreshKey}
            />
          );
  
        default:
          return null;
      }
    };

    const renderTabBar = (props: any) => (
      <View style={styles.tabBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBarContent}
        >
          {props.navigationState.routes.map((tabRoute: TabRoute, tabIndex: number) => {
            const selected = props.navigationState.index === tabIndex;
            return (
              <TouchableOpacity
                key={tabRoute.key}
                style={[styles.tabChip, selected && styles.tabChipSelected]}
                onPress={() => props.jumpTo(tabRoute.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                  {tabRoute.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>↔</Text></View>
            <Text style={styles.brandText}>swapp<Text style={styles.brandAccent}>me</Text></Text>
          </View>
          <Text style={styles.headerTitle}>Actividad</Text>
          <View style={styles.headerIcon} accessibilityLabel="Notificaciones">
            <Feather name="bell" size={19} color="#112A2A" />
          </View>
        </View>
        <TabView
          lazy
          navigationState={{
            index,
            routes,
          }}
          renderScene={renderScene}
          renderTabBar={renderTabBar}
          onIndexChange={setIndex}
          initialLayout={{
            width: layout.width,
          }}
        />
      </SafeAreaView>
    );
  };
  
  export default Portal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFEFA',
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#FFFEFA',
    flexDirection: 'row',
    height: 58,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  brand: {
    alignItems: 'center',
    flexDirection: 'row',
    width: 100,
  },
  brandMark: {
    alignItems: 'center',
    backgroundColor: '#FF705E',
    borderRadius: 7,
    height: 24,
    justifyContent: 'center',
    marginRight: 5,
    width: 24,
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  brandText: {
    color: '#112A2A',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  brandAccent: {
    color: '#FF705E',
  },
  headerTitle: {
    color: '#112A2A',
    fontSize: 16,
    fontWeight: '700',
  },
  headerIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
  },
  tabBarContainer: {
    backgroundColor: '#FFFEFA',
    borderBottomColor: '#E2E9E4',
    borderBottomWidth: 1,
  },
  tabBarContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  tabChip: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DCE5DF',
    borderRadius: 99,
    borderWidth: 1,
    minHeight: 34,
    paddingHorizontal: 13,
    justifyContent: 'center',
  },
  tabChipSelected: {
    backgroundColor: '#112A2A',
    borderColor: '#112A2A',
  },
  tabText: {
    color: '#50615A',
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextSelected: {
    color: '#FFFFFF',
  },
});
