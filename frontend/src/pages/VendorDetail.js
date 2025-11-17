import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Edit } from 'lucide-react';

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);

  useEffect(() => {
    loadVendor();
  }, [id]);

  const loadVendor = async () => {
    try {
      const response = await axios.get(`/vendors/${id}`);
      setVendor(response.data);
    } catch (error) {
      toast.error('Failed to load vendor');
    }
  };

  if (!vendor) {
    return <Layout><div>Loading...</div></Layout>;
  }

  const fields = [
    { label: 'Vendor Code', value: vendor.vendor_code },
    { label: 'Name', value: vendor.name },
    { label: 'Address', value: vendor.address },
    { label: 'GST', value: vendor.gst },
    { label: 'Currency', value: vendor.currency },
    { label: 'Payment Terms', value: vendor.payment_terms },
    { label: 'Contact Details', value: vendor.contact_details },
    { label: 'Created By', value: vendor.created_by }
  ];

  return (
    <Layout>
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/vendors')}
            className="flex items-center gap-2"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Vendors
          </Button>
          <Button
            onClick={() => navigate(`/vendors/${id}/edit`)}
            className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
            data-testid="edit-button"
          >
            <Edit className="w-4 h-4" />
            Edit Vendor
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Vendor Details</CardTitle>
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
