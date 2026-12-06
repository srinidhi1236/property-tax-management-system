export const MUNICIPAL_WARDS = [
  'Ward 14 — Indiranagar',
  'Ward 22 — Jayanagar East',
  'Ward 31 — Malleswaram West',
  'Ward 45 — Koramangala Block 4',
  'Ward 58 — Whitefield North',
];

export const PORTAL_NAV_GROUPS = [
  {
    groupLabel: 'Citizen Portal',
    items: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        iconKey: 'dashboard',
        summary:
          'Overview of registered properties, pending tax dues, completed payments, recent activity, and reminders.',
      },
    ],
  },
  {
    groupLabel: 'Property & Tax',
    items: [
      {
        path: '/properties',
        label: 'My Properties',
        iconKey: 'properties',
        summary:
          'Register and manage residential, mixed-use, and commercial property details.',
      },
      {
        path: '/assessment',
        label: 'Tax Assessment',
        iconKey: 'assessment',
        summary:
          'Calculate local property tax estimates using configured municipal zone, type, occupancy, and age rules.',
      },
      {
        path: '/dues',
        label: 'Pending Tax Dues',
        iconKey: 'dues',
        summary:
          'Inspect pending municipal tax balances and due dates across your registered properties.',
      },
      {
        path: '/pay',
        label: 'Payments',
        iconKey: 'pay',
        summary:
          'View payable municipal bills and payment status for registered properties.',
      },
    ],
  },
  {
    groupLabel: 'Records & Account',
    items: [
      {
        path: '/history',
        label: 'Payment History',
        iconKey: 'history',
        summary:
          'Search and filter recorded property tax payments by assessment year and Property ID.',
      },
      {
        path: '/receipts',
        label: 'Digital Receipts',
        iconKey: 'receipts',
        summary:
          'View, print, and download digital receipts for valid recorded payments.',
      },
      {
        path: '/notifications',
        label: 'Notifications',
        iconKey: 'notifications',
        summary:
          'View application notifications generated from your property, estimate, and profile actions.',
      },
      {
        path: '/profile',
        label: 'User Profile',
        iconKey: 'profile',
        summary:
          'View and update your citizen contact details, ward information, and correspondence address.',
      },
    ],
  },
];
