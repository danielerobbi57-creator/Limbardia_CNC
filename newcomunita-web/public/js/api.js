export const apiFetch = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (res.status === 401) {
    if (window.auth && typeof window.auth.handleUnauthorized === "function") {
      window.auth.handleUnauthorized();
    }
    throw new Error("Sessione scaduta. Effettua di nuovo il login.");
  }
  if (res.status === 403) {
    throw new Error("Accesso negato.");
  }
  return res;
};
