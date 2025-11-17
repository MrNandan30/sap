import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const response = await axios.get('/vendors');
      setVendors(response.data);
    } catch (error) {
      toast.error('Failed to load vendors');
    }
  };

  const filteredVendors = vendors.filter(vendor =>
    vendor.vendor_code.toLowerCase().includes(search.toLowerCase()) ||
    vendor.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="vendors-title">Vendor Master</h1>
            <p className="text-gray-600 mt-1">Manage your vendors</p>
          </div>
          <Button
            onClick={() => navigate('/vendors/create')}
            className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
            data-testid="create-vendor-button"
          >
            <Plus className="w-4 h-4" />
            Create Vendor
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search vendors..."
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
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Vendor Code</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">GST</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Currency</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Payment Terms</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVendors.map((vendor) => (
                    <tr key={vendor.id} className="border-b hover:bg-gray-50" data-testid={`vendor-row-${vendor.vendor_code}`}>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{vendor.vendor_code}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{vendor.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{vendor.gst}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{vendor.currency}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{vendor.payment_terms}</td>
                      <td className="py-3 px-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/vendors/${vendor.id}`)}
                          data-testid={`view-vendor-${vendor.vendor_code}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredVendors.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No vendors found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
