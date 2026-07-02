import { Injectable } from '@angular/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { User, UserManager, WebStorageStateStore } from 'oidc-client';

// Registered once on the OIDC server; identifies the app, same on every device.
const REDIRECT_URI = 'com.yourcompany.fabricorders://callback';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // If your internal package already builds a UserManager, reuse its instance
  // (or its settings) here and just override redirect_uri for the native app.
  private userManager = new UserManager({
    authority: 'https://login.yourcompany.com',
    client_id: 'fabric-orders-ipad',
    redirect_uri: REDIRECT_URI,
    response_type: 'code', // authorization code + PKCE
    scope: 'openid profile orders.write',
    // sessionStorage (the default) can be cleared aggressively in WKWebView;
    // localStorage survives app restarts.
    userStore: new WebStorageStateStore({ store: window.localStorage }),
    stateStore: new WebStorageStateStore({ store: window.localStorage }),
  });

  constructor() {
    App.addListener('appUrlOpen', ({ url }) => {
      if (url.startsWith(REDIRECT_URI)) {
        void this.completeLogin(url);
      }
    });
  }

  async login(): Promise<void> {
    // Builds the /authorize URL and stores state + PKCE verifier in stateStore.
    // signinRedirect() would do this too, but then it navigates the WebView
    // away from the app - so we take the URL and open it natively instead.
    const request = await this.userManager.createSigninRequest({});
    await Browser.open({ url: request.url });
  }

  private async completeLogin(callbackUrl: string): Promise<void> {
    await Browser.close();
    // Validates state, exchanges code + verifier at the token endpoint,
    // and persists the user (with tokens) in userStore.
    const user = await this.userManager.signinRedirectCallback(callbackUrl);
    console.log('Signed in as', user.profile?.name);
  }

  async getUser(): Promise<User | null> {
    return this.userManager.getUser();
  }

  /** For the HTTP interceptor: returns a live access token or null. */
  async getAccessToken(): Promise<string | null> {
    const user = await this.userManager.getUser();
    return user && !user.expired ? user.access_token : null;
  }

  async logout(): Promise<void> {
    // removeUser() clears local tokens. A full IdP session logout would need
    // createSignoutRequest() + Browser.open, mirroring login().
    await this.userManager.removeUser();
  }
}
