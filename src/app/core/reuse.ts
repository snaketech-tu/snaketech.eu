import { ActivatedRouteSnapshot, BaseRouteReuseStrategy } from '@angular/router';

/**
 * Routes that share the same `data.reuse` key keep their component instance.
 * Switching between "/" and "/en" then only swaps the texts: no reload, no scroll jump.
 */
export class KeyedRouteReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    const key = future.data['reuse'];
    return super.shouldReuseRoute(future, curr) || (!!key && key === curr.data['reuse']);
  }
}
