import { useEffect, useState } from 'react';
import { Package, IndianRupee } from 'lucide-react';
import api from '../api/axios';

export default function SalesDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/sales')
      .then(({ data }) => setOrders(data.orders || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.sellerRevenue || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Sales Person Dashboard</h1>
      <p className="mt-1 text-sm text-slate-600">
        Orders containing products that belong to you.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Orders with Your Products</span>
            <Package className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{orders.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Your Total Sales Revenue</span>
            <IndianRupee className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            ₹{Number(totalRevenue).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {loading ? (
          <p className="text-center text-slate-500">Loading sales orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-slate-500">
            No customer orders contain your products yet.
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs text-slate-500">Order ID</p>
                  <p className="font-mono text-sm font-semibold">{order._id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Customer</p>
                  <p className="text-sm font-medium text-slate-800">
                    {order.user?.name} ({order.user?.email})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Your Revenue</p>
                  <p className="text-sm font-bold text-emerald-700">
                    ₹{Number(order.sellerRevenue).toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">
                  {order.orderStatus}
                </span>
              </div>

              <div className="mt-3 divide-y divide-slate-100">
                {(order.sellerItems || []).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 py-2">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
