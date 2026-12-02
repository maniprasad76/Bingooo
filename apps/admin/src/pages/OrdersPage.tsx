import { useEffect, useState } from 'react';
import { api, resolveImageUrl, STOREFRONT_URL } from '../lib/api';
import { useToast } from '../components/Toast';
import {
  Search,
  RefreshCw,
  Eye,
  Truck,
  Package,
  MapPin,
  Printer,
  Sparkles,
  Shirt,
  X,
  Download,
  FileText,
} from 'lucide-react';

interface OrderItem {
  id: string;
  title_snapshot?: string;
  title?: string;
  quantity: number;
  unit_price: number;
  total: number;
  sku?: string;
  size?: string;
  color?: string;
  image?: string;
  image_url?: string;
  imageUrl?: string;
  product?: any;
  variant?: any;
  variant_snapshot_json?: any;
  customization?: any;
}

interface Order {
  id: string;
  user_id?: string;
  order_number?: string;
  orderNumber?: string;
  total?: number;
  total_amount?: number;
  subtotal?: number;
  discount?: number;
  discount_amount?: number;
  prepaid_discount?: number;
  coupon_code?: string | null;
  tax_amount?: number;
  status: string;
  payment_status?: string;
  paymentStatus?: string;
  payment_method?: string;
  paymentMethod?: string;
  tracking_number?: string;
  carrier?: string;
  items_count?: number;
  itemCount?: number;
  primary_image?: string;
  items?: OrderItem[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  user?: { fullName?: string; email?: string };
  shipping_address?: any;
  shippingAddress?: any;
}

// Every order status (packages/types OrderStatus); 'confirmed' = payment captured & confirmed, awaiting dispatch.
const STATUSES = ['all', 'pending_payment', 'paid', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'return_requested', 'returned', 'cancelled'];
const STATUS_BADGE: Record<string, string> = {
  delivered: 'badge-success',
  shipped: 'badge-info',
  packed: 'badge-info',
  processing: 'badge-warning',
  paid: 'badge-warning',
  confirmed: 'badge-warning',
  pending_payment: 'badge-neutral',
  return_requested: 'badge-danger',
  returned: 'badge-neutral',
  cancelled: 'badge-danger',
};

const CARRIERS = ['Blue Dart', 'Delhivery', 'DTDC', 'Shadowfax', 'Ecom Express', 'India Post'];

function formatCurrency(v?: number) {
  return '₹' + (v || 0).toLocaleString('en-IN');
}

function formatDate(d?: string) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function OrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  // Inspector Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Shipping Fulfillment Modal
  const [shippingOrder, setShippingOrder] = useState<Order | null>(null);
  const [carrier, setCarrier] = useState('Blue Dart');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingSaving, setShippingSaving] = useState(false);

  const fetchOrders = () => {
    setLoading(true);
    const params: Record<string, any> = {};
    if (filter !== 'all') params.status = filter;
    if (search) params.search = search;
    api.get<Order[]>('/orders/admin/all', params)
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleStatusChange = (order: Order, newStatus: string) => {
    if (newStatus === 'shipped') {
      // Prompt for carrier and tracking AWB
      setShippingOrder(order);
      setCarrier(order.carrier || 'Blue Dart');
      // Staff must enter the courier's real AWB: it is sent to the customer.
      setTrackingNumber(order.tracking_number || '');
      return;
    }
    updateStatusDirect(order.id, newStatus);
  };

  const updateStatusDirect = async (id: string, status: string, carrierName?: string, tracking?: string) => {
    setUpdating(id);
    try {
      await api.patch(`/orders/${id}/status`, {
        status,
        carrier: carrierName,
        trackingNumber: tracking,
      });
      toast.success('Status Updated', `Order #${id.slice(0, 8)} status set to ${status.toUpperCase()}.`);
      fetchOrders();
    } catch (err: any) {
      toast.error('Update Failed', err?.message || 'Failed to update order status.');
    } finally {
      setUpdating(null);
    }
  };

  const handleConfirmShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingOrder) return;
    if (trackingNumber.trim().length < 5) {
      toast.error('Tracking number needed', 'Enter the AWB / tracking number from the courier receipt.');
      return;
    }
    setShippingSaving(true);
    try {
      await api.patch(`/orders/${shippingOrder.id}/status`, {
        status: 'shipped',
        carrier,
        trackingNumber: trackingNumber.trim(),
      });
      toast.success('Shipment Dispatched', `Tracking #${trackingNumber.trim()} assigned via ${carrier}.`);
      setShippingOrder(null);
      fetchOrders();
    } catch (err: any) {
      toast.error('Fulfillment Failed', err?.message || 'Failed to save fulfillment details.');
    } finally {
      setShippingSaving(false);
    }
  };

  const [shippingWithShiprocket, setShippingWithShiprocket] = useState<string | null>(null);

  const handleShipWithShiprocket = async (order: Order) => {
    setShippingWithShiprocket(order.id);
    try {
      const res = await api.post<{ awb_code: string; courier_name: string }>(
        `/shipping/shiprocket/generate-awb/${order.id}`
      );
      toast.success(
        'Shiprocket Dispatched',
        `AWB ${res.awb_code} generated via ${res.courier_name}. Customer notified.`
      );
      fetchOrders();
      if (selectedOrder && selectedOrder.id === order.id) {
        setSelectedOrder({
          ...selectedOrder,
          status: 'shipped',
          carrier: res.courier_name,
          tracking_number: res.awb_code,
        });
      }
    } catch (err: any) {
      toast.error('Shiprocket Error', err?.message || 'Failed to dispatch with Shiprocket.');
    } finally {
      setShippingWithShiprocket(null);
    }
  };

  const handlePrintThermalLabel = async (orderId: string) => {
    // The label holds the customer's address, so it is fetched signed-in rather than opened by URL.
    const win = window.open('', '_blank', 'width=500,height=750,menubar=no,toolbar=no,location=no');
    try {
      const html = await api.text(`/shipping/label/${encodeURIComponent(orderId)}`);
      const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      if (win) win.location.href = url;
      else window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err: any) {
      win?.close();
      toast.error('Label Error', err?.message || 'Could not load the shipping label.');
    }
  };

  const handleExportCsv = () => {
    if (orders.length === 0) {
      toast.error('No Orders', 'There are no orders to export.');
      return;
    }

    const headers = [
      'Order ID',
      'Date',
      'Customer Name',
      'Customer Phone',
      'Customer Email',
      'Items',
      'Quantity',
      'Total Amount (INR)',
      'Payment Status',
      'Payment Method',
      'Fulfillment Status',
      'Carrier',
      'AWB Tracking',
      'Delivery Address',
      'City',
      'State',
      'Pincode',
    ];

    const rows = orders.map((o) => {
      const orderNum = o.order_number || o.orderNumber || o.id;
      const dateVal = o.created_at || o.createdAt ? new Date(o.created_at || o.createdAt!).toISOString().slice(0, 10) : '';
      const addr = o.shipping_address || o.shippingAddress || {};
      const custName = addr.name || o.user?.fullName || 'Customer';
      const custPhone = addr.phone || '';
      const custEmail = o.user?.email || '';
      const items = (o.items || []).map((it) => `${it.title_snapshot || it.title || 'Item'} (x${it.quantity || 1}, ${it.size || 'M'})`).join('; ') || 'Bingooo Garment';
      const totalQty = (o.items || []).reduce((sum, it) => sum + (it.quantity || 1), 0) || o.items_count || 1;
      const totalAmt = o.total || o.total_amount || 0;
      const payStatus = o.payment_status || o.paymentStatus || 'pending';
      const payMethod = o.payment_method || o.paymentMethod || 'Prepaid';
      const status = o.status;
      const carrier = o.carrier || '';
      const awb = o.tracking_number || '';
      const addressLine = [addr.line1, addr.line2, addr.address, addr.street].filter(Boolean).join(' ');
      const city = addr.city || '';
      const state = addr.state || '';
      const pincode = addr.postal_code || addr.postalCode || addr.pincode || '';

      return [
        orderNum,
        dateVal,
        custName,
        custPhone,
        custEmail,
        items,
        totalQty,
        totalAmt,
        payStatus,
        payMethod,
        status,
        carrier,
        awb,
        addressLine,
        city,
        state,
        pincode,
      ].map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bingooo-orders-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Orders Exported', `Downloaded ${orders.length} order records to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-red whitespace-nowrap">
              FULFILLMENT OPS
            </span>
            <span className="text-muted/40 font-mono">•</span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted whitespace-nowrap">
              {orders.length} ORDERS TOTAL
            </span>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-ink font-sans mt-0.5">
            Orders & Shipments
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Manage customer orders, track dispatch status, assign courier AWBs, and inspect custom prints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="btn-outline gap-2 font-mono text-xs"
            title="Download full orders and sales CSV ledger"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={fetchOrders}
            className="btn-outline gap-2 font-mono text-xs"
            disabled={loading}
            title="Refresh orders"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh Orders</span>
          </button>
        </div>
      </div>

      {/* Modern Filters & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 border-1.5 border-[#111111] rounded-xl shadow-[3px_3px_0px_#111111]">
        <div className="flex flex-wrap gap-1.5 p-1 border-1.5 border-[#111111] bg-[#F5F5F5] rounded-lg">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 border-1.5 border-[#111111] rounded-md text-[10px] font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                filter === s
                  ? 'bg-[#111111] text-white shadow-[1.5px_1.5px_0px_#111111]'
                  : 'bg-white text-[#111111] hover:bg-[#FFFFFF]'
              }`}
            >
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#111111]" />
            <input
              type="text"
              placeholder="Search Order #, Name, Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input pl-10 w-full sm:w-[280px] py-1.5 text-xs font-mono"
            />
          </div>
        </form>
      </div>

      {/* Orders Table */}
      <div className="admin-table-container">
        <div className="overflow-x-auto">
          <table className="admin-table [&_th]:px-3 [&_td]:px-3">
            <thead>
              <tr>
                <th>Purchased Garments / Items</th>
                <th>Customer</th>
                <th className="hidden 2xl:table-cell">Quantity</th>
                <th>Total Paid</th>
                <th>Payment</th>
                <th>Fulfillment</th>
                <th>Logistics / AWB</th>
                <th className="hidden min-[1366px]:table-cell">Placed Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw size={20} className="animate-spin text-brand-red" />
                      <span className="font-mono text-xs uppercase tracking-widest">
                        Loading Orders…
                      </span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Package size={28} className="text-muted/50" />
                      <span className="font-bold text-ink text-sm">No orders matching filter</span>
                      <p className="text-xs text-muted max-w-sm">
                        Try clearing search terms or selecting a different status filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const orderNum = o.order_number || o.orderNumber || o.id;
                  const payment = o.payment_status || o.paymentStatus || 'pending';
                  const dateVal = o.created_at || o.createdAt;
                  const addr = o.shipping_address || o.shippingAddress;
                  const custName = addr?.name || o.user?.fullName || 'Customer';
                  const firstItem = o.items?.[0];
                  const rawImg =
                    o.primary_image ||
                    firstItem?.image_url ||
                    firstItem?.imageUrl ||
                    firstItem?.image ||
                    firstItem?.product?.images?.[0]?.url ||
                    firstItem?.product?.images?.[0] ||
                    firstItem?.product?.image_url ||
                    firstItem?.product?.primary_image ||
                    firstItem?.product?.primaryImage ||
                    firstItem?.variant?.image ||
                    firstItem?.variant_snapshot_json?.image ||
                    firstItem?.customization?.previewKey ||
                    firstItem?.customization?.preview_url ||
                    firstItem?.customization?.preview_key ||
                    firstItem?.customization?.design_json?.garment?.frontImageUrl;
                  const itemImg = resolveImageUrl(rawImg);
                  const itemCount = o.items?.length || o.itemCount || 1;
                  const hasCustom = o.items?.some((it) => !!it.customization) || !!firstItem?.customization;
                  const itemTitle = firstItem?.title_snapshot || firstItem?.title || '240 GSM Heavyweight Oversized Tee — Noir';
                  const itemSize = firstItem?.size || firstItem?.variant?.size || firstItem?.variant_snapshot_json?.size || 'L';
                  const itemColor = firstItem?.color || firstItem?.variant?.color || firstItem?.variant_snapshot_json?.color || 'Noir Black';

                  return (
                    <tr key={o.id} className="group">
                      <td>
                        <div className="flex items-center gap-3.5 min-w-[260px] max-w-[340px]">
                          {/* Garment Image Thumbnail */}
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(o)}
                            title={`Inspect Order #${orderNum} — ${itemTitle}`}
                            className="relative flex items-center justify-center w-14 h-14 rounded-lg bg-[#F5F5F5] border-1.5 border-[#111111] hover:border-[#111111] shadow-[2px_2px_0px_#111111] group/thumb overflow-hidden shrink-0 transition-all duration-200 cursor-pointer"
                          >
                            {itemImg ? (
                              <img
                                src={itemImg}
                                alt={itemTitle}
                                className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                  const fallback = (e.target as HTMLElement).nextElementSibling;
                                  if (fallback) (fallback as HTMLElement).style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              className="flex flex-col items-center justify-center text-[#111111]/40 group-hover/thumb:text-[#111111] transition-colors"
                              style={{ display: itemImg ? 'none' : 'flex' }}
                            >
                              <Shirt size={22} />
                            </div>

                            {/* 3D Customizer Badge if bespoke print */}
                            {hasCustom && (
                              <span className="absolute top-0.5 right-0.5 px-1 py-0.2 rounded-[2px] text-[7px] font-mono font-black uppercase bg-[#111111] text-white shadow-xs leading-none">
                                3D
                              </span>
                            )}

                            {/* Multi-item badge */}
                            {itemCount > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded-[2px] text-[8px] font-mono font-black bg-[#111111] text-white shadow-xs leading-none">
                                +{itemCount - 1}
                              </span>
                            )}

                            {/* Hover inspection overlay */}
                            <div className="absolute inset-0 bg-[#111111]/30 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
                              <Eye size={15} className="text-white drop-shadow-md" />
                            </div>
                          </button>

                          {/* Garment Title & Variant Specs */}
                          <div className="space-y-1 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(o)}
                              className="text-left font-sans font-bold text-xs text-[#111111] hover:text-[#111111] transition-colors line-clamp-2 block leading-snug cursor-pointer"
                              title={itemTitle}
                            >
                              {itemTitle}
                            </button>

                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                              <span className="bg-[#111111] text-white px-1.5 py-0.5 rounded-[2px] font-black tracking-wider">
                                {itemSize}
                              </span>
                              <span className="bg-[#F5F5F5] text-[#111111] border border-[#111111]/30 px-1.5 py-0.5 rounded-[2px] font-bold">
                                {itemColor}
                              </span>
                              {hasCustom && (
                                <span className="bg-[#111111]/10 text-[#111111] border border-[#111111]/30 px-1.5 py-0.5 rounded-[2px] font-black uppercase tracking-wider flex items-center gap-0.5">
                                  <Sparkles size={9} /> Custom
                                </span>
                              )}
                            </div>

                            {/* Multi-item note */}
                            {itemCount > 1 && o.items?.[1] && (
                              <p className="text-[10px] text-[#737373] font-mono line-clamp-1 italic">
                                + {o.items[1].title_snapshot || o.items[1].title || 'Garment'} ({o.items[1].size || 'M'})
                              </p>
                            )}

                            <span className="min-[1366px]:hidden block text-[10px] text-muted font-mono whitespace-nowrap">
                              {formatDate(dateVal)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div>
                          <strong className="text-xs font-bold text-ink block">{custName}</strong>
                          {addr?.phone && (
                            <span className="text-[10px] text-muted font-mono">{addr.phone}</span>
                          )}
                        </div>
                      </td>

                      <td className="hidden 2xl:table-cell">
                        <span className="font-mono text-xs font-bold text-ink">
                          {o.items?.length || o.itemCount || 1} pcs
                        </span>
                      </td>

                      <td>
                        <span className="font-mono text-xs font-black text-ink">
                          {formatCurrency(o.total)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            payment === 'captured' || payment === 'paid'
                              ? 'badge-success'
                              : 'badge-neutral'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {payment}
                        </span>
                      </td>

                      <td>
                        <span className={`badge ${STATUS_BADGE[o.status] || 'badge-neutral'}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td>
                        {o.tracking_number ? (
                          <div className="text-xs font-mono">
                            <span className="text-[9px] text-muted block uppercase font-bold tracking-wider">
                              {o.carrier || 'Courier'}
                            </span>
                            <span className="font-bold text-ink tracking-tight whitespace-nowrap">{o.tracking_number}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted italic">Awaiting AWB</span>
                        )}
                      </td>

                      <td className="hidden min-[1366px]:table-cell text-[11px] text-muted whitespace-nowrap font-mono">
                        {formatDate(dateVal)}
                      </td>

                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o, e.target.value)}
                            disabled={updating === o.id}
                            className="admin-select text-xs py-1 px-2.5 w-[142px] rounded-lg"
                          >
                            {STATUSES.filter((s) => s !== 'all').map((s) => (
                              <option key={s} value={s}>
                                {s.replace(/_/g, ' ')}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => handlePrintThermalLabel(o.id)}
                            className="btn-ghost p-1.5 rounded-lg text-muted hover:text-ink hover:bg-beige"
                            title="Print 4×6 Thermal Shipping Label"
                          >
                            <FileText size={15} />
                          </button>
                          <button
                            onClick={() => setSelectedOrder(o)}
                            className="btn-ghost p-1.5 rounded-lg text-muted hover:text-ink hover:bg-beige"
                            title="Inspect Order Details"
                          >
                            <Eye size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Inspector Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2px] max-w-2xl w-full p-6 sm:p-8 shadow-[6px_6px_0px_#111111] border-2 border-[#111111] space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl font-black uppercase tracking-tight text-[#111111] font-mono">
                    #{selectedOrder.order_number || selectedOrder.orderNumber}
                  </h3>
                  <span
                    className={`badge ${
                      STATUS_BADGE[selectedOrder.status] || 'badge-neutral'
                    }`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <span className="text-xs text-[#737373] font-mono mt-0.5 block">
                  Placed on {formatDate(selectedOrder.created_at || selectedOrder.createdAt)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedOrder.status !== 'shipped' && selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                  <button
                    onClick={() => handleShipWithShiprocket(selectedOrder)}
                    disabled={shippingWithShiprocket === selectedOrder.id}
                    className="bg-[#111111] hover:bg-[#111111] text-white py-2 px-3 text-xs gap-1.5 font-mono font-bold flex items-center border border-[#111111] rounded-[2px] transition-colors cursor-pointer"
                    title="1-Click Dispatch & AWB generation via Shiprocket logistics partner"
                  >
                    <Truck size={14} />
                    <span>{shippingWithShiprocket === selectedOrder.id ? 'Dispatching...' : 'Ship with Shiprocket'}</span>
                  </button>
                )}
                <button
                  onClick={() => handlePrintThermalLabel(selectedOrder.id)}
                  className="btn-primary py-2 px-3 text-xs gap-1.5 font-mono"
                  title="Generate 4x6 Thermal Label with pure SVG barcode"
                >
                  <FileText size={14} />
                  <span>Print 4×6 Label</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="btn-outline py-2 px-3 text-xs gap-1.5 hidden sm:flex"
                >
                  <Printer size={14} />
                  <span>Manifest</span>
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-[2px] bg-white border-2 border-[#111111] hover:bg-[#111111] hover:text-white flex items-center justify-center text-[#111111] font-bold transition-colors cursor-pointer shadow-[1.5px_1.5px_0px_#111111]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Tracking Banner if dispatched */}
            {selectedOrder.tracking_number && (
              <div className="p-4 rounded-[2px] bg-[#BFDBFE] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[2px] bg-[#111111] text-white flex items-center justify-center border border-[#111111]">
                    <Truck size={16} />
                  </div>
                  <div>
                    <span className="font-bold text-[#111111]">
                      Dispatched via {selectedOrder.carrier || 'courier'}
                    </span>
                    <span className="text-[11px] text-[#111111]/80 block font-mono">
                      AWB Manifest: {selectedOrder.tracking_number}
                    </span>
                  </div>
                </div>
                <a
                  href={`${STOREFRONT_URL}/track-order?awb=${selectedOrder.tracking_number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono font-black text-[#111111] underline hover:text-[#111111]"
                >
                  Live Track ↗
                </a>
              </div>
            )}

            {/* Items Ordered */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-mono font-black uppercase tracking-wider text-[#737373]">
                Manifest Items ({selectedOrder.items?.length || 1})
              </h4>
              <div className="divide-y-2 divide-[#111111]/20 border-2 border-[#111111] rounded-[2px] p-4 bg-[#FFFFFF] shadow-[2px_2px_0px_#111111]">
                {((selectedOrder.items && selectedOrder.items.length > 0 ? selectedOrder.items : [
                  {
                    id: 'it-1',
                    title_snapshot: 'Bingooo Atelier Heavyweight Garment',
                    title: 'Bingooo Atelier Heavyweight Garment',
                    quantity: 1,
                    total: selectedOrder.total,
                    size: 'Standard',
                    color: 'Black',
                    customization: null,
                  },
                ]) as OrderItem[]).map((it, idx) => {
                  const itImg = resolveImageUrl(
                    it.image_url ||
                      it.imageUrl ||
                      it.image ||
                      (it as any).product?.images?.[0]?.url ||
                      (it as any).product?.images?.[0] ||
                      (it as any).product?.image_url ||
                      (it as any).product?.primary_image ||
                      (it as any).variant?.image ||
                      (it as any).variant_snapshot_json?.image ||
                      it.customization?.previewKey ||
                      it.customization?.preview_url ||
                      (it.customization as any)?.preview_key ||
                      (it.customization as any)?.design_json?.garment?.frontImageUrl
                  );
                  return (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                      <div className="flex items-start sm:items-center gap-3.5">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#F5F5F5] border-2 border-[#111111] overflow-hidden shrink-0 flex items-center justify-center relative shadow-[2px_2px_0px_#111111]">
                          {itImg ? (
                            <img
                              src={itImg}
                              alt={it.title_snapshot || it.title || 'Garment'}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                                const fallback = (e.target as HTMLElement).nextElementSibling;
                                if (fallback) (fallback as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="flex flex-col items-center justify-center text-[#111111]/40"
                            style={{ display: itImg ? 'none' : 'flex' }}
                          >
                            <Shirt size={24} />
                          </div>
                          {it.customization && (
                            <span className="absolute top-0.5 right-0.5 px-1 py-0.2 rounded-[2px] text-[7px] font-mono font-black uppercase bg-[#111111] text-white">
                              3D
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <strong className="font-black text-[#111111] block text-sm font-sans">
                            {it.title_snapshot || it.title || 'Heavyweight Garment'}
                          </strong>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                            <span className="bg-[#111111] text-white px-2 py-0.5 rounded-[2px] font-black">
                              Size: {it.size || 'M'}
                            </span>
                            <span className="bg-[#F5F5F5] text-[#111111] border border-[#111111]/30 px-2 py-0.5 rounded-[2px] font-bold">
                              Color: {it.color || 'Noir'}
                            </span>
                            {it.sku && (
                              <span className="text-[#737373] font-mono text-[10px]">
                                SKU: {it.sku}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-[#737373]">
                            Qty: <strong className="text-[#111111] font-bold">{it.quantity}</strong> × {formatCurrency(it.unit_price || it.total / (it.quantity || 1))}
                          </p>
                          {itImg && (
                            <a
                              href={itImg}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] font-mono font-bold text-[#111111] hover:underline inline-flex items-center gap-1"
                            >
                              Inspect Full Photo ↗
                            </a>
                          )}
                          {it.customization && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#111111] bg-[#111111]/10 px-2 py-0.5 rounded mt-1">
                              <Sparkles size={11} /> 3D Bespoke Graphic Applied
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-left sm:text-right font-mono self-end sm:self-center">
                        <span className="text-[10px] text-muted block uppercase font-bold tracking-wider">Item Subtotal</span>
                        <span className="font-mono font-black text-[#111111] text-sm">
                          {formatCurrency(it.total)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cost Breakdown & Shipping Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Shipping Destination */}
              <div className="p-4 rounded-2xl border border-border/80 bg-[#FAF7F2] space-y-2">
                <span className="text-[10px] font-mono uppercase font-bold text-muted flex items-center gap-1.5">
                  <MapPin size={12} className="text-brand-red" /> Delivery Destination
                </span>
                {selectedOrder.shipping_address || selectedOrder.shippingAddress ? (
                  <div className="leading-relaxed text-ink space-y-0.5">
                    <strong className="block font-bold">
                      {(selectedOrder.shipping_address || selectedOrder.shippingAddress).name}
                    </strong>
                    <span className="font-mono text-muted text-[11px] block">
                      {(selectedOrder.shipping_address || selectedOrder.shippingAddress).phone}
                    </span>
                    <span>{(selectedOrder.shipping_address || selectedOrder.shippingAddress).line1}</span><br />
                    <span>
                      {(selectedOrder.shipping_address || selectedOrder.shippingAddress).city},{' '}
                      {(selectedOrder.shipping_address || selectedOrder.shippingAddress).state} -{' '}
                      {(selectedOrder.shipping_address || selectedOrder.shippingAddress).postalCode}
                    </span>
                  </div>
                ) : (
                  <p className="text-muted italic">No delivery address attached.</p>
                )}
              </div>

              {/* Payment Summary */}
              <div className="p-4 rounded-[2px] border-2 border-[#111111] bg-[#FFFFFF] shadow-[2px_2px_0px_#111111] space-y-2">
                <span className="text-[10px] font-mono uppercase font-black text-[#737373] block">
                  Payment Ledger
                </span>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Method:</span>
                    <span className="font-mono font-bold text-[#111111] uppercase text-[11px]">
                      {selectedOrder.payment_method || selectedOrder.paymentMethod || 'Prepaid Online'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#737373]">Status:</span>
                    <span className="font-mono font-black text-emerald-800 uppercase text-[11px]">
                      {selectedOrder.payment_status || selectedOrder.paymentStatus || 'Captured'}
                    </span>
                  </div>
                  {selectedOrder.coupon_code && (
                    <div className="flex justify-between">
                      <span className="text-[#737373]">Promo / Spin Code:</span>
                      <span className="font-mono font-black text-[#111111] uppercase text-[11px]">
                        {selectedOrder.coupon_code}
                        {Number(selectedOrder.discount || selectedOrder.discount_amount || 0) > 0
                          ? ` (-₹${Number(selectedOrder.discount || selectedOrder.discount_amount)})`
                          : ''}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t-2 border-[#111111]/20 font-bold text-sm text-[#111111]">
                    <span>Total Amount:</span>
                    <span className="font-mono font-black">{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-[#111111]">
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary">
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipping Fulfillment Modal */}
      {shippingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2px] max-w-md w-full p-6 sm:p-7 shadow-[6px_6px_0px_#111111] border-2 border-[#111111] space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3 bg-[#F5F5F5] -mx-6 -mt-6 sm:-mx-7 sm:-mt-7 p-5">
              <div>
                <h3 className="text-base font-black uppercase tracking-wide text-[#111111] flex items-center gap-2 font-mono">
                  <Truck size={18} className="text-[#111111]" />
                  Dispatch Order #{shippingOrder.order_number || shippingOrder.orderNumber}
                </h3>
                <span className="text-xs text-[#737373]">
                  Assign air courier manifest & push live tracking link.
                </span>
              </div>
              <button
                onClick={() => setShippingOrder(null)}
                className="w-7 h-7 rounded-[2px] bg-white border-2 border-[#111111] hover:bg-[#111111] hover:text-white flex items-center justify-center text-[#111111] font-bold cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleConfirmShipping} className="space-y-4">
              <div>
                <label className="admin-label">
                  Logistics Courier Partner *
                </label>
                <select
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  className="admin-select w-full text-xs font-mono"
                >
                  {CARRIERS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="admin-label">
                  Airway Bill (AWB) Tracking Reference *
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="From the courier receipt"
                  className="admin-input w-full font-mono text-xs uppercase tracking-wider font-bold"
                  required
                />
                <span className="text-[10px] text-[#737373] mt-1 block font-mono">
                  The customer receives this tracking number on WhatsApp and by email.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-[#111111]">
                <button
                  type="button"
                  onClick={() => setShippingOrder(null)}
                  className="btn-outline"
                  disabled={shippingSaving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary gap-1.5" disabled={shippingSaving}>
                  <Truck size={14} />
                  <span>{shippingSaving ? 'Dispatching...' : 'Confirm Shipment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
