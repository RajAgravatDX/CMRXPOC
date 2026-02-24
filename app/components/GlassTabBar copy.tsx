import React, {useCallback, useEffect, useRef} from 'react';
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
import {BlurView} from '@react-native-community/blur';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';

const TAB_BAR_H_PADDING = 8;
const TAB_BAR_HEIGHT = 64;
const PILL_V_INSET = 6;
const ICON_SIZE = 24;

const SPRING_SNAP = {damping: 20, stiffness: 260, mass: 0.8, useNativeDriver: false};
const SPRING_UI = {damping: 16, stiffness: 220, useNativeDriver: true};

const ICON_MAP: Record<string, ImageSourcePropType> = {
  Home: require('../app/icons/home.png'),
  Books: require('../app/icons/book.png'),
  Write: require('../app/icons/pen.png'),
  Eraser: require('../app/icons/eraser.png'),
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

  const layouts = useRef<TabLayout[]>([]);
  const barPageX = useRef(0);
  const isDragging = useRef(false);
  const dragHighlight = useRef(-1);
  const activeIndex = useRef(state.index);

  const pillX = useRef(new Animated.Value(0)).current;
  const pillW = useRef(new Animated.Value(0)).current;
  const tabScales = useRef(
    state.routes.map(() => new Animated.Value(1)),
  ).current;
  const tabOpacities = useRef(
    state.routes.map((_, i) => new Animated.Value(i === state.index ? 1 : 0.5)),
  ).current;

  const highlightTab = useCallback(
    (index: number) => {
      tabScales.forEach((scale, i) => {
        Animated.spring(scale, {
          ...SPRING_UI,
          toValue: i === index ? 1.15 : 1,
        }).start();
      });
      tabOpacities.forEach((opacity, i) => {
        Animated.spring(opacity, {
          ...SPRING_UI,
          toValue: i === index ? 1 : 0.4,
        }).start();
      });
    },
    [tabScales, tabOpacities],
  );

  const snapPillTo = useCallback(
    (index: number) => {
      const tab = layouts.current[index];
      if (!tab) {
        return;
      }
      Animated.spring(pillX, {...SPRING_SNAP, toValue: tab.x}).start();
      Animated.spring(pillW, {...SPRING_SNAP, toValue: tab.width}).start();
    },
    [pillX, pillW],
  );

  useEffect(() => {
    activeIndex.current = state.index;
    if (!isDragging.current) {
      snapPillTo(state.index);
      highlightTab(state.index);
    }
  }, [state.index, snapPillTo, highlightTab]);

  const navigateTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= tabCount || index === activeIndex.current) {
        return;
      }
      const route = state.routes[index];
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!event.defaultPrevented) {
        activeIndex.current = index;
        navigation.navigate(route.name);
      }
    },
    [tabCount, state.routes, navigation],
  );

  const nearestIndex = (pageX: number): number => {
    const tabs = layouts.current;
    if (tabs.length < tabCount) {
      return -1;
    }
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

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g: PanResponderGestureState) =>
        Math.abs(g.dx) > 4,
      onPanResponderGrant: evt => {
        isDragging.current = true;
        dragHighlight.current = -1;
        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0) {
          dragHighlight.current = idx;
          snapPillTo(idx);
          highlightTab(idx);
        }
      },
      onPanResponderMove: evt => {
        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0 && idx !== dragHighlight.current) {
          dragHighlight.current = idx;
          snapPillTo(idx);
          highlightTab(idx);
        }
      },
      onPanResponderRelease: evt => {
        isDragging.current = false;
        const idx = nearestIndex(evt.nativeEvent.pageX);
        const target = idx >= 0 ? idx : dragHighlight.current;
        if (target >= 0) {
          snapPillTo(target);
          highlightTab(target);
          navigateTo(target);
        }
        dragHighlight.current = -1;
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        snapPillTo(activeIndex.current);
        highlightTab(activeIndex.current);
        dragHighlight.current = -1;
      },
    }),
  ).current;

  const handleTabLayout = (index: number, e: LayoutChangeEvent) => {
    const {x, width} = e.nativeEvent.layout;
    layouts.current[index] = {x, width, center: x + width / 2};
    if (index === activeIndex.current && !isDragging.current) {
      pillX.setValue(x);
      pillW.setValue(width);
    }
  };

  const handleBarLayout = (e: LayoutChangeEvent) => {
    (e.target as any).measureInWindow?.((pageX: number) => {
      barPageX.current = pageX;
    });
  };

  const blurType = Platform.OS === 'ios' ? 'ultraThinMaterialDark' : 'dark';

  return (
    <View style={styles.wrapper}>
      <View
        style={styles.container}
        onLayout={handleBarLayout}
        {...panResponder.panHandlers}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType={blurType}
          blurAmount={40}
          reducedTransparencyFallbackColor="#1B1B2F"
        />
        <View style={styles.overlay} />

        <Animated.View
          style={[
            styles.pill,
            {transform: [{translateX: pillX}], width: pillW},
          ]}
        />

        <View style={styles.tabsRow}>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const icon = ICON_MAP[route.name];
            return (
              <View
                key={route.key}
                onLayout={e => handleTabLayout(index, e)}
                style={styles.tabItem}>
                <Animated.Image
                  source={icon}
                  style={[
                    styles.icon,
                    styles.iconTint,
                    {
                      transform: [{scale: tabScales[index]}],
                      opacity: tabOpacities[index],
                    },
                  ]}
                  resizeMode="contain"
                />
                <Animated.Text
                  style={[styles.label, {opacity: tabOpacities[index]}]}>
                  {String(label)}
                </Animated.Text>
              </View>
            );
          })}
        </View>
      </View>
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
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pill: {
    position: 'absolute',
    top: PILL_V_INSET,
    // left: TAB_BAR_H_PADDING-6,
    height: TAB_BAR_HEIGHT - PILL_V_INSET * 2,
    borderRadius: (TAB_BAR_HEIGHT - PILL_V_INSET * 2) / 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.25)',
    shadowColor: '#ffffff',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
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
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    marginBottom: 3,
  },
  iconTint: {
    tintColor: '#ffffff',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.2,
  },
});
