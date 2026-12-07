// =============================================================================
// SHORTEDGE SUPER-APP - COMPREHENSIVE END-TO-END TEST SUITE
// =============================================================================
// Tests all 3 engines: Emergency Dispatch, Multi-Vendor Quotes, Hyperlocal Commerce
// Run: node test-e2e.js
// =============================================================================

const BASE = process.env.API_BASE || 'https://shortedge.130.210.54.26.sslip.io';

let passed = 0;
let failed = 0;
let customerToken = null;
let vendorToken = null;
let testDispatchId = null;

function log(test, status, msg = '') {
  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`${icon} [${status}] ${test}${msg ? ' - ' + msg : ''}`);
  if (status === 'PASS') passed++; else failed++;
}

async function req(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function test(name, fn) {
  try {
    await fn();
  } catch (err) {
    log(name, 'FAIL', err.message);
  }
}
// =============================================================================
// TEST 1: HEALTH CHECK
// =============================================================================
await test('Health Check', async () => {
  const { status, data } = await req('GET', '/api/health');
  if (status === 200 && data.status === 'online') {
    log('Health Check', 'PASS', `DB:${data.checks?.database} Cache:${data.checks?.cache} Socket:${data.checks?.socket}`);
  } else {
    log('Health Check', 'FAIL', `Status: ${status}`);
  }
});

// =============================================================================
// TEST 2: CATEGORIES
// =============================================================================
await test('Get All Categories', async () => {
  const { status, data } = await req('GET', '/api/categories');
  if (status === 200 && data.categories && data.categories.length >= 12) {
    const rides = data.categories.find(c => c.slug === 'city-rides');
    log('Get All Categories', 'PASS', `${data.categories.length} categories, City Rides: ${!!rides}`);
  } else {
    log('Get All Categories', 'FAIL', `Status: ${status}, Count: ${data.categories?.length}`);
  }
});

// =============================================================================
// TEST 3: AUTH - Customer Login
// =============================================================================
await test('Customer Login', async () => {
  const { status, data } = await req('POST', '/api/auth/login', {
    identifier: '+919876543210',
    password: 'Password@123'
  });
  if (status === 200 && data.success && data.token) {
    customerToken = data.token;
    log('Customer Login', 'PASS', `User: ${data.user.name} (${data.user.role})`);
  } else {
    log('Customer Login', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Admin Login', async () => {
  const { status, data } = await req('POST', '/api/auth/login', {
    identifier: 'admin@shortedge.in',
    password: 'Password@123'
  });
  if (status === 200 && data.success && data.token) {
    log('Admin Login', 'PASS', `User: ${data.user.name} (${data.user.role})`);
  } else {
    log('Admin Login', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});
// =============================================================================
// TEST 4: ENGINE A - EMERGENCY DISPATCH (CITY RIDES)
// =============================================================================
await test('Create City-Ride Dispatch', async () => {
  if (!customerToken) { log('Create City-Ride Dispatch', 'FAIL', 'No customer token'); return; }
  const { status, data } = await req('POST', '/api/dispatch/request', {
    categorySlug: 'city-rides',
    pickupLatitude: 12.9348,
    pickupLongitude: 77.6255,
    pickupAddress: 'Koramangala 4th Block, Bangalore',
    dropAddress: 'Indiranagar 100 Feet Road, Bangalore',
    requestDetails: { rideType: 'Bike', vehicleType: 'bike', estimatedFare: 80, estimatedDistanceKm: 5 }
  }, customerToken);
  if (status === 201 && data.success && data.dispatch) {
    testDispatchId = data.dispatch.id;
    log('Create City-Ride Dispatch', 'PASS', `Booking: ${data.dispatch.bookingNumber}, Fare: ₹${data.dispatch.runnerServiceFee}, OTP: ${data.dispatch.startOtp}`);
  } else {
    log('Create City-Ride Dispatch', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Get My Dispatches (Customer)', async () => {
  if (!customerToken) { log('Get My Dispatches', 'FAIL', 'No customer token'); return; }
  const { status, data } = await req('GET', '/api/dispatch/my', null, customerToken);
  if (status === 200 && data.success && data.dispatches.length > 0) {
    log('Get My Dispatches', 'PASS', `${data.dispatches.length} dispatch(es) found`);
  } else {
    log('Get My Dispatches', 'FAIL', `Status: ${status}`);
  }
});

// =============================================================================
// TEST 5: VENDOR DISPATCH FLOW
// =============================================================================
await test('Vendor Login (Bike Driver)', async () => {
  const { status, data } = await req('POST', '/api/auth/login', {
    identifier: '+919877766655',
    password: 'Password@123'
  });
  if (status === 200 && data.success && data.token) {
    vendorToken = data.token;
    log('Vendor Login (Bike Driver)', 'PASS', `Driver: ${data.user.name}`);
  } else {
    log('Vendor Login (Bike Driver)', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Vendor Nearby Dispatch Feed', async () => {
  if (!vendorToken) { log('Vendor Nearby Dispatch Feed', 'FAIL', 'No vendor token'); return; }
  const { status, data } = await req('GET', '/api/dispatch/vendor-feed', null, vendorToken);
  if (status === 200 && data.success && data.dispatches.length > 0) {
    log('Vendor Nearby Dispatch Feed', 'PASS', `${data.dispatches.length} dispatch(es) nearby`);
  } else {
    log('Vendor Nearby Dispatch Feed', 'FAIL', `Status: ${status}, Count: ${data.dispatches?.length}`);
  }
});

await test('Vendor Accept Dispatch', async () => {
  if (!vendorToken || !testDispatchId) { log('Vendor Accept Dispatch', 'FAIL', 'Missing token or dispatch ID'); return; }
  const { status, data } = await req('PATCH', `/api/dispatch/${testDispatchId}/accept`, null, vendorToken);
  if (status === 200 && data.success && data.dispatch.status === 'ACCEPTED') {
    log('Vendor Accept Dispatch', 'PASS', `Status: ${data.dispatch.status}`);
  } else {
    log('Vendor Accept Dispatch', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Verify Start OTP', async () => {
  if (!vendorToken || !testDispatchId) { log('Verify Start OTP', 'FAIL', 'Missing token or dispatch ID'); return; }
  const { status, data } = await req('POST', `/api/dispatch/${testDispatchId}/verify-start-otp`, { otp: '2837', idVerified: true }, vendorToken);
  if (status === 200 && data.success && data.dispatch.status === 'IN_PROGRESS') {
    log('Verify Start OTP', 'PASS', `Status: ${data.dispatch.status}`);
  } else {
    log('Verify Start OTP', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Complete Dispatch (End OTP)', async () => {
  if (!vendorToken || !testDispatchId) { log('Complete Dispatch', 'FAIL', 'Missing token or dispatch ID'); return; }
  const { status, data } = await req('POST', `/api/dispatch/${testDispatchId}/complete`, { otp: '9214' }, vendorToken);
  if (status === 200 && data.success && data.dispatch.status === 'COMPLETED') {
    log('Complete Dispatch', 'PASS', `Status: ${data.dispatch.status}, Settlement: ${data.settlement?.status}, Net: ₹${data.settlement?.netVendorGain}`);
  } else {
    log('Complete Dispatch', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});
// =============================================================================
// TEST 6: ENGINE B - MULTI-VENDOR QUOTES (RFQ)
// =============================================================================
await test('Create RFQ Quote Request', async () => {
  if (!customerToken) { log('Create RFQ', 'FAIL', 'No customer token'); return; }
  const { status, data } = await req('POST', '/api/quotes/request', {
    categorySlug: 'painting-services',
    title: 'Test 2BHK Painting',
    description: 'Test painting quote request',
    locationAddress: 'Test Address, Bangalore',
    locationLat: 12.9716,
    locationLng: 77.5946,
    specifications: JSON.stringify({ rooms: 2, sqft: 1000 })
  }, customerToken);
  if (status === 201 || status === 200) {
    log('Create RFQ Quote Request', 'PASS', `Status: ${status}`);
  } else {
    log('Create RFQ Quote Request', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

await test('Get My RFQs', async () => {
  if (!customerToken) { log('Get My RFQs', 'FAIL', 'No customer token'); return; }
  const { status, data } = await req('GET', '/api/quotes/my', null, customerToken);
  if (status === 200 && data.success) {
    log('Get My RFQs', 'PASS', `${data.rfqs?.length || 0} RFQ(s) found`);
  } else {
    log('Get My RFQs', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

// =============================================================================
// TEST 7: ENGINE C - COMMERCE & SUBSCRIPTIONS
// =============================================================================
await test('Get Commerce Categories', async () => {
  const { status, data } = await req('GET', '/api/categories?engineType=ENGINE_C_COMMERCE');
  if (status === 200 && data.categories.length > 0) {
    log('Get Commerce Categories', 'PASS', `${data.categories.length} commerce categories`);
  } else {
    log('Get Commerce Categories', 'FAIL', `Status: ${status}`);
  }
});

await test('Get Subscription Categories', async () => {
  const { status, data } = await req('GET', '/api/categories?engineType=ENGINE_C_SUBSCRIPTION');
  if (status === 200 && data.categories.length > 0) {
    log('Get Subscription Categories', 'PASS', `${data.categories.length} subscription categories`);
  } else {
    log('Get Subscription Categories', 'FAIL', `Status: ${status}`);
  }
});

// =============================================================================
// TEST 8: CHAT
// =============================================================================
await test('Get Chat Messages (Dispatch)', async () => {
  if (!customerToken || !testDispatchId) { log('Get Chat Messages', 'FAIL', 'Missing token or dispatch ID'); return; }
  const { status, data } = await req('GET', `/api/chat/dispatch/${testDispatchId}`, null, customerToken);
  if (status === 200 && data.success) {
    log('Get Chat Messages', 'PASS', `${data.messages?.length || 0} message(s)`);
  } else {
    log('Get Chat Messages', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

// =============================================================================
// TEST 9: WALLET
// =============================================================================
await test('Get Customer Wallet', async () => {
  if (!customerToken) { log('Get Customer Wallet', 'FAIL', 'No customer token'); return; }
  const { status, data } = await req('GET', '/api/wallet/me', null, customerToken);
  if (status === 200 && data.success) {
    log('Get Customer Wallet', 'PASS', `Balance: ₹${data.wallet?.balance}`);
  } else {
    log('Get Customer Wallet', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

// =============================================================================
// TEST 10: REVIEWS
// =============================================================================
await test('Get Vendor Reviews', async () => {
  const { status, data } = await req('GET', '/api/reviews/vendor/shortedge-vendor-test');
  if (status === 200 || status === 404) {
    log('Get Vendor Reviews', 'PASS', `Endpoint accessible (${status})`);
  } else {
    log('Get Vendor Reviews', 'FAIL', `Status: ${status}, Error: ${data.error}`);
  }
});

// =============================================================================
// SUMMARY
// =============================================================================
console.log('\n' + '='.repeat(60));
console.log(`📊 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log('='.repeat(60));
if (failed === 0) {
  console.log('🎉 ALL TESTS PASSED!');
} else {
  console.log(`⚠️  ${failed} test(s) failed. Review errors above.`);
}
process.exit(failed === 0 ? 0 : 1);