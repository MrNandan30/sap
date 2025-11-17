import requests
import sys
import json
from datetime import datetime, timedelta

class SAPMMEWMTester:
    def __init__(self, base_url="https://erp-training.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data storage
        self.created_material_id = None
        self.created_vendor_id = None
        self.created_po_id = None
        self.created_gr_id = None

    def log_test(self, name, success, details="", error=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {error}")
        
        self.test_results.append({
            "test_name": name,
            "success": success,
            "details": details,
            "error": error
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json() if response.content else {}
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, response_data
                except:
                    self.log_test(name, True, f"Status: {response.status_code}")
                    return True, {}
            else:
                try:
                    error_data = response.json() if response.content else {}
                    error_msg = error_data.get('detail', f'Status: {response.status_code}')
                except:
                    error_msg = f'Status: {response.status_code}'
                
                self.log_test(name, False, "", error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, "", str(e))
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser_{timestamp}@example.com",
            "password": "TestPass123!",
            "full_name": f"Test User {timestamp}",
            "role": "admin"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_data = response['user']
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        if not self.user_data:
            return False
            
        login_data = {
            "email": self.user_data['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_current_user(self):
        """Test get current user endpoint"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_create_material(self):
        """Test material creation"""
        material_data = {
            "material_type": "ROH",
            "description": "Test Raw Material for Testing",
            "base_uom": "KG",
            "mrp_type": "PD",
            "valuation_class": "3000",
            "standard_price": 25.50,
            "plant": "1000",
            "storage_location": "0001"
        }
        
        success, response = self.run_test(
            "Create Material",
            "POST",
            "materials",
            200,
            data=material_data
        )
        
        if success and 'id' in response:
            self.created_material_id = response['id']
            return True
        return False

    def test_get_materials(self):
        """Test get all materials"""
        success, response = self.run_test(
            "Get All Materials",
            "GET",
            "materials",
            200
        )
        return success and isinstance(response, list)

    def test_get_material_detail(self):
        """Test get material by ID"""
        if not self.created_material_id:
            return False
            
        success, response = self.run_test(
            "Get Material Detail",
            "GET",
            f"materials/{self.created_material_id}",
            200
        )
        return success

    def test_update_material(self):
        """Test material update"""
        if not self.created_material_id:
            return False
            
        update_data = {
            "material_type": "ROH",
            "description": "Updated Test Raw Material",
            "base_uom": "KG",
            "mrp_type": "PD",
            "valuation_class": "3000",
            "standard_price": 30.00,
            "plant": "1000",
            "storage_location": "0001"
        }
        
        success, response = self.run_test(
            "Update Material",
            "PUT",
            f"materials/{self.created_material_id}",
            200,
            data=update_data
        )
        return success

    def test_create_vendor(self):
        """Test vendor creation"""
        vendor_data = {
            "name": "Test Vendor Corp",
            "address": "123 Test Street, Test City, TC 12345",
            "gst": "GST123456789",
            "currency": "USD",
            "payment_terms": "Net 30",
            "contact_details": "test@vendor.com, +1-555-0123"
        }
        
        success, response = self.run_test(
            "Create Vendor",
            "POST",
            "vendors",
            200,
            data=vendor_data
        )
        
        if success and 'id' in response:
            self.created_vendor_id = response['id']
            return True
        return False

    def test_get_vendors(self):
        """Test get all vendors"""
        success, response = self.run_test(
            "Get All Vendors",
            "GET",
            "vendors",
            200
        )
        return success and isinstance(response, list)

    def test_get_vendor_detail(self):
        """Test get vendor by ID"""
        if not self.created_vendor_id:
            return False
            
        success, response = self.run_test(
            "Get Vendor Detail",
            "GET",
            f"vendors/{self.created_vendor_id}",
            200
        )
        return success

    def test_update_vendor(self):
        """Test vendor update"""
        if not self.created_vendor_id:
            return False
            
        update_data = {
            "name": "Updated Test Vendor Corp",
            "address": "456 Updated Street, Test City, TC 12345",
            "gst": "GST123456789",
            "currency": "USD",
            "payment_terms": "Net 45",
            "contact_details": "updated@vendor.com, +1-555-0456"
        }
        
        success, response = self.run_test(
            "Update Vendor",
            "PUT",
            f"vendors/{self.created_vendor_id}",
            200,
            data=update_data
        )
        return success

    def test_create_purchase_order(self):
        """Test purchase order creation with multiple items"""
        if not self.created_vendor_id or not self.created_material_id:
            return False
            
        # Create a second material for multiple items test
        material_data2 = {
            "material_type": "FERT",
            "description": "Test Finished Good",
            "base_uom": "EA",
            "mrp_type": "PD",
            "valuation_class": "3000",
            "standard_price": 100.00,
            "plant": "1000",
            "storage_location": "0001"
        }
        
        success, mat_response = self.run_test(
            "Create Second Material for PO",
            "POST",
            "materials",
            200,
            data=material_data2
        )
        
        if not success:
            return False
            
        second_material_id = mat_response['id']
        
        # Create PO with multiple items
        delivery_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')
        
        po_data = {
            "vendor_id": self.created_vendor_id,
            "plant": "1000",
            "items": [
                {
                    "material_id": self.created_material_id,
                    "material_code": "MAT000001",
                    "material_description": "Test Raw Material for Testing",
                    "quantity": 100.0,
                    "price": 25.50,
                    "delivery_date": delivery_date
                },
                {
                    "material_id": second_material_id,
                    "material_code": "MAT000002", 
                    "material_description": "Test Finished Good",
                    "quantity": 50.0,
                    "price": 100.00,
                    "delivery_date": delivery_date
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Purchase Order",
            "POST",
            "purchase-orders",
            200,
            data=po_data
        )
        
        if success and 'id' in response:
            self.created_po_id = response['id']
            return True
        return False

    def test_get_purchase_orders(self):
        """Test get all purchase orders"""
        success, response = self.run_test(
            "Get All Purchase Orders",
            "GET",
            "purchase-orders",
            200
        )
        return success and isinstance(response, list)

    def test_get_purchase_order_detail(self):
        """Test get purchase order by ID"""
        if not self.created_po_id:
            return False
            
        success, response = self.run_test(
            "Get Purchase Order Detail",
            "GET",
            f"purchase-orders/{self.created_po_id}",
            200
        )
        return success

    def test_create_goods_receipt(self):
        """Test goods receipt creation and inventory update"""
        if not self.created_po_id:
            return False
            
        gr_data = {
            "po_id": self.created_po_id,
            "movement_type": "101",
            "items": [
                {
                    "material_id": self.created_material_id,
                    "material_code": "MAT000001",
                    "material_description": "Test Raw Material for Testing",
                    "quantity": 50.0,
                    "storage_location": "0001"
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Goods Receipt",
            "POST",
            "goods-receipts",
            200,
            data=gr_data
        )
        
        if success and 'id' in response:
            self.created_gr_id = response['id']
            return True
        return False

    def test_get_goods_receipts(self):
        """Test get all goods receipts"""
        success, response = self.run_test(
            "Get All Goods Receipts",
            "GET",
            "goods-receipts",
            200
        )
        return success and isinstance(response, list)

    def test_inventory_update_after_gr(self):
        """Test that material stock was updated after goods receipt"""
        if not self.created_material_id:
            return False
            
        success, response = self.run_test(
            "Check Material Stock After GR",
            "GET",
            f"materials/{self.created_material_id}",
            200
        )
        
        if success and 'stock_quantity' in response:
            stock_qty = response['stock_quantity']
            if stock_qty > 0:
                print(f"   ✅ Stock quantity updated: {stock_qty}")
                return True
            else:
                print(f"   ❌ Stock quantity not updated: {stock_qty}")
                return False
        return False

    def test_po_status_update_after_gr(self):
        """Test that PO status was updated after goods receipt"""
        if not self.created_po_id:
            return False
            
        success, response = self.run_test(
            "Check PO Status After GR",
            "GET",
            f"purchase-orders/{self.created_po_id}",
            200
        )
        
        if success and 'status' in response:
            status = response['status']
            if status in ['Partially Delivered', 'Completed']:
                print(f"   ✅ PO status updated: {status}")
                return True
            else:
                print(f"   ❌ PO status not updated: {status}")
                return False
        return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test(
            "Get Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success:
            required_fields = ['materials_count', 'vendors_count', 'purchase_orders_count', 
                             'goods_receipts_count', 'total_inventory_value']
            for field in required_fields:
                if field not in response:
                    print(f"   ❌ Missing field in dashboard stats: {field}")
                    return False
            print(f"   ✅ Dashboard stats complete: {response}")
            return True
        return False

    def run_all_tests(self):
        """Run comprehensive test suite"""
        print("🚀 Starting SAP MM & EWM Backend API Tests")
        print("=" * 60)
        
        # Authentication Tests
        print("\n📋 AUTHENTICATION TESTS")
        if not self.test_user_registration():
            print("❌ Registration failed - stopping tests")
            return False
            
        if not self.test_user_login():
            print("❌ Login failed - stopping tests") 
            return False
            
        self.test_get_current_user()
        
        # Material Master Tests
        print("\n📦 MATERIAL MASTER TESTS")
        self.test_create_material()
        self.test_get_materials()
        self.test_get_material_detail()
        self.test_update_material()
        
        # Vendor Master Tests
        print("\n🏢 VENDOR MASTER TESTS")
        self.test_create_vendor()
        self.test_get_vendors()
        self.test_get_vendor_detail()
        self.test_update_vendor()
        
        # Purchase Order Tests
        print("\n🛒 PURCHASE ORDER TESTS")
        self.test_create_purchase_order()
        self.test_get_purchase_orders()
        self.test_get_purchase_order_detail()
        
        # Goods Receipt Tests
        print("\n📥 GOODS RECEIPT TESTS")
        self.test_create_goods_receipt()
        self.test_get_goods_receipts()
        
        # Integration Tests
        print("\n🔄 INTEGRATION TESTS")
        self.test_inventory_update_after_gr()
        self.test_po_status_update_after_gr()
        
        # Dashboard Tests
        print("\n📊 DASHBOARD TESTS")
        self.test_dashboard_stats()
        
        # Print Results
        print("\n" + "=" * 60)
        print(f"📊 TEST RESULTS: {self.tests_passed}/{self.tests_run} PASSED")
        
        if self.tests_passed == self.tests_run:
            print("🎉 ALL TESTS PASSED!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} TESTS FAILED")
            print("\nFailed Tests:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  - {result['test_name']}: {result['error']}")
            return False

def main():
    tester = SAPMMEWMTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())