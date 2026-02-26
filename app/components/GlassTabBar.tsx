import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageSourcePropType,
  LayoutChangeEvent,
  PanResponder,
  PanResponderGestureState,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { GlassComponent } from './GlassComponent';

const TAB_BAR_H_PADDING = 8;
const TAB_BAR_HEIGHT = 60;
const PILL_V_INSET = 5;
const PILL_H_EXTRA = 4;
const ICON_SIZE = 22;

const ACTIVE_TINT = 'dodgerblue';

const ICON_MAP: Record<string, ImageSourcePropType> = {
  Home: require('../icons/home.png'),
  Settings: require('../icons/settings.png'),
  Notifications: require('../icons/bell.png'),
  Account: require('../icons/account.png'),
};

interface TabLayout {
  x: number;
  width: number;
  center: number;
}

export default function GlassTabBar({
  state,
  navigation,
  descriptors,
}: BottomTabBarProps) {
  const tabCount = state.routes.length;

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const layouts = useRef<TabLayout[]>([]);
  const barPageX = useRef(0);
  const isDragging = useRef(false);
  const dragHighlight = useRef(-1);
  const activeIndex = useRef(state.index);

  const pillX = useRef(new Animated.Value(0)).current;
  // const pillW = useRef(new Animated.Value(0)).current;

  // 🔥 Pill expansion animation values
  const pillScaleY = useRef(new Animated.Value(1)).current;
  const pillScaleX = useRef(new Animated.Value(1)).current;
  const pillLift = useRef(new Animated.Value(0)).current;

  const SPRING_PILL_X = {
    damping: 22,
    stiffness: 280,
    mass: 0.7,
    useNativeDriver: true,
  };
  const SPRING_PILL_W = {
    damping: 22,
    stiffness: 280,
    mass: 0.7,
    useNativeDriver: false,
  };

  const snapPillTo = useCallback(
    (index: number) => {
      const tab = layouts.current[index];
      if (!tab) return;

      // Reset before animating (important)
      pillX.stopAnimation();
      // pillW.stopAnimation();

      // translateX → native driver
      Animated.spring(pillX, {
        toValue: tab.center - tab.width / 2 - TAB_BAR_H_PADDING,
        damping: 22,
        stiffness: 280,
        mass: 0.7,
        useNativeDriver: true,
      }).start();

      // width → JS driver
      // Animated.spring(pillW, {
      //   toValue: tab.width + PILL_H_EXTRA * 2,
      //   damping: 22,
      //   stiffness: 280,
      //   mass: 0.7,
      //   useNativeDriver: false,
      // }).start();
    },
    [pillX],
  );

  useEffect(() => {
    activeIndex.current = state.index;
    if (!isDragging.current) {
      snapPillTo(state.index);
    }
  }, [state.index, snapPillTo]);

  const nearestIndex = (pageX: number): number => {
    const tabs = layouts.current;
    if (tabs.length < tabCount) return -1;

    const localX = pageX - barPageX.current - TAB_BAR_H_PADDING;
    let best = -1;
    let bestDist = Infinity;

    for (let i = 0; i < tabCount; i++) {
      const dist = Math.abs(localX - tabs[i].center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }

    return best;
  };

  const expandPill = () => {
    Animated.parallel([
      Animated.spring(pillScaleY, {
        toValue: 1.5, // reduced from 1.7
        damping: 18,
        stiffness: 260,
        useNativeDriver: true,
      }),
      Animated.spring(pillScaleX, {
        toValue: 1.08, // subtle width expansion
        damping: 18,
        stiffness: 260,
        useNativeDriver: true,
      }),
      Animated.spring(pillLift, {
        toValue: -10, // smaller lift
        damping: 18,
        stiffness: 260,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const collapsePill = () => {
    Animated.parallel([
      Animated.spring(pillScaleY, {
        toValue: 1,
        damping: 16,
        stiffness: 240,
        useNativeDriver: true,
      }),
      Animated.spring(pillScaleX, {
        toValue: 1,
        damping: 16,
        stiffness: 240,
        useNativeDriver: true,
      }),
      Animated.spring(pillLift, {
        toValue: 0,
        damping: 16,
        stiffness: 240,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g: PanResponderGestureState) =>
        Math.abs(g.dx) > 4,

      onPanResponderGrant: evt => {
        isDragging.current = true;
        dragHighlight.current = -1;

        longPressTimer.current = setTimeout(() => {
          expandPill();
        }, 100);

        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0) {
          dragHighlight.current = idx;
          snapPillTo(idx);
        }
      },

      onPanResponderMove: evt => {
        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0 && idx !== dragHighlight.current) {
          dragHighlight.current = idx;
          snapPillTo(idx);
        }
      },

      onPanResponderRelease: evt => {
        isDragging.current = false;

        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
        }

        collapsePill();

        const idx = nearestIndex(evt.nativeEvent.pageX);
        const target = idx >= 0 ? idx : dragHighlight.current;

        if (target >= 0) {
          snapPillTo(target);
          navigation.navigate(state.routes[target].name);
        }

        dragHighlight.current = -1;
      },

      onPanResponderTerminate: () => {
        collapsePill();
      },
    }),
  ).current;

  const handleTabLayout = (index: number, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    layouts.current[index] = { x, width, center: x + width / 2 };

    if (index === activeIndex.current && !isDragging.current) {
      pillX.setValue(x - PILL_H_EXTRA);
      // pillW.setValue(width + PILL_H_EXTRA * 2);
    }
  };

  const handleBarLayout = (e: LayoutChangeEvent) => {
    (e.target as any).measureInWindow?.((pageX: number) => {
      barPageX.current = pageX;
    });
  };

  const pillHeight = TAB_BAR_HEIGHT - PILL_V_INSET * 2;

  return (
    // <View style={{position: 'absolute', bottom: 0, left: 0, right: 0, top: 0}}>
    <View style={styles.wrapper}>
      <View
        style={styles.container}
        onLayout={handleBarLayout}
        {...panResponder.panHandlers}
      >
        {/* <BlurView
          style={[StyleSheet.absoluteFill,
          { borderRadius: TAB_BAR_HEIGHT / 2 , overflow: 'hidden'}]}
          blurType="dark"
          blurAmount={3}
          reducedTransparencyFallbackColor="#1B1B2F"
        /> */}

        <Animated.View
          style={[
            styles.pill,
            {
              height: pillHeight,
              borderRadius: pillHeight / 2,
              // width: pillW,
              width: '110',
              transform: [
                { translateX: pillX },
                // { translateY: pillLift },
                { scaleX: pillScaleX },
                { scaleY: pillScaleY },
              ],
            },
          ]}
        >
          <GlassComponent
            style={{
              flex: 1,
              borderRadius: pillHeight / 2,
            }}
          />
        </Animated.View>

        <View style={styles.tabsRow}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const icon = ICON_MAP[route.name];

            const isActive = state.index === index;

            return (
              <View
                key={route.key}
                onLayout={e => handleTabLayout(index, e)}
                style={styles.tabItem}
              >
                <Animated.Image
                  source={icon}
                  style={[
                    styles.icon,
                    { tintColor: isActive ? ACTIVE_TINT : '#fff' },
                  ]}
                />
                <Animated.Text
                  style={[
                    styles.label,
                    { color: isActive ? ACTIVE_TINT : '#fff' },
                  ]}
                >
                  {String(label)}
                </Animated.Text>
              </View>
            );
          })}
        </View>
      </View>
    {/* </View> */}
    {/* <Animated.View
          style={[
            styles.pill,
            {
              height: 80,
              borderRadius: 80 / 2,
              // width: pillW,
              width: 110,
              transform: [
                { translateX: pillX },
                // { translateY: pillLift },
                { scaleX: pillScaleX },
                { scaleY: pillScaleY },
              ],
            },
          ]}
        >
          <GlassComponent
            style={{
              flex: 1,
              borderRadius: pillHeight / 2,
            }}
          />
        </Animated.View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 16,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  container: {
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    overflow: 'visible',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    // backgroundColor: '#rgba(1,1,1,0.2)',
  },
  pill: {
    position: 'absolute',
    // bottom: 0,
    // left: 0,
    // right: 0,
    // top: 0,
    // top: PILL_V_INSET,
    // backgroundColor: 'rgba(255,255,255,0.12)',
    elevation: 6,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: TAB_BAR_H_PADDING,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
});
