import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCartStore, useOrderStore, useUiStore } from '@/store';
import type { OrderRecord } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

/**
 * Screen 38: Order Again + Printable Tax Invoice View
 */
export default function OrderAgainScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const orders = useOrderStore((s) => s.orders);
  const replaceWithOrderItems = useCartStore((s) => s.replaceWithOrderItems);
  const showToast = useUiStore((s) => s.showToast);

  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  const handleReorder = (order: OrderRecord) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    replaceWithOrderItems(order.items);
    showToast(`Added ${order.kitchenName} order to bag`);
    router.push('/cart');
  };

  const handleShareInvoice = async (order: OrderRecord) => {
    try {
      await Share.share({
        message: `Breeze. Tax Invoice ${order.invoiceNumber}\nKitchen: ${order.kitchenName}\nOrder: #${order.displayCode}\nItem Total: ${formatRupees(order.bill.itemTotal)}\nDelivery Fee: ₹0\nPlatform Fee: ₹0\nGST: ${formatRupees(order.bill.gstAmount)}\nTotal Paid: ${formatRupees(order.bill.grandTotal)}\nSaved vs other apps: ${formatRupees(order.bill.totalSavings)}`,
      });
    } catch {
      // dismissed
    }
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Again</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {orders.length} past {orders.length === 1 ? 'order' : 'orders'}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {orders.map((order) => {
          const itemLine = order.items
            .map((i) => `${i.quantity}x ${i.name}`)
            .join(', ');
          const dateLabel = new Date(order.createdAt).toLocaleDateString(
            'en-IN',
            { day: 'numeric', month: 'short' }
          );

          return (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardMeta}>
                  <Text style={styles.kitchenName}>{order.kitchenName}</Text>
                  <Text style={styles.orderSub}>
                    {order.stage === 'delivered' ? 'Delivered' : 'In progress'}{' '}
                    · {dateLabel} · Order #{order.displayCode}
                  </Text>
                </View>
                <Text style={styles.totalPrice}>
                  {formatRupees(order.bill.grandTotal)}
                </Text>
              </View>

              <Text style={styles.itemSummary} numberOfLines={2}>
                {itemLine}
              </Text>

              <View style={styles.savedStrip}>
                <Text style={styles.savedStripText}>
                  {formatRupees(order.bill.totalSavings)} saved on this order
                </Text>
                <Text style={styles.zeroTaxText}>ZERO APP TAX</Text>
              </View>

              <View style={styles.btnRow}>
                <Pressable
                  onPress={() => setInvoiceOrder(order)}
                  style={styles.invoiceBtn}
                >
                  <MaterialIcons
                    name="receipt-long"
                    size={16}
                    color={colors.ink}
                  />
                  <Text style={styles.invoiceBtnText}>Tax Invoice</Text>
                </Pressable>

                <Pressable
                  onPress={() => handleReorder(order)}
                  style={styles.reorderBtn}
                >
                  <Text style={styles.reorderBtnText}>
                    Reorder · {formatRupees(order.bill.grandTotal)}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Printable Tax Invoice Modal */}
      <Modal
        visible={Boolean(invoiceOrder)}
        transparent
        animationType="slide"
        onRequestClose={() => setInvoiceOrder(null)}
      >
        {invoiceOrder && (
          <View style={styles.backdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setInvoiceOrder(null)}
            />
            <View
              style={[
                styles.invoiceSheet,
                { paddingBottom: Math.max(insets.bottom, 16) + 8 },
              ]}
            >
              <View style={styles.invoiceHeader}>
                <View>
                  <Text style={styles.invoiceTag}>TAX INVOICE</Text>
                  <Text style={styles.invoiceNo}>
                    {invoiceOrder.invoiceNumber}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setInvoiceOrder(null)}
                  style={styles.closeCircle}
                >
                  <MaterialIcons name="close" size={20} color={colors.ink} />
                </Pressable>
              </View>

              <View style={styles.invoiceBody}>
                <Text style={styles.invoiceKitchen}>
                  {invoiceOrder.kitchenName}
                </Text>
                <Text style={styles.invoiceAddress}>
                  {invoiceOrder.kitchenArea} · Order #{invoiceOrder.displayCode}
                </Text>

                <View style={styles.dashed} />

                {invoiceOrder.items.map((item) => (
                  <View key={item.cartKey} style={styles.invRow}>
                    <Text style={styles.invLabel}>
                      {item.quantity} × {item.name}
                    </Text>
                    <Text style={styles.invVal}>
                      {formatRupees(item.unitPrice * item.quantity)}
                    </Text>
                  </View>
                ))}

                <View style={styles.dashed} />

                <View style={styles.invRow}>
                  <Text style={styles.invLabel}>Delivery Fee</Text>
                  <Text style={styles.invEmerald}>₹0</Text>
                </View>
                <View style={styles.invRow}>
                  <Text style={styles.invLabel}>Platform Fee</Text>
                  <Text style={styles.invEmerald}>₹0</Text>
                </View>
                <View style={styles.invRow}>
                  <Text style={styles.invLabel}>GST (5%)</Text>
                  <Text style={styles.invVal}>
                    {formatRupees(invoiceOrder.bill.gstAmount)}
                  </Text>
                </View>

                <View style={styles.dashed} />

                <View style={styles.invRow}>
                  <Text style={styles.invTotalLabel}>Total Paid</Text>
                  <Text style={styles.invTotalVal}>
                    {formatRupees(invoiceOrder.bill.grandTotal)}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => handleShareInvoice(invoiceOrder)}
                style={styles.shareInvoiceBtn}
              >
                <MaterialIcons name="print" size={18} color={colors.ink} />
                <Text style={styles.shareInvoiceText}>
                  Share / Print Invoice
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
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
  headerTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  countBadge: {
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
  },
  countText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
    ...tabularStyle,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 6,
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardMeta: {
    flex: 1,
    gap: 2,
  },
  kitchenName: {
    ...typography.titleMd,
    color: colors.ink,
  },
  orderSub: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  totalPrice: {
    ...typography.priceMd,
    color: colors.emerald,
    ...tabularStyle,
  },
  itemSummary: {
    ...typography.bodyMd,
    color: colors.ink,
  },
  savedStrip: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savedStripText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.emerald,
    ...tabularStyle,
  },
  zeroTaxText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 10.5,
    color: colors.emerald,
    letterSpacing: 0.3,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  invoiceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 12,
  },
  invoiceBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  reorderBtn: {
    flex: 1.2,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  reorderBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.onPrimary,
    ...tabularStyle,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  invoiceSheet: {
    backgroundColor: colors.surfaceContainer,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 18,
    gap: 14,
  },
  invoiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  invoiceTag: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    letterSpacing: 0.5,
    color: colors.emerald,
  },
  invoiceNo: {
    ...typography.titleMd,
    color: colors.ink,
    ...tabularStyle,
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invoiceBody: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 14,
    gap: 8,
  },
  invoiceKitchen: {
    ...typography.titleMd,
    color: colors.ink,
  },
  invoiceAddress: {
    ...typography.bodySm,
    color: colors.slate,
  },
  dashed: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.outline,
    marginVertical: 4,
  },
  invRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  invLabel: {
    ...typography.bodySm,
    color: colors.slate,
    flex: 1,
  },
  invVal: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
    ...tabularStyle,
  },
  invEmerald: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.emerald,
    ...tabularStyle,
  },
  invTotalLabel: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.ink,
  },
  invTotalVal: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 16,
    color: colors.emerald,
    ...tabularStyle,
  },
  shareInvoiceBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareInvoiceText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
});
