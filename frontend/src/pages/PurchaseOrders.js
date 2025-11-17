import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await axios.get('/purchase-orders');
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load purchase orders');
    }
  };

  const filteredOrders = orders.filter(order =>
    order.po_number.toLowerCase().includes(search.toLowerCase()) ||
    order.vendor_name.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Created': return 'bg-blue-100 text-blue-800';
      case 'Sent': return 'bg-yellow-100 text-yellow-800';
      case 'Partially Delivered': return 'bg-orange-100 text-orange-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="purchase-orders-title">Purchase Orders</h1>
            <p className="text-gray-600 mt-1">Manage purchase orders</p>
          </div>
          <Button
            onClick={() => navigate('/purchase-orders/create')}
            className="bg-purple-600 hover:bg-purple-700 flex items-center gap-2"
            data-testid="create-po-button"
          >
            <Plus className="w-4 h-4" />
            Create PO
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search purchase orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1"
                data-testid="search-input"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PO Number</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Vendor</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Plant</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total Value</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50" data-testid={`po-row-${order.po_number}`}>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{order.po_number}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.vendor_name}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{order.plant}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">${order.total_value.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/purchase-orders/${order.id}`)}
                          data-testid={`view-po-${order.po_number}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredOrders.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No purchase orders found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
