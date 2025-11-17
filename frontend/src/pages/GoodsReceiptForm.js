import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';

export default function GoodsReceiptForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const prePo = location.state?.po;

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [selectedPo, setSelectedPo] = useState(prePo || null);
  const [formData, setFormData] = useState({
    po_id: prePo?.id || '',
    movement_type: '101',
    items: []
  });

  useEffect(() => {
    loadPurchaseOrders();
  }, []);

  useEffect(() => {
    if (prePo) {
      setSelectedPo(prePo);
      initializeItems(prePo);
    }
  }, [prePo]);

  const loadPurchaseOrders = async () => {
    try {
      const response = await axios.get('/purchase-orders');
      // Only show non-completed POs
      const openPos = response.data.filter(po => po.status !== 'Completed');
      setPurchaseOrders(openPos);
    } catch (error) {
      toast.error('Failed to load purchase orders');
    }
  };

  const handlePoSelect = async (poId) => {
    const po = purchaseOrders.find(p => p.id === poId);
    if (po) {
      setSelectedPo(po);
      setFormData({ ...formData, po_id: poId });
      initializeItems(po);
    }
  };

  const initializeItems = (po) => {
    const items = po.items
      .filter(item => item.received_quantity < item.quantity)
      .map(item => ({
        material_id: item.material_id,
        material_code: item.material_code,
        material_description: item.material_description,
        quantity: item.quantity - item.received_quantity,
        max_quantity: item.quantity - item.received_quantity,
        storage_location: ''
      }));
    setFormData(prev => ({ ...prev, items }));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate storage locations
      const hasEmptyLocation = formData.items.some(item => !item.storage_location);
      if (hasEmptyLocation) {
        toast.error('Please fill in all storage locations');
        return;
      }

      await axios.post('/goods-receipts', formData);
      toast.success('Goods receipt created successfully');
      navigate('/goods-receipts');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create goods receipt');
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/goods-receipts')}
          className="mb-6 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Goods Receipts
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Create Goods Receipt</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="po_id">Purchase Order *</Label>
                  <select
                    id="po_id"
                    data-testid="po-select"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={formData.po_id}
                    onChange={(e) => handlePoSelect(e.target.value)}
                    required
                    disabled={!!prePo}
                  >
                    <option value="">Select purchase order</option>
                    {purchaseOrders.map((po) => (
                      <option key={po.id} value={po.id}>
                        {po.po_number} - {po.vendor_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="movement_type">Movement Type</Label>
                  <Input
                    id="movement_type"
                    data-testid="movement-type-input"
                    value={formData.movement_type}
                    onChange={(e) => setFormData({ ...formData, movement_type: e.target.value })}
                    readOnly
                  />
                </div>
              </div>

              {selectedPo && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">PO Number</p>
                        <p className="font-medium">{selectedPo.po_number}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Vendor</p>
                        <p className="font-medium">{selectedPo.vendor_name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Plant</p>
                        <p className="font-medium">{selectedPo.plant}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Status</p>
                        <p className="font-medium">{selectedPo.status}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {formData.items.length > 0 && (
                <div className="space-y-4">
                  <Label className="text-base">Items to Receive</Label>
                  {formData.items.map((item, index) => (
                    <Card key={index} className="p-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-sm">{item.material_code}</h4>
                            <p className="text-xs text-gray-600">{item.material_description}</p>
                          </div>
                          <p className="text-xs text-gray-600">Max: {item.max_quantity}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Quantity to Receive *</Label>
                            <Input
                              type="number"
                              step="0.01"
                              max={item.max_quantity}
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                              data-testid={`quantity-input-${index}`}
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <Label>Storage Location *</Label>
                            <Input
                              value={item.storage_location}
                              onChange={(e) => updateItem(index, 'storage_location', e.target.value)}
                              placeholder="e.g., 0001"
                              data-testid={`storage-location-input-${index}`}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {formData.items.length === 0 && formData.po_id && (
                <div className="text-center py-8 text-gray-500">
                  All items from this PO have been fully received
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button 
                  type="submit" 
                  className="bg-orange-600 hover:bg-orange-700" 
                  data-testid="submit-button"
                  disabled={formData.items.length === 0}
                >
                  Post Goods Receipt
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/goods-receipts')} data-testid="cancel-button">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
