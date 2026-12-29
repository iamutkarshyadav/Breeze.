import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, spacing } from '@/theme/tokens';

interface TabBarRoute {
  key: string;
  name: string;
}

interface BreezeTabBarProps {
  state: {
    index: number;
    routes: TabBarRoute[];
  };
  emitter: {
    emit: (options: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
}

const TAB_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  home: { label: 'Home', icon: 'home' },
  under99: { label: 'Under ₹99', icon: 'local-offer' },
  again: { label: 'Again', icon: 'replay' },
  account: { label: 'Account', icon: 'person-outline' },
};

function BreezeTabBar({ state, emitter, navigateToTab }: BreezeTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 6);

  return (
    <View
      style={[
        styles.bar,
        {
          height: spacing.bottomNavHeight + bottomPad - 6,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const cfg = TAB_CONFIG[route.name] ?? {
          label: route.name,
          icon: 'circle',
        };
        const isFocused = state.index === index;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.topIndicator,
                isFocused && styles.topIndicatorActive,
              ]}
            />
            <MaterialIcons
              name={cfg.icon}
              size={22}
              color={isFocused ? colors.primary : colors.slate}
            />
            <Text
              style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
              numberOfLines={1}
            >
              {cfg.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => (
        <BreezeTabBar
          state={props.state}
          emitter={props.emitter}
          navigateToTab={props.navigateToTab}
        />
      )}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="under99" />
      <Tabs.Screen name="again" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    position: 'relative',
  },
  topIndicator: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 2.5,
    backgroundColor: 'transparent',
  },
  topIndicatorActive: {
    backgroundColor: colors.primary,
  },
  tabLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    color: colors.slate,
  },
  tabLabelActive: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
});
