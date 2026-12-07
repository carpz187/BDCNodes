async function requireLogin() {
  try {
    const response = await fetch('/api/auth/session');
    if (response.ok) return true;
  } catch {
    // The redirect below also lets the user retry if the app is still starting.
  }
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.replace(`/login?next=${encodeURIComponent(next)}`);
  return false;
}

async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  window.location.assign('/login');
}
