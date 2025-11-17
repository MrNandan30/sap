import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await axios.get('/materials');
      setMaterials(response.data);
    } catch (error) {
      toast.error('Failed to load materials');
    }
  };

  const filteredMaterials = materials.filter(mat =>
    mat.material_code.toLowerCase().includes(search.toLowerCase()) ||
    mat.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="materials-title">Material Master</h1>
            <p className="text-gray-600 mt-1">Manage your materials</p>
          </div>
          <Button
            onClick={() => navigate('/materials/create')}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
            data-testid="create-material-button"
          >
            <Plus className="w-4 h-4" />
            Create Material
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search materials..."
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
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Material Code</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Description</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Base UOM</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Price</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Stock</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Plant</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMaterials.map((material) => (
                    <tr key={material.id} className="border-b hover:bg-gray-50" data-testid={`material-row-${material.material_code}`}>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{material.material_code}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{material.description}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{material.material_type}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{material.base_uom}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">${material.standard_price}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{material.stock_quantity}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{material.plant}</td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/materials/${material.id}`)}
                          data-testid={`view-material-${material.material_code}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredMaterials.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No materials found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
