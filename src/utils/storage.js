const STORAGE_KEYS = {
  USERS: 'ptms_users_v2',
  SESSION: 'ptms_active_citizen_v2',
  NOTIFICATIONS: 'ptms_notifications_v2',
  PROPERTIES: 'ptms_properties_v2',
  PAYMENTS: 'ptms_payments_v2',
  ACTIVITY: 'ptms_activity_v2',
};

const LEGACY_DEMO_KEYS = [
  'ptms_demo_users_v1',
  'ptms_active_citizen_v1',
  'ptms_notifications_v1',
  'ptms_properties_v1',
  'ptms_payments_v1',
  'ptms_activity_v1',
];

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function initializePortalStorage() {
  try {
    for (const legacyKey of LEGACY_DEMO_KEYS) {
      window.localStorage.removeItem(legacyKey);
    }
  } catch {
    // Ignore storage removal errors
  }

  const existingUsers = readJson(STORAGE_KEYS.USERS, null);
  if (!Array.isArray(existingUsers)) {
    writeJson(STORAGE_KEYS.USERS, []);
  }

  const existingNotifications = readJson(STORAGE_KEYS.NOTIFICATIONS, null);
  if (!Array.isArray(existingNotifications)) {
    writeJson(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  const existingProperties = readJson(STORAGE_KEYS.PROPERTIES, null);
  if (!Array.isArray(existingProperties)) {
    writeJson(STORAGE_KEYS.PROPERTIES, []);
  }

  const existingPayments = readJson(STORAGE_KEYS.PAYMENTS, null);
  if (!Array.isArray(existingPayments)) {
    writeJson(STORAGE_KEYS.PAYMENTS, []);
  }

  const existingActivity = readJson(STORAGE_KEYS.ACTIVITY, null);
  if (!Array.isArray(existingActivity)) {
    writeJson(STORAGE_KEYS.ACTIVITY, []);
  }
}

export function getRegisteredUsers() {
  initializePortalStorage();
  return readJson(STORAGE_KEYS.USERS, []);
}

export function authenticateCitizen(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const users = getRegisteredUsers();

  if (users.length === 0) {
    return {
      ok: false,
      error:
        'No registered citizen accounts found. Please register a new account first.',
    };
  }

  const matchedUser = users.find(
    (user) =>
      user.email.toLowerCase() === normalizedEmail &&
      user.password === password
  );

  if (!matchedUser) {
    return { ok: false, error: 'Invalid email address or password.' };
  }

  const { password: _removed, ...safeUser } = matchedUser;
  writeJson(STORAGE_KEYS.SESSION, safeUser);
  return { ok: true, user: safeUser };
}

export function registerCitizenUser(formValues) {
  const users = getRegisteredUsers();
  const normalizedEmail = formValues.email.trim().toLowerCase();

  const duplicate = users.some(
    (user) => user.email.toLowerCase() === normalizedEmail
  );

  if (duplicate) {
    return {
      ok: false,
      error: 'An account with this email address is already registered.',
    };
  }

  const randomCode = String(Math.floor(10000 + Math.random() * 89999));
  const newUser = {
    id: `cit-${randomCode}-${Date.now().toString(36)}`,
    citizenId: `MC-${new Date().getFullYear()}-${randomCode}`,
    fullName: formValues.fullName.trim(),
    email: normalizedEmail,
    password: formValues.password,
    phone: String(formValues.phone).replace(/\D/g, ''),
    ward: formValues.ward,
    address: formValues.address.trim(),
    registeredAt: new Date().toISOString().slice(0, 10),
  };

  writeJson(STORAGE_KEYS.USERS, [...users, newUser]);

  const { password: _removed, ...safeUser } = newUser;
  writeJson(STORAGE_KEYS.SESSION, safeUser);
  return { ok: true, user: safeUser };
}

export function getCurrentUser() {
  return readJson(STORAGE_KEYS.SESSION, null);
}

export function logoutCitizen() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // Ignore storage removal errors
  }
}

export function getNotifications(userId) {
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  if (!userId) return [];
  return all.filter((item) => item.userId === userId);
}

export function addNotification(
  userId,
  { title, description, type = 'info', category = 'Account Update', propertyId = null }
) {
  if (!userId) return [];
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  const entry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title,
    description,
    date: formatTodayLabel(),
    type,
    category,
    propertyId,
    read: false,
  };
  const updatedAll = [entry, ...all];
  writeJson(STORAGE_KEYS.NOTIFICATIONS, updatedAll);
  return updatedAll.filter((item) => item.userId === userId);
}

