import React, { useEffect } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { StickerBadge } from '@/components/StickerBadge';
import { orderService } from '@/services';
import { useOrderStore, useUiStore } from '@/store';
import type { OrderStage } from '@/types';
import {
  colors,
  fonts,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

/**
 * Screens 35 (Order Tracking — Kitchen / On the Way)
 * & 36 (Order Tracking — Rider Arrived + 4-digit PIN + Leave at Gate)
 * Strictly ZERO dots and ZERO "Live" labels.
 */
export default function OrderTrackingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const order = useOrderStore((s) =>
    s.orders.find((o) => o.id === id) ?? s.orders[0]
  );
  const updateOrderStage = useOrderStore((s) => s.updateOrderStage);
  const toggleLeaveAtGate = useOrderStore((s) => s.toggleLeaveAtGate);
  const showToast = useUiStore((s) => s.showToast);

  useEffect(() => {
    const unsubscribe = orderService.subscribeToOrder(order.id, (nextStage) => {
      updateOrderStage(order.id, nextStage);
    });
    return unsubscribe;
  }, [order.id, updateOrderStage]);

  const stage: OrderStage =
    order.stage === 'confirmed' ? 'on_the_way' : order.stage;
  const isArrived = stage === 'arrived';

  const stageIndex =
    stage === 'kitchen' ? 0 : stage === 'on_the_way' ? 1 : 2;

  const pinDigits = order.deliveryPin.padEnd(4, '0').slice(0, 4).split('');

  const handleCallRider = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Linking.openURL('tel:+919845000412').catch(() => {
      showToast(`Calling ${order.riderName}`);
    });
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.replace('/(tabs)/home')}
          style={styles.iconCircle}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Order #{order.displayCode}</Text>
        <Pressable onPress={() => showToast('Support callback requested')}>
          <Text style={styles.helpLink}>Help</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {isArrived ? (
          /* Screen 36: Rider Arrived Hero */
          <View style={styles.arrivedHero}>
            <StickerBadge label="AT YOUR DOOR" variant="saffron" tiltDeg={-2} />
            <Text style={styles.arrivedTitle}>
              {order.riderName} has arrived
            </Text>
            <Text style={styles.arrivedSub}>
              Waiting at {order.address.flatBuilding} gate.
            </Text>
          </View>
        ) : (
          /* Screen 35: Clean Map Preview Card (Zero dots, Zero Live label) */
          <View style={styles.mapCard}>
            <Image
              source={IMAGES.map_indiranagar}
              style={styles.mapImage}
              contentFit="cover"
            />
            <View style={styles.etaOverlay}>
              <Text style={styles.etaTag}>
                {stage === 'kitchen' ? 'IN KITCHEN' : 'ON THE WAY'}
              </Text>
              <Text style={styles.etaBig}>
                {stage === 'kitchen' ? '16 mins away' : '9 mins away'}
              </Text>
            </View>
          </View>
        )}

        {/* Text-Only Horizontal Progress Bar (ZERO dots) */}
        <View style={styles.progressCard}>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barSeg,
                stageIndex >= 0 && styles.barSegEmerald,
              ]}
            />
            <View
              style={[
                styles.barSeg,
                stageIndex === 1 && styles.barSegPrimary,
                stageIndex >= 2 && styles.barSegEmerald,
              ]}
            />
            <View
              style={[
                styles.barSeg,
                stageIndex >= 2 && styles.barSegEmerald,
              ]}
            />
          </View>

          <View style={styles.labelTrack}>
            <Text
              style={[
                styles.stepText,
                stageIndex >= 0 && styles.stepTextEmerald,
              ]}
            >
              Kitchen
            </Text>
            <Text
              style={[
                styles.stepText,
                stageIndex === 1 && styles.stepTextInk,
                stageIndex >= 2 && styles.stepTextEmerald,
              ]}
            >
              On the way
            </Text>
            <Text
              style={[
                styles.stepText,
                stageIndex >= 2 && styles.stepTextEmerald,
              ]}
            >
              Arrived
            </Text>
          </View>

          {!isArrived && (
            <Text style={styles.progressDesc}>
              {stage === 'kitchen'
                ? `${order.kitchenName} is packing your bag with tamper-evident seal.`
                : `Picked up from ${order.kitchenName}. Heading toward ${order.kitchenArea}.`}
            </Text>
          )}
        </View>

        {isArrived ? (
          /* Screen 36: Big 4-digit Saffron PIN Boxes + Actions */
          <>
            <View style={styles.bigPinCard}>
              <Text style={styles.bigPinLabel}>DELIVERY PIN</Text>
              <View style={styles.pinBoxesRow}>
                {pinDigits.map((digit, idx) => (
                  <View key={idx} style={styles.pinBox}>
                    <Text style={styles.pinDigit}>{digit}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.bigPinHelp}>
                Share this 4-digit PIN with {order.riderName} to collect your
                bag.
              </Text>
            </View>

            <View style={styles.arrivedBtnRow}>
              <Pressable
                onPress={() => {
                  toggleLeaveAtGate(order.id);
                  showToast(
                    order.leaveAtGate
                      ? 'Switched to hand delivery'
                      : 'Rider notified to leave at gate'
                  );
                }}
                style={[
                  styles.gateBtn,
                  order.leaveAtGate && styles.gateBtnActive,
                ]}
              >
                <MaterialIcons name="door-front" size={18} color={colors.ink} />
                <Text style={styles.gateBtnText}>
                  {order.leaveAtGate ? 'Leaving at Gate' : 'Leave at Gate'}
                </Text>
              </Pressable>

              <Pressable onPress={handleCallRider} style={styles.callOrangeBtn}>
                <MaterialIcons name="call" size={18} color={colors.ink} />
                <Text style={styles.callOrangeText}>Call Rider</Text>
              </Pressable>
            </View>
          </>
        ) : (
          /* Screen 35: Rider Info + Compact PIN */
          <>
            <View style={styles.riderCard}>
              <View style={styles.riderLeft}>
                <View style={styles.riderIconCircle}>
                  <MaterialIcons
                    name="two-wheeler"
                    size={20}
                    color={colors.ink}
                  />
                </View>
                <View>
                  <Text style={styles.riderName}>{order.riderName}</Text>
                  <Text style={styles.riderVehicle}>{order.riderVehicle}</Text>
                </View>
              </View>
              <Pressable onPress={handleCallRider} style={styles.callOutlineBtn}>
                <MaterialIcons name="call" size={15} color={colors.ink} />
                <Text style={styles.callOutlineText}>Call</Text>
              </Pressable>
            </View>

            <View style={styles.pinCompactCard}>
              <View>
                <Text style={styles.pinCompactTitle}>Delivery PIN</Text>
                <Text style={styles.pinCompactSub}>Share at the door</Text>
              </View>
              <View style={styles.pinBadgeYellow}>
                <Text style={styles.pinBadgeText}>{order.deliveryPin}</Text>
              </View>
            </View>
          </>
        )}

        {/* Interactive Stage Switcher for seamless flow through 35 -> 36 -> 37 */}
        <View style={styles.demoSwitchRow}>
          <Pressable
            onPress={() => updateOrderStage(order.id, 'kitchen')}
            style={[styles.stageChip, stage === 'kitchen' && styles.stageChipActive]}
          >
            <Text style={[styles.stageChipText, stage === 'kitchen' && styles.stageChipTextActive]}>
              Kitchen
            </Text>
          </Pressable>
          <Pressable
            onPress={() => updateOrderStage(order.id, 'on_the_way')}
            style={[styles.stageChip, stage === 'on_the_way' && styles.stageChipActive]}
          >
            <Text style={[styles.stageChipText, stage === 'on_the_way' && styles.stageChipTextActive]}>
              On Way
            </Text>
          </Pressable>
          <Pressable
            onPress={() => updateOrderStage(order.id, 'arrived')}
            style={[styles.stageChip, stage === 'arrived' && styles.stageChipActive]}
          >
            <Text style={[styles.stageChipText, stage === 'arrived' && styles.stageChipTextActive]}>
              Arrived
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              updateOrderStage(order.id, 'delivered');
              router.replace(`/order/rate/${order.id}`);
            }}
            style={styles.deliveredJumpChip}
          >
            <Text style={styles.deliveredJumpText}>Mark Delivered</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    height: spacing.headerHeight,
    paddingHorizontal: spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.titleMd,
    color: colors.ink,
    ...tabularStyle,
  },
  helpLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 14,
  },
  mapCard: {
    height: 220,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  etaOverlay: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
  },
  etaTag: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.emerald,
  },
  etaBig: {
    ...typography.headlineMd,
    color: colors.ink,
    ...tabularStyle,
  },
  arrivedHero: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.xl,
    padding: 18,
    gap: 8,
  },
  arrivedTitle: {
    ...typography.headlineLg,
    color: colors.ink,
  },
  arrivedSub: {
    ...typography.bodyMd,
    color: colors.slate,
  },
  progressCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 10,
  },
  barTrack: {
    flexDirection: 'row',
    gap: 6,
  },
  barSeg: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.outline,
  },
  barSegEmerald: {
    backgroundColor: colors.emerald,
  },
  barSegPrimary: {
    backgroundColor: colors.primary,
  },
  labelTrack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.muted,
  },
  stepTextEmerald: {
    color: colors.emerald,
  },
  stepTextInk: {
    color: colors.ink,
  },
  progressDesc: {
    ...typography.bodySm,
    color: colors.slate,
    marginTop: 2,
  },
  riderCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  riderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  riderIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderName: {
    ...typography.titleSm,
    color: colors.ink,
  },
  riderVehicle: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  callOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  callOutlineText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  pinCompactCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pinCompactTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  pinCompactSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  pinBadgeYellow: {
    backgroundColor: colors.saffron,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radii.default,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pinBadgeText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 18,
    letterSpacing: 1.5,
    color: colors.ink,
    ...tabularStyle,
  },
  bigPinCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.ink,
    padding: 20,
    alignItems: 'center',
    gap: 14,
  },
  bigPinLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.6,
    color: colors.slate,
  },
  pinBoxesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pinBox: {
    width: 52,
    height: 58,
    borderRadius: radii.md,
    backgroundColor: colors.saffron,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDigit: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 26,
    color: colors.ink,
    ...tabularStyle,
  },
  bigPinHelp: {
    ...typography.bodySm,
    color: colors.slate,
    textAlign: 'center',
  },
  arrivedBtnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 14,
  },
  gateBtnActive: {
    borderColor: colors.ink,
    backgroundColor: colors.emeraldTint,
  },
  gateBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
  },
  callOrangeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
  },
  callOrangeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
  },
  demoSwitchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  stageChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  stageChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  stageChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.slate,
  },
  stageChipTextActive: {
    color: colors.onInk,
  },
  deliveredJumpChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
  },
  deliveredJumpText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.emerald,
  },
});
