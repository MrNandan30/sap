import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Users, ShoppingCart, PackageCheck, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await axios.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const tiles = [
    {
      title: 'Material Master',
      description: 'Manage materials',
      icon: Package,
      color: 'bg-blue-600',
      count: stats?.materials_count || 0,
      path: '/materials'
    },
    {
      title: 'Vendor Master',
      description: 'Manage vendors',
      icon: Users,
      color: 'bg-green-600',
      count: stats?.vendors_count || 0,
      path: '/vendors'
    },
    {
      title: 'Purchase Orders',
      description: 'Create and track POs',
      icon: ShoppingCart,
      color: 'bg-purple-600',
      count: stats?.purchase_orders_count || 0,
      path: '/purchase-orders'
    },
    {
      title: 'Goods Receipt',
      description: 'Post goods receipts',
      icon: PackageCheck,
      color: 'bg-orange-600',
      count: stats?.goods_receipts_count || 0,
      path: '/goods-receipts'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" data-testid="dashboard-title">Dashboard</h1>
          <p className="text-gray-600 mt-1">SAP MM & EWM Simulation</p>
        </div>

        {/* Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tiles.map((tile) => (
            <Card
              key={tile.title}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => navigate(tile.path)}
              data-testid={`tile-${tile.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600">{tile.description}</p>
                    <h3 className="text-xl font-bold text-gray-900 mt-1">{tile.title}</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-4">{tile.count}</p>
                  </div>
                  <div className={`${tile.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <tile.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Total Inventory Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-gray-900" data-testid="inventory-value">
                ${stats?.total_inventory_value?.toLocaleString() || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.recent_pos?.slice(0, 3).map((po) => (
                  <div key={po.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{po.po_number}</p>
                      <p className="text-xs text-gray-600">{po.vendor_name}</p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">{po.status}</span>
                  </div>
                ))}
                {(!stats?.recent_pos || stats.recent_pos.length === 0) && (
                  <p className="text-sm text-gray-500">No recent activities</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