export function markNotificationRead(userId, notificationId) {
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  const updatedAll = all.map((item) =>
    item.userId === userId && item.id === notificationId
      ? { ...item, read: true }
      : item
  );
  writeJson(STORAGE_KEYS.NOTIFICATIONS, updatedAll);
  return updatedAll.filter((item) => item.userId === userId);
}

export function markAllNotificationsRead(userId) {
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  const updatedAll = all.map((item) =>
    item.userId === userId ? { ...item, read: true } : item
  );
  writeJson(STORAGE_KEYS.NOTIFICATIONS, updatedAll);
  return updatedAll.filter((item) => item.userId === userId);
}

export function toggleNotificationRead(userId, notificationId) {
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  const updatedAll = all.map((item) =>
    item.userId === userId && item.id === notificationId
      ? { ...item, read: !item.read }
      : item
  );
  writeJson(STORAGE_KEYS.NOTIFICATIONS, updatedAll);
  return updatedAll.filter((item) => item.userId === userId);
}

export function dismissNotification(userId, notificationId) {
  const all = readJson(STORAGE_KEYS.NOTIFICATIONS, []);
  const updatedAll = all.filter(
    (item) => !(item.userId === userId && item.id === notificationId)
  );
  writeJson(STORAGE_KEYS.NOTIFICATIONS, updatedAll);
  return updatedAll.filter((item) => item.userId === userId);
}

export function updateCitizenProfile(userId, updates) {
  const users = getRegisteredUsers();
  const normalizedEmail = String(updates.email || '').trim().toLowerCase();

  const emailConflict = users.some(
    (user) =>
      user.id !== userId && user.email.toLowerCase() === normalizedEmail
  );

  if (emailConflict) {
    return {
      ok: false,
      error: 'Another citizen account already uses this email address.',
    };
  }

  let updatedSafeUser = null;
  const nextUsers = users.map((user) => {
    if (user.id !== userId) return user;
    const merged = {
      ...user,
      fullName: updates.fullName.trim(),
      email: normalizedEmail,
      phone: String(updates.phone).replace(/\D/g, ''),
      ward: updates.ward,
      address: updates.address.trim(),
    };
    const { password: _removed, ...safeUser } = merged;
    updatedSafeUser = safeUser;
    return merged;
  });

  if (!updatedSafeUser) {
    return { ok: false, error: 'Active citizen account could not be found.' };
  }

  writeJson(STORAGE_KEYS.USERS, nextUsers);
  writeJson(STORAGE_KEYS.SESSION, updatedSafeUser);

  appendActivityEntry(userId, {
    title: 'Citizen Profile Updated',
    detail: `Contact details saved for ${updatedSafeUser.fullName} (${updatedSafeUser.ward}).`,
    category: 'Account',
  });

  addNotification(userId, {
    title: 'Citizen Profile Updated',
    description: `Your profile details and correspondence ward (${updatedSafeUser.ward}) were saved.`,
    type: 'success',
    category: 'Account Update',
  });

  return { ok: true, user: updatedSafeUser };
}

export function getProperties(userId) {
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.PROPERTIES, []);
  if (!userId) return [];
  return all.filter((item) => item.userId === userId);
}

export function getPropertyById(userId, propertyId) {
  const properties = getProperties(userId);
  return (
    properties.find(
      (item) => item.propertyId === propertyId || item.id === propertyId
    ) || null
  );
}

