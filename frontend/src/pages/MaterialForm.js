import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';

export default function MaterialForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    material_type: '',
    description: '',
    base_uom: '',
    mrp_type: '',
    valuation_class: '',
    standard_price: '',
    plant: '',
    storage_location: ''
  });

  useEffect(() => {
    if (isEdit) {
      loadMaterial();
    }
  }, [id]);

  const loadMaterial = async () => {
    try {
      const response = await axios.get(`/materials/${id}`);
      setFormData(response.data);
    } catch (error) {
      toast.error('Failed to load material');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await axios.put(`/materials/${id}`, formData);
        toast.success('Material updated successfully');
      } else {
        await axios.post('/materials', formData);
        toast.success('Material created successfully');
      }
      navigate('/materials');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save material');
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/materials')}
          className="mb-6 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Materials
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Material' : 'Create Material'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="material_type">Material Type *</Label>
                  <Input
                    id="material_type"
                    data-testid="material-type-input"
                    value={formData.material_type}
                    onChange={(e) => setFormData({ ...formData, material_type: e.target.value })}
                    placeholder="e.g., ROH, FERT, HALB"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="base_uom">Base Unit of Measure *</Label>
                  <Input
                    id="base_uom"
                    data-testid="base-uom-input"
                    value={formData.base_uom}
                    onChange={(e) => setFormData({ ...formData, base_uom: e.target.value })}
                    placeholder="e.g., EA, KG, L"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Input
                  id="description"
                  data-testid="description-input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Material description"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mrp_type">MRP Type</Label>
                  <Input
                    id="mrp_type"
                    data-testid="mrp-type-input"
                    value={formData.mrp_type}
                    onChange={(e) => setFormData({ ...formData, mrp_type: e.target.value })}
                    placeholder="e.g., PD, VB"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valuation_class">Valuation Class</Label>
                  <Input
                    id="valuation_class"
                    data-testid="valuation-class-input"
                    value={formData.valuation_class}
                    onChange={(e) => setFormData({ ...formData, valuation_class: e.target.value })}
                    placeholder="e.g., 3000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="standard_price">Standard Price *</Label>
                <Input
                  id="standard_price"
                  type="number"
                  step="0.01"
                  data-testid="standard-price-input"
                  value={formData.standard_price}
                  onChange={(e) => setFormData({ ...formData, standard_price: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                <div className="space-y-2">
                  <Label htmlFor="storage_location">Storage Location *</Label>
                  <Input
                    id="storage_location"
                    data-testid="storage-location-input"
                    value={formData.storage_location}
                    onChange={(e) => setFormData({ ...formData, storage_location: e.target.value })}
                    placeholder="e.g., 0001"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="submit-button">
                  {isEdit ? 'Update Material' : 'Create Material'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/materials')} data-testid="cancel-button">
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
