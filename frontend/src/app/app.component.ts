import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { 
  MsalService, 
  MsalBroadcastService, 
  MSAL_GUARD_CONFIG, 
  MsalGuardConfiguration 
} from '@azure/msal-angular';
import { 
  InteractionStatus, 
  RedirectRequest, 
  EventMessage, 
  EventType,
  AuthenticationResult 
} from '@azure/msal-browser';
import { ApiService } from './services/api.service';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'MSAL Angular Hello World';
  isAuthenticated = false;
  userName = '';
  accessToken = '';
  apiResponse = '';
  error = '';
  
  private readonly _destroying$ = new Subject<void>();

  constructor(
    @Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
    private authService: MsalService,
    private msalBroadcastService: MsalBroadcastService,
    private apiService: ApiService
  ) {
    console.log('AppComponent constructor - MSAL initialized');
  }

  ngOnInit(): void {
    console.log('AppComponent ngOnInit - Setting up MSAL');
    
    // Wait for MSAL to initialize, then handle redirect promise
    this.authService.instance.initialize().then(() => {
      console.log('MSAL initialized in component');
      
      return this.authService.instance.handleRedirectPromise();
    }).then(response => {
      if (response) {
        console.log('Redirect response received:', response);
        this.authService.instance.setActiveAccount(response.account);
        this.checkAndSetActiveAccount();
      }
    }).catch(error => {
      console.error('Error during MSAL initialization or redirect handling:', error);
      this.error = 'Authentication error: ' + error.message;
    });
    
    // Subscribe to authentication status changes
    this.msalBroadcastService.inProgress$
      .pipe(
        filter((status: InteractionStatus) => status === InteractionStatus.None),
        takeUntil(this._destroying$)
      )
      .subscribe(() => {
        this.checkAndSetActiveAccount();
      });

    // Subscribe to login success/failure events
    this.msalBroadcastService.msalSubject$
      .pipe(
        filter((msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS),
        takeUntil(this._destroying$)
      )
      .subscribe((result: EventMessage) => {
        console.log('Login success:', result);
        this.checkAndSetActiveAccount();
      });

    this.checkAndSetActiveAccount();
  }

  ngOnDestroy(): void {
    this._destroying$.next(undefined);
    this._destroying$.complete();
  }

  /**
   * Check if user is logged in and set active account
   */
  checkAndSetActiveAccount(): void {
    const activeAccount = this.authService.instance.getActiveAccount();
    
    if (!activeAccount && this.authService.instance.getAllAccounts().length > 0) {
      const accounts = this.authService.instance.getAllAccounts();
      this.authService.instance.setActiveAccount(accounts[0]);
    }
    
    this.isAuthenticated = !!this.authService.instance.getActiveAccount();
    
    if (this.isAuthenticated) {
      const account = this.authService.instance.getActiveAccount();
      this.userName = account?.name || account?.username || '';
    }
  }

  /**
   * Login user with redirect
   */
  login(): void {
    console.log('Login button clicked');
    console.log('MSAL Guard Config:', this.msalGuardConfig);
    
    try {
      if (this.msalGuardConfig.authRequest) {
        console.log('Initiating login redirect with auth request');
        this.authService.loginRedirect({...this.msalGuardConfig.authRequest} as RedirectRequest);
      } else {
        console.log('Initiating login redirect without auth request');
        this.authService.loginRedirect();
      }
    } catch (error) {
      console.error('Error during login:', error);
      this.error = 'Login error: ' + (error as Error).message;
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    this.authService.logoutRedirect();
  }

  /**
   * Get access token and display it
   */
  getAccessToken(): void {
    const account = this.authService.instance.getActiveAccount();
    
    if (!account) {
      this.error = 'No active account. Please login first.';
      return;
    }

    this.authService.acquireTokenSilent({
      scopes: environment.apiConfig.scopes,
      account: account
    }).subscribe({
      next: (result: AuthenticationResult) => {
        this.accessToken = result.accessToken;
        this.error = '';
        console.log('Access Token:', this.accessToken);
      },
      error: (error) => {
        console.error('Error acquiring token:', error);
        this.error = 'Failed to acquire token: ' + error.message;
        
        // If silent token acquisition fails, try interactive
        this.authService.acquireTokenRedirect({
          scopes: environment.apiConfig.scopes,
          account: account
        });
      }
    });
  }

  /**
   * Call the backend API
   */
  callApi(): void {
    const account = this.authService.instance.getActiveAccount();
    
    if (!account) {
      this.error = 'No active account. Please login first.';
      return;
    }

    // First get the token
    this.authService.acquireTokenSilent({
      scopes: environment.apiConfig.scopes,
      account: account
    }).subscribe({
      next: (result: AuthenticationResult) => {
        // Then call the API with the token
        this.apiService.callApi(result.accessToken).subscribe({
          next: (response) => {
            this.apiResponse = JSON.stringify(response, null, 2);
            this.error = '';
            console.log('API Response:', response);
          },
          error: (error) => {
            console.error('API Error:', error);
            this.error = 'API call failed: ' + (error.error?.message || error.message);
            this.apiResponse = '';
          }
        });
      },
      error: (error) => {
        console.error('Error acquiring token:', error);
        this.error = 'Failed to acquire token: ' + error.message;
      }
    });
  }

  /**
   * Call the public API endpoint (no authentication required)
   */
  callPublicApi(): void {
    this.apiService.callPublicApi().subscribe({
      next: (response) => {
        this.apiResponse = JSON.stringify(response, null, 2);
        this.error = '';
        console.log('Public API Response:', response);
      },
      error: (error) => {
        console.error('Public API Error:', error);
        this.error = 'Public API call failed: ' + (error.error?.message || error.message || error.statusText);
        this.apiResponse = '';
      }
    });
  }

  /**
   * Clear all messages
   */
  clearMessages(): void {
    this.accessToken = '';
    this.apiResponse = '';
    this.error = '';
  }
}
