import { routes } from './app.routes';

describe('application routes', () => {
  it('keeps the existing authentication routes', () => {
    expect(routes.map(route => route.path)).toEqual(jasmine.arrayContaining(['login', 'unauthorized']));
  });

  it('keeps all pension service routes lazy-loaded', () => {
    const shell = routes.find(route => route.path === '');
    const children = shell ? shell.children || [] : [];
    const paths = [
      'dashboard',
      'pensionerDetails',
      'pensionDisbursement',
      'pensionDetail',
      'processPension',
      'pensionerByAadhaar'
    ];

    for (const path of paths) {
      expect(children.find(route => route.path === path && !!route.loadChildren)).toBeDefined();
    }
  });

  it('preserves the legacy Aadhaar spelling redirect', () => {
    const shell = routes.find(route => route.path === '');
    const alias = (shell ? shell.children || [] : []).find(route => route.path === 'pensionerByAaadhar');

    expect(alias && alias.redirectTo).toBe('pensionerByAadhaar');
  });
});
