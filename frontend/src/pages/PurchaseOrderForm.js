import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

export default function PurchaseOrderForm() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [formData, setFormData] = useState({
    vendor_id: '',
    plant: '',
    items: [{
      material_id: '',
      material_code: '',
      material_description: '',
      quantity: '',
      price: '',
      delivery_date: ''
    }]
  });

  useEffect(() => {
    loadVendors();
    loadMaterials();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await axios.get('/vendors');
      setVendors(response.data);
    } catch (error) {
      toast.error('Failed to load vendors');
    }
  };

  const loadMaterials = async () => {
    try {
      const response = await axios.get('/materials');
      setMaterials(response.data);
    } catch (error) {
      toast.error('Failed to load materials');
    }
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, {
        material_id: '',
        material_code: '',
        material_description: '',
        quantity: '',
        price: '',
        delivery_date: ''
      }]
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;

    // Auto-fill material details when material is selected
    if (field === 'material_id') {
      const material = materials.find(m => m.id === value);
      if (material) {
        newItems[index].material_code = material.material_code;
        newItems[index].material_description = material.description;
        newItems[index].price = material.standard_price;
      }
    }

    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/purchase-orders', formData);
      toast.success('Purchase order created successfully');
      navigate('/purchase-orders');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create purchase order');
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/purchase-orders')}
          className="mb-6 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Purchase Orders
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Create Purchase Order</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vendor_id">Vendor *</Label>
                  <select
                    id="vendor_id"
                    data-testid="vendor-select"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={formData.vendor_id}
                    onChange={(e) => setFormData({ ...formData, vendor_id: e.target.value })}
                    required
                  >
                    <option value="">Select vendor</option>
                    {vendors.map((vendor) => (
                      <option key={vendor.id} value={vendor.id}>
                        {vendor.vendor_code} - {vendor.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plant">Plant *</Label>
                  <Input
                    id="plant"
                    data-testid="plant-input"
                    value={formData.plant}
                    onChange={(e) => setFormData({ ...formData, plant: e.target.value })}
                    placeholder="e.g., 1000"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Items *</Label>
                  <Button
                    type="button"
                    onClick={addItem}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid="add-item-button"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </Button>
                </div>

                {formData.items.map((item, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">Item {index + 1}</h4>
                        {formData.items.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeItem(index)}
                            variant="ghost"
                            size="sm"
                            data-testid={`remove-item-${index}`}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Material *</Label>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={item.material_id}
                            onChange={(e) => updateItem(index, 'material_id', e.target.value)}
                            data-testid={`material-select-${index}`}
                            required
                          >
                            <option value="">Select material</option>
                            {materials.map((material) => (
                              <option key={material.id} value={material.id}>
                                {material.material_code} - {material.description}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <Label>Quantity *</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                            data-testid={`quantity-input-${index}`}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Price *</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => updateItem(index, 'price', e.target.value)}
                            data-testid={`price-input-${index}`}
                            required
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2 lg:col-span-3">
                          <Label>Delivery Date *</Label>
                          <Input
                            type="date"
                            value={item.delivery_date}
                            onChange={(e) => updateItem(index, 'delivery_date', e.target.value)}
                            data-testid={`delivery-date-input-${index}`}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="bg-purple-600 hover:bg-purple-700" data-testid="submit-button">
                  Create Purchase Order
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/purchase-orders')} data-testid="cancel-button">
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
