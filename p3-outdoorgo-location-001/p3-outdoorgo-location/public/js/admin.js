// Fonctions utilitaires pour l'admin — n'altèrent pas le HTML existant, appeler depuis les handlers en place.

async function fetchCatalog() {
  // try API first
  try {
    const res = await fetch('/api/equipment', { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      // ensure data is an array
      if (Array.isArray(data)) return data;
      // fallback to localStorage if payload unexpected
      console.warn('fetchCatalog: API returned unexpected data, using localStorage fallback');
    } else {
      console.warn('fetchCatalog: API not ok, status', res.status);
    }
  } catch (err) {
    console.warn('fetchCatalog: API fetch failed, using localStorage fallback', err.message);
  }

  // fallback: use localStorage 'equipments' (keeps admin usable offline)
  try {
    const local = JSON.parse(localStorage.getItem('equipments') || '[]');
    if (Array.isArray(local)) return local;
  } catch (err) {
    console.error('fetchCatalog: failed to parse localStorage', err.message);
  }

  // final fallback: empty array
  return [];
}

async function createEquipment(data) {
  // try API
  try {
    const res = await fetch('/api/equipment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include'
    });
    if (res.ok) return await res.json();
    console.warn('createEquipment: API responded not ok, falling back to localStorage, status', res.status);
  } catch (err) {
    console.warn('createEquipment: API request failed, falling back to localStorage', err.message);
  }

  // fallback: store in localStorage
  try {
    const list = JSON.parse(localStorage.getItem('equipments') || '[]');
    const item = { id: data.id || Date.now().toString(), ...data };
    list.push(item);
    localStorage.setItem('equipments', JSON.stringify(list));
    return item;
  } catch (err) {
    throw new Error('createEquipment échoué (API et localStorage)');
  }
}

async function updateEquipment(id, data) {
  // try API
  try {
    const res = await fetch('/api/equipment/' + encodeURIComponent(id), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include'
    });
    if (res.ok) return await res.json();
    console.warn('updateEquipment: API responded not ok, falling back to localStorage, status', res.status);
  } catch (err) {
    console.warn('updateEquipment: API request failed, falling back to localStorage', err.message);
  }

  // fallback: update localStorage
  try {
    const list = JSON.parse(localStorage.getItem('equipments') || '[]');
    const idx = list.findIndex(e => (e._id || e.id) === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      localStorage.setItem('equipments', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Équipement introuvable en localStorage');
  } catch (err) {
    throw new Error('updateEquipment échoué (API et localStorage) : ' + err.message);
  }
}

async function deleteEquipment(id) {
  // try API
  try {
    const res = await fetch('/api/equipment/' + encodeURIComponent(id), {
      method: 'DELETE',
      credentials: 'include'
    });
    if (res.ok) {
      try { return await res.json(); } catch { return { success: true }; }
    }
    console.warn('deleteEquipment: API responded not ok, falling back to localStorage, status', res.status);
  } catch (err) {
    console.warn('deleteEquipment: API request failed, falling back to localStorage', err.message);
  }

  // fallback: remove from localStorage
  try {
    let list = JSON.parse(localStorage.getItem('equipments') || '[]');
    list = list.filter(e => (e._id || e.id) !== id);
    localStorage.setItem('equipments', JSON.stringify(list));
    return { success: true };
  } catch (err) {
    throw new Error('deleteEquipment échoué (API et localStorage)');
  }
}

async function fetchReservations() {
  // resilient fetch with localStorage fallback
  try {
    const res = await fetch('/api/reservations', { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
      console.warn('fetchReservations: API returned unexpected payload, using localStorage fallback');
    } else {
      console.warn('fetchReservations: API not ok, status', res.status);
    }
  } catch (err) {
    console.warn('fetchReservations: API fetch failed, using localStorage fallback', err.message);
  }

  try {
    return JSON.parse(localStorage.getItem('reservations') || '[]');
  } catch (err) {
    console.error('fetchReservations: failed to parse localStorage', err.message);
    return [];
  }
}

async function updateReservationStatus(reservationId, status) {
  // try API
  try {
    const res = await fetch('/api/reservations/' + encodeURIComponent(reservationId) + '/status', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
      credentials: 'include'
    });
    if (res.ok) return await res.json();
    console.warn('updateReservationStatus: API responded not ok, falling back to localStorage, status', res.status);
  } catch (err) {
    console.warn('updateReservationStatus: API request failed, falling back to localStorage', err.message);
  }

  // fallback: update in localStorage
  try {
    const list = JSON.parse(localStorage.getItem('reservations') || '[]');
    const idx = list.findIndex(r => (r._id || r.id) === reservationId);
    if (idx !== -1) {
      list[idx].status = status;
      localStorage.setItem('reservations', JSON.stringify(list));
      return list[idx];
    }
    throw new Error('Réservation introuvable en localStorage');
  } catch (err) {
    throw new Error('updateReservationStatus échoué (API et localStorage) : ' + err.message);
  }
}

// Exports pour console/utilisation inline
window.adminAPI = {
  fetchCatalog,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  fetchReservations,
  updateReservationStatus
};
