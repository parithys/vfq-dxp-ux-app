// First run only: the file opens already signed in as Retail Sales (Fatima Al-Kuwari, VFQ12341), the role that starts a New Postpaid Activation, with the same session the sign-in page writes. Signing out,
// switching role from the profile menu and everything after it is the application's own; signing out returns to its sign-in page (VFQ12341 .. VFQ12366, password Vodafone@123).
import agents from '../../public/mock-data/users-agents.json';

const DONE = 'standalone-mobile-postpaid-activation-seeded';
try {
  if (!localStorage.getItem(DONE)) {
    const a = (agents as { userId: string; firstName: string; lastName: string; jobTitle: string; team: string }[]).find((x) => x.userId === 'USR-1101');
    if (a) {
      localStorage.setItem('vfq-auth-store', JSON.stringify({ state: { isAuthenticated: true, staffId: 'VFQ12341', profile: { userId: a.userId, name: `${a.firstName} ${a.lastName}`, jobTitle: a.jobTitle, team: a.team } }, version: 2 }));
      localStorage.setItem('vfq-persona-store', JSON.stringify({ state: { activePersonaId: 'ROLE-01' }, version: 2 }));
    }
    localStorage.setItem(DONE, '1');
  }
} catch {
  /* storage blocked: the file opens on the sign-in page */
}
if (!window.location.hash) window.location.hash = '#/start-connection';