export function addProperty(userId, formValues) {
  if (!userId) {
    return { ok: false, error: 'Active citizen session is required.' };
  }

  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.PROPERTIES, []);
  const normalizedPid = formValues.propertyId.trim().toUpperCase();

  const duplicate = all.some(
    (item) =>
      item.userId === userId &&
      item.propertyId.toUpperCase() === normalizedPid
  );

  if (duplicate) {
    return {
      ok: false,
      error: `Property ID "${normalizedPid}" is already registered in your portfolio.`,
    };
  }

  const newProperty = {
    id: `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    propertyId: normalizedPid,
    propertyName: formValues.propertyName.trim(),
    ownerName: null,
    address: formValues.address.trim(),
    ward: formValues.ward,
    zone: formValues.zone,
    propertyType: formValues.propertyType,
    occupancy: formValues.occupancy,
    builtUpAreaSqFt: Number(formValues.builtUpAreaSqFt),
    plotAreaSqFt: Number(formValues.plotAreaSqFt),
    floors: Number(formValues.floors),
    buildingAgeYears: Number(formValues.buildingAgeYears),
    assessmentYear: 'FY 2026–27',
    lastAssessedDate: null,
    dueDate: null,
    annualTax: 0,
    estimatedAnnualTax: null,
    isEstimate: false,
    amountPaid: 0,
    pendingDues: 0,
    taxStatus: 'Not Assessed',
    earlyRebateEligible: false,
    createdAt: formatTodayLabel(),
  };

  const nextAll = [newProperty, ...all];
  writeJson(STORAGE_KEYS.PROPERTIES, nextAll);

  appendActivityEntry(userId, {
    title: 'Property Registered',
    detail: `Added ${newProperty.propertyName} (${newProperty.propertyId}) in ${newProperty.ward}.`,
    category: 'Property',
  });

  addNotification(userId, {
    title: `Property Added — ${newProperty.propertyId}`,
    description: `${newProperty.propertyName} (${newProperty.propertyType}) has been added to your property portfolio.`,
    type: 'info',
    category: 'Property Registry',
    propertyId: newProperty.propertyId,
  });

  return {
    ok: true,
    property: newProperty,
    properties: nextAll.filter((item) => item.userId === userId),
  };
}

export function removeProperty(userId, propertyId) {
  const all = readJson(STORAGE_KEYS.PROPERTIES, []);
  const target = all.find(
    (item) => item.userId === userId && item.propertyId === propertyId
  );
  const nextAll = all.filter(
    (item) => !(item.userId === userId && item.propertyId === propertyId)
  );
  writeJson(STORAGE_KEYS.PROPERTIES, nextAll);

  if (target) {
    appendActivityEntry(userId, {
      title: 'Property Removed',
      detail: `Removed ${target.propertyName} (${target.propertyId}) from your portfolio.`,
      category: 'Property',
    });
  }

  return nextAll.filter((item) => item.userId === userId);
}

export function savePropertyEstimate(userId, propertyId, updatedFields) {
  const all = readJson(STORAGE_KEYS.PROPERTIES, []);
  const todayLabel = formatTodayLabel();

  let updatedProperty = null;
  const nextAll = all.map((prop) => {
    if (
      prop.userId !== userId ||
      (prop.propertyId !== propertyId && prop.id !== propertyId)
    ) {
      return prop;
    }

    updatedProperty = {
      ...prop,
      ...updatedFields,
      estimatedAnnualTax: updatedFields.estimatedAnnualTax,
      isEstimate: true,
      taxStatus: 'Estimate Saved',
      lastAssessedDate: todayLabel,
    };
    return updatedProperty;
  });

  writeJson(STORAGE_KEYS.PROPERTIES, nextAll);

  if (updatedProperty) {
    const formattedAmount = Number(
      updatedProperty.estimatedAnnualTax || 0
    ).toLocaleString('en-IN');

    appendActivityEntry(userId, {
      title: 'Local Tax Estimate Saved',
      detail: `${updatedProperty.propertyId} local estimate calculated at ₹${formattedAmount} (not an official assessment).`,
      category: 'Assessment',
    });

    addNotification(userId, {
      title: `Local Tax Estimate Saved — ${updatedProperty.propertyId}`,
      description: `Calculated local estimate of ₹${formattedAmount} for ${updatedProperty.propertyName}. This is an estimate, not an official municipal bill.`,
      type: 'info',
      category: 'Tax Estimate',
      propertyId: updatedProperty.propertyId,
    });
  }

  return nextAll.filter((item) => item.userId === userId);
}

export function getPayments(userId) {
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.PAYMENTS, []);
  if (!userId) return [];
  return all.filter((item) => item.userId === userId);
}

export function getPaymentByReceiptNumber(userId, receiptNumber) {
  if (!userId || !receiptNumber) return null;
  const payments = getPayments(userId);
  return (
    payments.find((item) => item.receiptNumber === receiptNumber) || null
  );
}

export function getActivityLog(userId) {
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.ACTIVITY, []);
  if (!userId) return [];
  return all.filter((item) => item.userId === userId);
}

export function appendActivityEntry(
  userId,
  { title, detail, category = 'Portal' }
) {
  if (!userId) return [];
  initializePortalStorage();
  const all = readJson(STORAGE_KEYS.ACTIVITY, []);
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    title,
    detail,
    date: formatTodayLabel(),
    category,
  };
  const nextAll = [entry, ...all];
  writeJson(STORAGE_KEYS.ACTIVITY, nextAll);
  return nextAll.filter((item) => item.userId === userId).slice(0, 12);
}
