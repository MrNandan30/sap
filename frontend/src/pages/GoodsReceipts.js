import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';

export default function GoodsReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadReceipts();
  }, []);

  const loadReceipts = async () => {
    try {
      const response = await axios.get('/goods-receipts');
      setReceipts(response.data);
    } catch (error) {
      toast.error('Failed to load goods receipts');
    }
  };

  const filteredReceipts = receipts.filter(receipt =>
    receipt.gr_number.toLowerCase().includes(search.toLowerCase()) ||
    receipt.po_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" data-testid="goods-receipts-title">Goods Receipts</h1>
            <p className="text-gray-600 mt-1">Manage goods receipts</p>
          </div>
          <Button
            onClick={() => navigate('/goods-receipts/create')}
            className="bg-orange-600 hover:bg-orange-700 flex items-center gap-2"
            data-testid="create-gr-button"
          >
            <Plus className="w-4 h-4" />
            Create GR
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search goods receipts..."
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
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">GR Number</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PO Number</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Movement Type</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Items Count</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Created By</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map((receipt) => (
                    <tr key={receipt.id} className="border-b hover:bg-gray-50" data-testid={`gr-row-${receipt.gr_number}`}>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">{receipt.gr_number}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{receipt.po_number}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{receipt.movement_type}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{receipt.items.length}</td>
                      <td className="py-3 px-4">
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                          {receipt.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{receipt.created_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredReceipts.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No goods receipts found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
