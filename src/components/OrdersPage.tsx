import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, ProductType, PaymentStatus } from '../types';
import {
  Package,
  Plus,
  Search,
  Download,
  Filter,
  Eye,
  FileText,
  UserPlus,
  Send,
  X,
  CheckCircle,
} from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const {
    orders,
    businesses,
    addOrder,
    updateOrder,
    addOrderNote,
    convertOrderToBusiness,
    addToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newNoteText, setNewNoteText] = useState('');

  // Create Form State
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newProduct, setNewProduct] = useState<ProductType>('Combo Kit');
  const [newQty, setNewQty] = useState(1);
  const [newAmount, setNewAmount] = useState(149);
  const [newShippingAddress, setNewShippingAddress] = useState('');
  const [newPaymentStatus, setNewPaymentStatus] = useState<PaymentStatus>('Success');

  // Client-side filtering
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.businessName.toLowerCase().includes(search.toLowerCase());

    const matchesProduct = productFilter === 'All' || o.product === productFilter;
    const matchesStatus =
      statusFilter === 'All' ||
      o.paymentStatus === statusFilter ||
      o.shippingStatus === statusFilter;

    return matchesSearch && matchesProduct && matchesStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName || !newBusinessName) {
      addToast('Please fill in customer and business name.', 'error');
      return;
    }

    addOrder({
      customerName: newCustomerName,
      businessName: newBusinessName,
      product: newProduct,
      quantity: newQty,
      amount: newAmount,
      paymentStatus: newPaymentStatus,
      shippingAddress: newShippingAddress || '123 Main St, City, State',
    });

    setIsCreateOpen(false);
    setNewCustomerName('');
    setNewBusinessName('');
    setNewShippingAddress('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !newNoteText.trim()) return;
    addOrderNote(selectedOrder.id, newNoteText.trim());
    setNewNoteText('');
    // refresh local state reference
    const updated = orders.find((o) => o.id === selectedOrder.id);
    if (updated) setSelectedOrder(updated);
  };

  const exportCSV = () => {
    const headers = [
      'Order ID',
      'Customer Name',
      'Business Name',
      'Product',
      'Quantity',
      'Amount',
      'Payment Status',
      'Shipping Status',
      'Tracking Number',
      'Date',
    ];

    const rows = filteredOrders.map((o) => [
      o.id,
      `"${o.customerName}"`,
      `"${o.businessName}"`,
      o.product,
      o.quantity,
      o.amount,
      o.paymentStatus,
      o.shippingStatus,
      o.trackingNumber,
      o.date,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `shorly_orders_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Orders exported as CSV file!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] tracking-tight">Orders Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track NFC cards, standees, and combo kits shipment and invoice fulfillment.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-medium text-sm rounded-lg transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-gray-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 bg-[#1A73E8] hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, Customer, Business..."
            className="w-full bg-[#F1F3F4] text-sm pl-9 pr-4 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </div>

          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="bg-[#F1F3F4] text-xs font-medium px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          >
            <option value="All">All Products</option>
            <option value="NFC Card">NFC Card</option>
            <option value="Standee">Standee</option>
            <option value="Combo Kit">Combo Kit</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F1F3F4] text-xs font-medium px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Success">Payment: Success</option>
            <option value="Pending">Payment: Pending</option>
            <option value="Shipped">Shipping: Shipped</option>
            <option value="Delivered">Shipping: Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F1F3F4] border-b border-gray-200 text-gray-600 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer & Business</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Shipping</th>
                <th className="py-3 px-4">Tracking</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-500">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  let payBadge = (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Paid
                    </span>
                  );
                  if (ord.paymentStatus === 'Pending') {
                    payBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Pending
                      </span>
                    );
                  } else if (ord.paymentStatus === 'Cancelled') {
                    payBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600">
                        Cancelled
                      </span>
                    );
                  }

                  let shipBadge = (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      {ord.shippingStatus}
                    </span>
                  );
                  if (ord.shippingStatus === 'Delivered') {
                    shipBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Delivered
                      </span>
                    );
                  } else if (ord.shippingStatus === 'Processing') {
                    shipBadge = (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        Processing
                      </span>
                    );
                  }

                  return (
                    <tr key={ord.id} className="hover:bg-[#F1F3F4]/50 transition">
                      <td className="py-3 px-4 font-bold text-[#1A73E8]">{ord.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#202124]">{ord.businessName}</div>
                        <div className="text-gray-400 text-[11px]">{ord.customerName}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-700">
                        {ord.product} x {ord.quantity}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#202124]">${ord.amount.toFixed(2)}</td>
                      <td className="py-3 px-4">{payBadge}</td>
                      <td className="py-3 px-4">{shipBadge}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-gray-500">
                        {ord.trackingNumber}
                      </td>
                      <td className="py-3 px-4 text-gray-400">{ord.date}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="px-2 py-1 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-medium rounded transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#1A73E8]" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Order Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-[#202124] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#1A73E8]" />
                <span>Create New Order</span>
              </h3>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={newBusinessName}
                  onChange={(e) => setNewBusinessName(e.target.value)}
                  placeholder="e.g. Apex Dental Care"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Customer / Contact Name</label>
                <input
                  type="text"
                  required
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Product Type</label>
                  <select
                    value={newProduct}
                    onChange={(e) => {
                      const p = e.target.value as ProductType;
                      setNewProduct(p);
                      if (p === 'NFC Card') setNewAmount(49);
                      else if (p === 'Standee') setNewAmount(79);
                      else if (p === 'Combo Kit') setNewAmount(149);
                    }}
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  >
                    <option value="NFC Card">NFC Card ($49)</option>
                    <option value="Standee">Standee ($79)</option>
                    <option value="Combo Kit">Combo Kit ($149)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={newQty}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Shipping Address</label>
                <textarea
                  rows={2}
                  value={newShippingAddress}
                  onChange={(e) => setNewShippingAddress(e.target.value)}
                  placeholder="Street address, City, State, Zip"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 bg-[#F1F3F4] text-gray-700 font-semibold rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A73E8] text-white font-semibold rounded-lg hover:bg-blue-700 shadow"
                >
                  Save & Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#202124]">
                  Order #{selectedOrder.id} Details
                </h3>
                <p className="text-xs text-gray-500">Placed on {selectedOrder.date}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content summary */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-[#F1F3F4] p-3.5 rounded-xl">
              <div>
                <span className="text-gray-400 uppercase font-semibold text-[10px]">Business</span>
                <p className="font-bold text-[#202124] text-sm">{selectedOrder.businessName}</p>
                <p className="text-gray-600 mt-0.5">{selectedOrder.customerName}</p>
              </div>

              <div>
                <span className="text-gray-400 uppercase font-semibold text-[10px]">Product & Price</span>
                <p className="font-bold text-[#202124] text-sm">
                  {selectedOrder.product} (x{selectedOrder.quantity})
                </p>
                <p className="text-[#1A73E8] font-bold">${selectedOrder.amount.toFixed(2)} USD</p>
              </div>

              <div>
                <span className="text-gray-400 uppercase font-semibold text-[10px]">Tracking Number</span>
                <p className="font-mono text-gray-800">{selectedOrder.trackingNumber}</p>
              </div>

              <div>
                <span className="text-gray-400 uppercase font-semibold text-[10px]">Shipping Address</span>
                <p className="text-gray-700">{selectedOrder.shippingAddress}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
              <button
                onClick={() => {
                  addToast(`Invoice generated for Order #${selectedOrder.id}`, 'success');
                }}
                className="px-3 py-2 bg-[#F1F3F4] hover:bg-gray-200 text-[#202124] font-semibold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-gray-600" />
                <span>Download Invoice</span>
              </button>

              <button
                onClick={() => {
                  convertOrderToBusiness(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="px-3 py-2 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Convert Order → Business Profile</span>
              </button>
            </div>

            {/* Order Notes Section */}
            <div className="space-y-3 pt-3 border-t">
              <h4 className="text-xs font-bold text-[#202124] uppercase tracking-wider">
                Internal Order Notes
              </h4>

              <div className="space-y-2 max-h-36 overflow-y-auto">
                {selectedOrder.notes.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No notes attached to this order yet.</p>
                ) : (
                  selectedOrder.notes.map((n) => (
                    <div key={n.id} className="p-2.5 bg-gray-50 rounded-lg border text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                        <span>{n.author}</span>
                        <span>{n.createdAt}</span>
                      </div>
                      <p className="text-gray-800">{n.text}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Add a new note..."
                  className="flex-1 bg-[#F1F3F4] text-xs px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-[#202124] text-white rounded-lg text-xs font-semibold hover:bg-black flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
