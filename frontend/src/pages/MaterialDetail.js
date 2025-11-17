import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Edit } from 'lucide-react';

export default function MaterialDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState(null);

  useEffect(() => {
    loadMaterial();
  }, [id]);

  const loadMaterial = async () => {
    try {
      const response = await axios.get(`/materials/${id}`);
      setMaterial(response.data);
    } catch (error) {
      toast.error('Failed to load material');
    }
  };

  if (!material) {
    return <Layout><div>Loading...</div></Layout>;
  }

  const fields = [
    { label: 'Material Code', value: material.material_code },
    { label: 'Material Type', value: material.material_type },
    { label: 'Description', value: material.description },
    { label: 'Base UOM', value: material.base_uom },
    { label: 'MRP Type', value: material.mrp_type || '-' },
    { label: 'Valuation Class', value: material.valuation_class || '-' },
    { label: 'Standard Price', value: `$${material.standard_price}` },
    { label: 'Plant', value: material.plant },
    { label: 'Storage Location', value: material.storage_location },
    { label: 'Stock Quantity', value: material.stock_quantity },
    { label: 'Created By', value: material.created_by }
  ];

  return (
    <Layout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/materials')}
            className="flex items-center gap-2"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Materials
          </Button>
          <Button
            onClick={() => navigate(`/materials/${id}/edit`)}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
            data-testid="edit-button"
          >
            <Edit className="w-4 h-4" />
            Edit Material
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Material Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fields.map((field) => (
                <div key={field.label} className="space-y-1">
                  <p className="text-sm font-medium text-gray-600">{field.label}</p>
                  <p className="text-base text-gray-900" data-testid={`field-${field.label.toLowerCase().replace(/\s+/g, '-')}`}>{field.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
