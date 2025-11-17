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

export default function VendorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    gst: '',
    currency: 'USD',
    payment_terms: '',
    contact_details: ''
  });

  useEffect(() => {
    if (isEdit) {
      loadVendor();
    }
  }, [id]);

  const loadVendor = async () => {
    try {
      const response = await axios.get(`/vendors/${id}`);
      setFormData(response.data);
    } catch (error) {
      toast.error('Failed to load vendor');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await axios.put(`/vendors/${id}`, formData);
        toast.success('Vendor updated successfully');
      } else {
        await axios.post('/vendors', formData);
        toast.success('Vendor created successfully');
      }
      navigate('/vendors');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save vendor');
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/vendors')}
          className="mb-6 flex items-center gap-2"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Vendors
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Vendor' : 'Create Vendor'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Vendor Name *</Label>
                <Input
                  id="name"
                  data-testid="name-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Vendor name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  data-testid="address-input"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gst">GST Number *</Label>
                  <Input
                    id="gst"
                    data-testid="gst-input"
                    value={formData.gst}
                    onChange={(e) => setFormData({ ...formData, gst: e.target.value })}
                    placeholder="GST number"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency *</Label>
                  <Input
                    id="currency"
                    data-testid="currency-input"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    placeholder="USD"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_terms">Payment Terms *</Label>
                <Input
                  id="payment_terms"
                  data-testid="payment-terms-input"
                  value={formData.payment_terms}
                  onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                  placeholder="e.g., Net 30, Net 60"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact_details">Contact Details *</Label>
                <Input
                  id="contact_details"
                  data-testid="contact-details-input"
                  value={formData.contact_details}
                  onChange={(e) => setFormData({ ...formData, contact_details: e.target.value })}
                  placeholder="Phone and email"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="bg-green-600 hover:bg-green-700" data-testid="submit-button">
                  {isEdit ? 'Update Vendor' : 'Create Vendor'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/vendors')} data-testid="cancel-button">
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
