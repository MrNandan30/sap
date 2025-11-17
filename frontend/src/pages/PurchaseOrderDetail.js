import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, PackageCheck } from 'lucide-react';

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [po, setPo] = useState(null);

  useEffect(() => {
    loadPurchaseOrder();
  }, [id]);

  const loadPurchaseOrder = async () => {
    try {
      const response = await axios.get(`/purchase-orders/${id}`);
      setPo(response.data);
    } catch (error) {
      toast.error('Failed to load purchase order');
    }
  };

  if (!po) {
    return <Layout><div>Loading...</div></Layout>;
  }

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
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/purchase-orders')}
            className="flex items-center gap-2"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Purchase Orders
          </Button>
          {po.status !== 'Completed' && (
            <Button
              onClick={() => navigate('/goods-receipts/create', { state: { po } })}
              className="bg-orange-600 hover:bg-orange-700 flex items-center gap-2"
              data-testid="create-gr-button"
            >
              <PackageCheck className="w-4 h-4" />
              Create Goods Receipt
            </Button>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Purchase Order Details</CardTitle>
                <span className={`text-sm px-3 py-1 rounded-full ${getStatusColor(po.status)}`} data-testid="po-status">
                  {po.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">PO Number</p>
                  <p className="text-base font-bold text-gray-900" data-testid="po-number">{po.po_number}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Vendor</p>
                  <p className="text-base text-gray-900" data-testid="vendor-name">{po.vendor_name}</p>
                  <p className="text-sm text-gray-600">{po.vendor_code}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Plant</p>
                  <p className="text-base text-gray-900" data-testid="plant">{po.plant}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Total Value</p>
                  <p className="text-base font-bold text-gray-900" data-testid="total-value">${po.total_value.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">Created By</p>
                  <p className="text-base text-gray-900">{po.created_by}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Material Code</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Quantity</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Received</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Price</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Delivery Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {po.items.map((item, index) => (
                      <tr key={index} className="border-b" data-testid={`item-row-${index}`}>
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">{item.material_code}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">{item.material_description}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">{item.quantity}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">
                          <span className={item.received_quantity >= item.quantity ? 'text-green-600 font-medium' : 'text-gray-700'}>
                            {item.received_quantity}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">${item.price}</td>
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">${(item.quantity * item.price).toFixed(2)}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">{item.delivery_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
