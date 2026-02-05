import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiConfig.uri;

  constructor(private http: HttpClient) { }

  /**
   * Call the backend API with the access token
   */
  callApi(accessToken: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${accessToken}`
    });

    return this.http.get(`${this.apiUrl}/hello`, { headers });
  }

  /**
   * Call the public API endpoint (no authentication required)
   */
  callPublicApi(): Observable<any> {
    return this.http.get(`${this.apiUrl}/hello/public`);
  }

  /**
   * Call a protected endpoint
   */
  getProtectedData(accessToken: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${accessToken}`
    });

    return this.http.get(`${this.apiUrl}/protected`, { headers });
  }
}
